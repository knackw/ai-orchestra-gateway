"""
PERF-004: Redis Cluster Configuration with High Availability

Provides production-ready Redis configuration with:
- Sentinel support for automatic failover
- Connection pooling with health monitoring
- Retry logic with exponential backoff
- Graceful degradation when Redis is unavailable
- Metrics and monitoring integration
"""

import asyncio
import logging
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional, Dict, Any, List, Union
from contextlib import asynccontextmanager

logger = logging.getLogger(__name__)


class RedisMode(str, Enum):
    """Redis deployment mode."""
    STANDALONE = "standalone"
    SENTINEL = "sentinel"
    CLUSTER = "cluster"


@dataclass
class RedisConfig:
    """Redis configuration settings."""
    # Connection settings
    host: str = "localhost"
    port: int = 6379
    password: Optional[str] = None
    db: int = 0
    
    # Mode settings
    mode: RedisMode = RedisMode.STANDALONE
    
    # Sentinel settings
    sentinel_hosts: List[tuple] = field(default_factory=list)  # [(host, port), ...]
    sentinel_master_name: str = "mymaster"
    sentinel_password: Optional[str] = None
    
    # Cluster settings
    cluster_nodes: List[tuple] = field(default_factory=list)  # [(host, port), ...]
    
    # Pool settings
    min_connections: int = 2
    max_connections: int = 50
    socket_timeout: float = 5.0
    socket_connect_timeout: float = 3.0
    socket_keepalive: bool = True
    
    # Retry settings
    retry_on_timeout: bool = True
    retry_on_error: List[type] = field(default_factory=list)
    max_retries: int = 3
    retry_base_delay: float = 0.5
    retry_max_delay: float = 10.0
    
    # Health check settings
    health_check_interval: float = 30.0
    
    # SSL/TLS
    ssl: bool = False
    ssl_certfile: Optional[str] = None
    ssl_keyfile: Optional[str] = None
    ssl_ca_certs: Optional[str] = None
    
    @classmethod
    def from_env(cls) -> "RedisConfig":
        """
        Create configuration from environment variables.
        
        Environment variables:
        - REDIS_MODE: standalone, sentinel, or cluster
        - REDIS_HOST: Host for standalone mode
        - REDIS_PORT: Port for standalone mode
        - REDIS_PASSWORD: Redis password
        - REDIS_DB: Database number
        - REDIS_SENTINEL_HOSTS: Comma-separated sentinel hosts (host:port)
        - REDIS_SENTINEL_MASTER: Sentinel master name
        - REDIS_SSL: Enable SSL (true/false)
        """
        import os
        
        mode_str = os.getenv("REDIS_MODE", "standalone").lower()
        mode = RedisMode(mode_str) if mode_str in [m.value for m in RedisMode] else RedisMode.STANDALONE
        
        # Parse sentinel hosts
        sentinel_hosts = []
        sentinel_hosts_str = os.getenv("REDIS_SENTINEL_HOSTS", "")
        if sentinel_hosts_str:
            for host_port in sentinel_hosts_str.split(","):
                parts = host_port.strip().split(":")
                if len(parts) == 2:
                    sentinel_hosts.append((parts[0], int(parts[1])))
        
        return cls(
            host=os.getenv("REDIS_HOST", "localhost"),
            port=int(os.getenv("REDIS_PORT", "6379")),
            password=os.getenv("REDIS_PASSWORD"),
            db=int(os.getenv("REDIS_DB", "0")),
            mode=mode,
            sentinel_hosts=sentinel_hosts,
            sentinel_master_name=os.getenv("REDIS_SENTINEL_MASTER", "mymaster"),
            sentinel_password=os.getenv("REDIS_SENTINEL_PASSWORD"),
            ssl=os.getenv("REDIS_SSL", "false").lower() == "true",
            max_connections=int(os.getenv("REDIS_MAX_CONNECTIONS", "50")),
        )


@dataclass
class RedisStats:
    """Redis connection statistics."""
    total_operations: int = 0
    successful_operations: int = 0
    failed_operations: int = 0
    cache_hits: int = 0
    cache_misses: int = 0
    avg_latency_ms: float = 0.0
    current_connections: int = 0
    failovers: int = 0
    last_health_check: Optional[float] = None
    is_healthy: bool = True
    _latencies: List[float] = field(default_factory=list)
    
    def record_operation(self, success: bool, latency_ms: float):
        """Record an operation for statistics."""
        self.total_operations += 1
        if success:
            self.successful_operations += 1
        else:
            self.failed_operations += 1
        
        # Keep last 1000 latencies for averaging
        self._latencies.append(latency_ms)
        if len(self._latencies) > 1000:
            self._latencies = self._latencies[-1000:]
        
        if self._latencies:
            self.avg_latency_ms = sum(self._latencies) / len(self._latencies)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API responses."""
        return {
            "total_operations": self.total_operations,
            "successful_operations": self.successful_operations,
            "failed_operations": self.failed_operations,
            "success_rate": (self.successful_operations / self.total_operations * 100) if self.total_operations > 0 else 0,
            "cache_hits": self.cache_hits,
            "cache_misses": self.cache_misses,
            "hit_rate": (self.cache_hits / (self.cache_hits + self.cache_misses) * 100) if (self.cache_hits + self.cache_misses) > 0 else 0,
            "avg_latency_ms": round(self.avg_latency_ms, 2),
            "current_connections": self.current_connections,
            "failovers": self.failovers,
            "is_healthy": self.is_healthy,
        }


class RedisClusterManager:
    """
    Production-ready Redis connection manager with HA support.
    
    Features:
    - Automatic failover with Sentinel
    - Connection pooling
    - Retry logic with exponential backoff
    - Health monitoring
    - Graceful degradation
    """
    
    def __init__(self, config: Optional[RedisConfig] = None):
        """
        Initialize the Redis cluster manager.
        
        Args:
            config: Redis configuration, or None to use environment
        """
        self.config = config or RedisConfig.from_env()
        self._client: Optional[Any] = None
        self._sentinel: Optional[Any] = None
        self._stats = RedisStats()
        self._lock = asyncio.Lock()
        self._health_check_task: Optional[asyncio.Task] = None
        self._is_degraded = False
    
    async def _create_client(self) -> Any:
        """
        Create the appropriate Redis client based on configuration.
        
        Returns:
            Redis client (standalone, sentinel, or cluster)
        """
        try:
            import redis.asyncio as aioredis
        except ImportError:
            logger.error("redis package not installed. Install with: pip install redis")
            raise
        
        if self.config.mode == RedisMode.SENTINEL:
            return await self._create_sentinel_client(aioredis)
        elif self.config.mode == RedisMode.CLUSTER:
            return await self._create_cluster_client(aioredis)
        else:
            return await self._create_standalone_client(aioredis)
    
    async def _create_standalone_client(self, aioredis) -> Any:
        """Create a standalone Redis client."""
        pool = aioredis.ConnectionPool(
            host=self.config.host,
            port=self.config.port,
            password=self.config.password,
            db=self.config.db,
            max_connections=self.config.max_connections,
            socket_timeout=self.config.socket_timeout,
            socket_connect_timeout=self.config.socket_connect_timeout,
            socket_keepalive=self.config.socket_keepalive,
            retry_on_timeout=self.config.retry_on_timeout,
            decode_responses=True,
        )
        
        client = aioredis.Redis(connection_pool=pool)
        logger.info(f"Created standalone Redis client: {self.config.host}:{self.config.port}")
        return client
    
    async def _create_sentinel_client(self, aioredis) -> Any:
        """Create a Sentinel-managed Redis client."""
        if not self.config.sentinel_hosts:
            raise ValueError("Sentinel hosts must be configured for sentinel mode")
        
        self._sentinel = aioredis.Sentinel(
            self.config.sentinel_hosts,
            password=self.config.sentinel_password,
            socket_timeout=self.config.socket_timeout,
        )
        
        # Get the master client from Sentinel
        client = self._sentinel.master_for(
            self.config.sentinel_master_name,
            password=self.config.password,
            db=self.config.db,
            socket_timeout=self.config.socket_timeout,
        )
        
        logger.info(f"Created Sentinel Redis client for master: {self.config.sentinel_master_name}")
        return client
    
    async def _create_cluster_client(self, aioredis) -> Any:
        """Create a Redis Cluster client."""
        if not self.config.cluster_nodes:
            raise ValueError("Cluster nodes must be configured for cluster mode")
        
        from redis.asyncio.cluster import RedisCluster
        
        # Build startup nodes
        startup_nodes = [
            aioredis.cluster.ClusterNode(host, port)
            for host, port in self.config.cluster_nodes
        ]
        
        client = RedisCluster(
            startup_nodes=startup_nodes,
            password=self.config.password,
            decode_responses=True,
        )
        
        logger.info(f"Created Redis Cluster client with {len(self.config.cluster_nodes)} nodes")
        return client
    
    async def get_client(self) -> Any:
        """
        Get or create the Redis client.
        
        Uses lazy initialization and handles reconnection.
        
        Returns:
            Redis client
        """
        if self._client is None:
            async with self._lock:
                if self._client is None:
                    self._client = await self._create_client()
                    # Start health check task
                    if self._health_check_task is None:
                        self._health_check_task = asyncio.create_task(
                            self._health_check_loop()
                        )
        
        return self._client
    
    async def _health_check_loop(self):
        """Background task for health monitoring."""
        while True:
            try:
                await asyncio.sleep(self.config.health_check_interval)
                is_healthy = await self.health_check()
                
                if not is_healthy and not self._is_degraded:
                    logger.warning("Redis health check failed, entering degraded mode")
                    self._is_degraded = True
                    self._stats.is_healthy = False
                    await self._handle_failover()
                elif is_healthy and self._is_degraded:
                    logger.info("Redis health restored, exiting degraded mode")
                    self._is_degraded = False
                    self._stats.is_healthy = True
                    
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Health check error: {e}")
    
    async def _handle_failover(self):
        """Handle a failover event."""
        self._stats.failovers += 1
        
        # Close existing client
        if self._client:
            try:
                await self._client.close()
            except Exception:
                pass
            self._client = None
        
        # Try to reconnect with exponential backoff
        delay = self.config.retry_base_delay
        for attempt in range(self.config.max_retries):
            try:
                self._client = await self._create_client()
                logger.info(f"Failover successful after {attempt + 1} attempts")
                return
            except Exception as e:
                logger.warning(f"Failover attempt {attempt + 1} failed: {e}")
                await asyncio.sleep(delay)
                delay = min(delay * 2, self.config.retry_max_delay)
        
        logger.error("Failover failed after all retries")
    
    async def execute(
        self,
        command: str,
        *args,
        fallback: Optional[Any] = None,
        **kwargs
    ) -> Any:
        """
        Execute a Redis command with retry and fallback.
        
        Args:
            command: Redis command name (e.g., "get", "set")
            *args: Command arguments
            fallback: Value to return if Redis is unavailable
            **kwargs: Command keyword arguments
            
        Returns:
            Command result, or fallback if unavailable
        """
        start_time = time.time()
        
        # Graceful degradation
        if self._is_degraded and fallback is not None:
            logger.debug(f"Redis degraded, returning fallback for {command}")
            return fallback
        
        delay = self.config.retry_base_delay
        last_error: Optional[Exception] = None
        
        for attempt in range(self.config.max_retries):
            try:
                client = await self.get_client()
                method = getattr(client, command)
                result = await method(*args, **kwargs)
                
                latency_ms = (time.time() - start_time) * 1000
                self._stats.record_operation(True, latency_ms)
                
                return result
                
            except Exception as e:
                last_error = e
                if attempt < self.config.max_retries - 1:
                    logger.warning(f"Redis {command} failed (attempt {attempt + 1}): {e}")
                    await asyncio.sleep(delay)
                    delay = min(delay * 2, self.config.retry_max_delay)
        
        # All retries failed
        latency_ms = (time.time() - start_time) * 1000
        self._stats.record_operation(False, latency_ms)
        
        if fallback is not None:
            logger.warning(f"Redis {command} failed, using fallback")
            return fallback
        
        raise last_error or Exception(f"Redis {command} failed after {self.config.max_retries} attempts")
    
    async def get(self, key: str, fallback: Optional[str] = None) -> Optional[str]:
        """Get a value from Redis."""
        result = await self.execute("get", key, fallback=fallback)
        if result is not None:
            self._stats.cache_hits += 1
        else:
            self._stats.cache_misses += 1
        return result
    
    async def set(
        self,
        key: str,
        value: str,
        ex: Optional[int] = None,
        px: Optional[int] = None,
        nx: bool = False,
        xx: bool = False,
    ) -> bool:
        """Set a value in Redis."""
        return await self.execute("set", key, value, ex=ex, px=px, nx=nx, xx=xx)
    
    async def delete(self, *keys: str) -> int:
        """Delete one or more keys."""
        return await self.execute("delete", *keys)
    
    async def exists(self, *keys: str) -> int:
        """Check if keys exist."""
        return await self.execute("exists", *keys)
    
    async def expire(self, key: str, seconds: int) -> bool:
        """Set a key's TTL."""
        return await self.execute("expire", key, seconds)
    
    async def ttl(self, key: str) -> int:
        """Get a key's TTL."""
        return await self.execute("ttl", key)
    
    async def incr(self, key: str) -> int:
        """Increment a counter."""
        return await self.execute("incr", key)
    
    async def decr(self, key: str) -> int:
        """Decrement a counter."""
        return await self.execute("decr", key)
    
    async def hget(self, name: str, key: str) -> Optional[str]:
        """Get a hash field."""
        return await self.execute("hget", name, key)
    
    async def hset(self, name: str, key: str, value: str) -> int:
        """Set a hash field."""
        return await self.execute("hset", name, key, value)
    
    async def hgetall(self, name: str) -> Dict[str, str]:
        """Get all hash fields."""
        return await self.execute("hgetall", name, fallback={})
    
    async def lpush(self, name: str, *values: str) -> int:
        """Push values to a list."""
        return await self.execute("lpush", name, *values)
    
    async def rpush(self, name: str, *values: str) -> int:
        """Append values to a list."""
        return await self.execute("rpush", name, *values)
    
    async def lrange(self, name: str, start: int, end: int) -> List[str]:
        """Get a range from a list."""
        return await self.execute("lrange", name, start, end, fallback=[])
    
    async def publish(self, channel: str, message: str) -> int:
        """Publish a message to a channel."""
        return await self.execute("publish", channel, message)
    
    async def health_check(self) -> bool:
        """
        Check if Redis is healthy.
        
        Returns:
            True if Redis is reachable and responding
        """
        try:
            client = await self.get_client()
            await client.ping()
            self._stats.last_health_check = time.time()
            return True
        except Exception as e:
            logger.warning(f"Redis health check failed: {e}")
            return False
    
    def get_stats(self) -> Dict[str, Any]:
        """Get Redis statistics."""
        stats = self._stats.to_dict()
        stats["mode"] = self.config.mode.value
        stats["is_degraded"] = self._is_degraded
        return stats
    
    async def close(self):
        """Close Redis connections gracefully."""
        if self._health_check_task:
            self._health_check_task.cancel()
            try:
                await self._health_check_task
            except asyncio.CancelledError:
                pass
        
        if self._client:
            await self._client.close()
            self._client = None
        
        logger.info("Redis connections closed")


# Global Redis manager instance
_redis_manager: Optional[RedisClusterManager] = None


def get_redis_manager(config: Optional[RedisConfig] = None) -> RedisClusterManager:
    """
    Get the global Redis manager.
    
    Args:
        config: Optional configuration (only used on first call)
        
    Returns:
        RedisClusterManager instance
    """
    global _redis_manager
    if _redis_manager is None:
        _redis_manager = RedisClusterManager(config)
    return _redis_manager


async def shutdown_redis():
    """Shutdown Redis connections gracefully."""
    global _redis_manager
    if _redis_manager:
        await _redis_manager.close()
        _redis_manager = None
        logger.info("Redis manager shut down")
