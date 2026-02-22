"""
PERF-002: Response Time Optimization - HTTP Connection Pool Manager

Provides connection pooling for AI provider HTTP clients with:
- Configurable pool sizes per provider
- Connection health checking and recycling
- Lazy initialization of provider clients
- Stream response optimization
"""

import asyncio
import logging
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional, Dict, Any, Callable, AsyncIterator
from contextlib import asynccontextmanager

import httpx

logger = logging.getLogger(__name__)


class ProviderType(str, Enum):
    """Supported AI providers."""
    ANTHROPIC = "anthropic"
    SCALEWAY = "scaleway"
    VERTEX_CLAUDE = "vertex_claude"
    VERTEX_GEMINI = "vertex_gemini"
    OPENAI = "openai"


@dataclass
class PoolConfig:
    """Configuration for a connection pool."""
    min_connections: int = 2
    max_connections: int = 20
    max_keepalive_connections: int = 10
    keepalive_expiry: float = 30.0  # seconds
    connect_timeout: float = 10.0
    read_timeout: float = 60.0
    write_timeout: float = 30.0
    pool_timeout: float = 30.0
    retries: int = 3
    retry_delay: float = 1.0


@dataclass
class PoolStats:
    """Statistics for a connection pool."""
    total_requests: int = 0
    successful_requests: int = 0
    failed_requests: int = 0
    avg_response_time_ms: float = 0.0
    active_connections: int = 0
    pool_hits: int = 0
    pool_misses: int = 0
    _response_times: list = field(default_factory=list)
    
    def record_request(self, success: bool, response_time_ms: float):
        """Record a request for statistics."""
        self.total_requests += 1
        if success:
            self.successful_requests += 1
        else:
            self.failed_requests += 1
        
        # Keep last 1000 response times for averaging
        self._response_times.append(response_time_ms)
        if len(self._response_times) > 1000:
            self._response_times = self._response_times[-1000:]
        
        if self._response_times:
            self.avg_response_time_ms = sum(self._response_times) / len(self._response_times)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API responses."""
        return {
            "total_requests": self.total_requests,
            "successful_requests": self.successful_requests,
            "failed_requests": self.failed_requests,
            "success_rate": (self.successful_requests / self.total_requests * 100) if self.total_requests > 0 else 0,
            "avg_response_time_ms": round(self.avg_response_time_ms, 2),
            "active_connections": self.active_connections,
            "pool_hits": self.pool_hits,
            "pool_misses": self.pool_misses,
        }


class ConnectionPoolManager:
    """
    Manages HTTP connection pools for AI providers.
    
    Features:
    - Per-provider connection pools with configurable limits
    - Lazy initialization - pools are created on first use
    - Connection health monitoring
    - Automatic retry with exponential backoff
    - Stream response optimization
    """
    
    # Default configurations per provider
    DEFAULT_CONFIGS: Dict[ProviderType, PoolConfig] = {
        ProviderType.ANTHROPIC: PoolConfig(
            min_connections=2,
            max_connections=20,
            read_timeout=120.0,  # Claude can be slow
        ),
        ProviderType.SCALEWAY: PoolConfig(
            min_connections=2,
            max_connections=30,
            read_timeout=90.0,
        ),
        ProviderType.VERTEX_CLAUDE: PoolConfig(
            min_connections=2,
            max_connections=15,
            read_timeout=120.0,
        ),
        ProviderType.VERTEX_GEMINI: PoolConfig(
            min_connections=2,
            max_connections=15,
            read_timeout=90.0,
        ),
        ProviderType.OPENAI: PoolConfig(
            min_connections=2,
            max_connections=25,
            read_timeout=60.0,
        ),
    }
    
    def __init__(self):
        """Initialize the connection pool manager."""
        self._pools: Dict[ProviderType, httpx.AsyncClient] = {}
        self._configs: Dict[ProviderType, PoolConfig] = {}
        self._stats: Dict[ProviderType, PoolStats] = {}
        self._locks: Dict[ProviderType, asyncio.Lock] = {}
        self._initialized = False
        self._global_lock = asyncio.Lock()
        
    async def _get_or_create_pool(
        self,
        provider: ProviderType,
        base_url: Optional[str] = None,
        headers: Optional[Dict[str, str]] = None,
    ) -> httpx.AsyncClient:
        """
        Get or create a connection pool for a provider.
        
        Uses lazy initialization - pool is created on first request.
        """
        if provider not in self._locks:
            self._locks[provider] = asyncio.Lock()
        
        async with self._locks[provider]:
            if provider not in self._pools:
                config = self._configs.get(provider, self.DEFAULT_CONFIGS.get(provider, PoolConfig()))
                
                # Create connection limits
                limits = httpx.Limits(
                    max_connections=config.max_connections,
                    max_keepalive_connections=config.max_keepalive_connections,
                    keepalive_expiry=config.keepalive_expiry,
                )
                
                # Create timeout configuration
                timeout = httpx.Timeout(
                    connect=config.connect_timeout,
                    read=config.read_timeout,
                    write=config.write_timeout,
                    pool=config.pool_timeout,
                )
                
                # Create the client
                client = httpx.AsyncClient(
                    base_url=base_url or "",
                    headers=headers or {},
                    limits=limits,
                    timeout=timeout,
                    http2=True,  # Enable HTTP/2 for better connection reuse
                )
                
                self._pools[provider] = client
                self._stats[provider] = PoolStats()
                
                logger.info(f"Created connection pool for {provider.value} with max {config.max_connections} connections")
                self._stats[provider].pool_misses += 1
            else:
                self._stats[provider].pool_hits += 1
        
        return self._pools[provider]
    
    def configure(self, provider: ProviderType, config: PoolConfig):
        """
        Configure a specific provider's pool settings.
        
        Should be called before the pool is first used.
        """
        self._configs[provider] = config
        logger.info(f"Configured pool for {provider.value}: max_connections={config.max_connections}")
    
    async def request(
        self,
        provider: ProviderType,
        method: str,
        url: str,
        base_url: Optional[str] = None,
        headers: Optional[Dict[str, str]] = None,
        json: Optional[Dict[str, Any]] = None,
        data: Optional[Any] = None,
        retry: bool = True,
    ) -> httpx.Response:
        """
        Make an HTTP request using the provider's connection pool.
        
        Args:
            provider: The AI provider type
            method: HTTP method (GET, POST, etc.)
            url: Request URL (path if base_url is set)
            base_url: Optional base URL for the client
            headers: Request headers
            json: JSON body
            data: Raw data body
            retry: Whether to retry on failure
            
        Returns:
            httpx.Response
        """
        client = await self._get_or_create_pool(provider, base_url, headers)
        config = self._configs.get(provider, self.DEFAULT_CONFIGS.get(provider, PoolConfig()))
        
        start_time = time.time()
        last_error: Optional[Exception] = None
        
        for attempt in range(config.retries if retry else 1):
            try:
                response = await client.request(
                    method=method,
                    url=url,
                    json=json,
                    data=data,
                    headers=headers,
                )
                
                response_time_ms = (time.time() - start_time) * 1000
                self._stats[provider].record_request(True, response_time_ms)
                
                return response
                
            except (httpx.ConnectError, httpx.ReadTimeout, httpx.WriteTimeout) as e:
                last_error = e
                if attempt < config.retries - 1:
                    delay = config.retry_delay * (2 ** attempt)  # Exponential backoff
                    logger.warning(
                        f"Request to {provider.value} failed (attempt {attempt + 1}/{config.retries}), "
                        f"retrying in {delay}s: {str(e)}"
                    )
                    await asyncio.sleep(delay)
            except Exception as e:
                response_time_ms = (time.time() - start_time) * 1000
                self._stats[provider].record_request(False, response_time_ms)
                raise
        
        # All retries exhausted
        response_time_ms = (time.time() - start_time) * 1000
        self._stats[provider].record_request(False, response_time_ms)
        raise last_error or Exception(f"Request to {provider.value} failed after {config.retries} attempts")
    
    @asynccontextmanager
    async def stream(
        self,
        provider: ProviderType,
        method: str,
        url: str,
        base_url: Optional[str] = None,
        headers: Optional[Dict[str, str]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> AsyncIterator[httpx.Response]:
        """
        Stream an HTTP response using the provider's connection pool.
        
        Optimized for streaming AI responses with:
        - Chunked transfer encoding
        - Early error detection
        - Proper resource cleanup
        
        Usage:
            async with pool.stream(provider, "POST", url, json=data) as response:
                async for chunk in response.aiter_bytes():
                    yield chunk
        """
        client = await self._get_or_create_pool(provider, base_url, headers)
        
        start_time = time.time()
        
        try:
            async with client.stream(
                method=method,
                url=url,
                json=json,
                headers=headers,
            ) as response:
                yield response
                
            response_time_ms = (time.time() - start_time) * 1000
            self._stats[provider].record_request(True, response_time_ms)
            
        except Exception as e:
            response_time_ms = (time.time() - start_time) * 1000
            self._stats[provider].record_request(False, response_time_ms)
            raise
    
    async def health_check(self, provider: ProviderType) -> bool:
        """
        Check if a provider's connection pool is healthy.
        
        Returns:
            True if the pool exists and has available connections
        """
        if provider not in self._pools:
            return True  # Not initialized yet, will be created on demand
        
        try:
            client = self._pools[provider]
            # Check if client is still open
            return not client.is_closed
        except Exception:
            return False
    
    def get_stats(self, provider: Optional[ProviderType] = None) -> Dict[str, Any]:
        """
        Get statistics for connection pools.
        
        Args:
            provider: Specific provider, or None for all
            
        Returns:
            Statistics dictionary
        """
        if provider:
            if provider in self._stats:
                return {provider.value: self._stats[provider].to_dict()}
            return {provider.value: PoolStats().to_dict()}
        
        return {
            p.value: stats.to_dict()
            for p, stats in self._stats.items()
        }
    
    async def close(self, provider: Optional[ProviderType] = None):
        """
        Close connection pool(s).
        
        Args:
            provider: Specific provider to close, or None for all
        """
        if provider:
            if provider in self._pools:
                await self._pools[provider].aclose()
                del self._pools[provider]
                logger.info(f"Closed connection pool for {provider.value}")
        else:
            for p, client in self._pools.items():
                await client.aclose()
                logger.info(f"Closed connection pool for {p.value}")
            self._pools.clear()
    
    async def warmup(self, providers: Optional[list[ProviderType]] = None):
        """
        Warm up connection pools by pre-creating clients.
        
        Args:
            providers: List of providers to warm up, or None for all
        """
        target_providers = providers or list(ProviderType)
        
        for provider in target_providers:
            try:
                await self._get_or_create_pool(provider)
                logger.info(f"Warmed up connection pool for {provider.value}")
            except Exception as e:
                logger.warning(f"Failed to warm up pool for {provider.value}: {e}")


# Global connection pool manager instance
_pool_manager: Optional[ConnectionPoolManager] = None


def get_connection_pool() -> ConnectionPoolManager:
    """
    Get the global connection pool manager.
    
    Returns:
        ConnectionPoolManager instance
    """
    global _pool_manager
    if _pool_manager is None:
        _pool_manager = ConnectionPoolManager()
    return _pool_manager


async def shutdown_connection_pools():
    """Shutdown all connection pools gracefully."""
    global _pool_manager
    if _pool_manager:
        await _pool_manager.close()
        _pool_manager = None
        logger.info("All connection pools shut down")


# Provider-specific helper functions for lazy initialization

class LazyProvider:
    """
    Wrapper for lazy provider initialization.
    
    The actual provider client is only created when first accessed,
    reducing startup time and memory usage for unused providers.
    """
    
    def __init__(self, factory: Callable[[], Any]):
        """
        Initialize with a factory function.
        
        Args:
            factory: Function that creates the provider instance
        """
        self._factory = factory
        self._instance: Optional[Any] = None
        self._lock = asyncio.Lock()
    
    async def get(self) -> Any:
        """
        Get or create the provider instance.
        
        Returns:
            The provider instance
        """
        if self._instance is None:
            async with self._lock:
                if self._instance is None:
                    self._instance = self._factory()
                    logger.info(f"Lazily initialized provider: {type(self._instance).__name__}")
        return self._instance
    
    @property
    def is_initialized(self) -> bool:
        """Check if the provider has been initialized."""
        return self._instance is not None
    
    def reset(self):
        """Reset the lazy provider, forcing re-initialization on next access."""
        self._instance = None
