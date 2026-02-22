"""
TECH-002: Advanced Tiered Caching System

Provides multi-tier caching with:
- L1: In-memory LRU cache (fast, limited size)
- L2: Redis cache (persistent, larger capacity)
- Cache warming on startup
- Automatic invalidation hooks
- Statistics and monitoring
"""

import asyncio
import hashlib
import json
import logging
import time
from collections import OrderedDict
from dataclasses import dataclass, field
from datetime import datetime
from threading import RLock
from typing import Optional, Dict, Any, List, Callable, TypeVar, Generic

logger = logging.getLogger(__name__)

T = TypeVar("T")


@dataclass
class CacheEntry(Generic[T]):
    """A single cache entry with metadata."""
    value: T
    created_at: float
    expires_at: Optional[float]
    hit_count: int = 0
    last_accessed: float = field(default_factory=time.time)
    
    @property
    def is_expired(self) -> bool:
        """Check if the entry is expired."""
        if self.expires_at is None:
            return False
        return time.time() > self.expires_at
    
    def touch(self):
        """Update last access time and hit count."""
        self.hit_count += 1
        self.last_accessed = time.time()


@dataclass
class TieredCacheConfig:
    """Configuration for the tiered cache system."""
    # L1 (Memory) settings
    l1_enabled: bool = True
    l1_max_size: int = 1000  # Maximum entries
    l1_max_memory_mb: int = 100  # Maximum memory in MB
    l1_ttl_seconds: int = 300  # 5 minutes default
    
    # L2 (Redis) settings
    l2_enabled: bool = True
    l2_ttl_seconds: int = 3600  # 1 hour default
    l2_key_prefix: str = "tiered_cache:"
    
    # Warming settings
    warmup_enabled: bool = True
    warmup_batch_size: int = 100
    warmup_delay_ms: int = 50  # Delay between batches
    
    # Invalidation settings
    invalidation_cascade: bool = True  # Invalidate both tiers
    invalidation_async: bool = True  # Async invalidation


@dataclass
class CacheStats:
    """Cache statistics for monitoring."""
    l1_hits: int = 0
    l1_misses: int = 0
    l2_hits: int = 0
    l2_misses: int = 0
    l1_evictions: int = 0
    l2_evictions: int = 0
    warmup_keys_loaded: int = 0
    invalidations: int = 0
    total_operations: int = 0
    avg_latency_ms: float = 0.0
    _latencies: List[float] = field(default_factory=list)
    
    def record_operation(self, latency_ms: float):
        """Record an operation for statistics."""
        self.total_operations += 1
        self._latencies.append(latency_ms)
        if len(self._latencies) > 1000:
            self._latencies = self._latencies[-1000:]
        if self._latencies:
            self.avg_latency_ms = sum(self._latencies) / len(self._latencies)
    
    @property
    def l1_hit_rate(self) -> float:
        """Calculate L1 hit rate."""
        total = self.l1_hits + self.l1_misses
        return (self.l1_hits / total * 100) if total > 0 else 0
    
    @property
    def l2_hit_rate(self) -> float:
        """Calculate L2 hit rate."""
        total = self.l2_hits + self.l2_misses
        return (self.l2_hits / total * 100) if total > 0 else 0
    
    @property
    def overall_hit_rate(self) -> float:
        """Calculate overall hit rate (L1 + L2 combined)."""
        hits = self.l1_hits + self.l2_hits
        total = hits + self.l2_misses  # L2 miss = total miss
        return (hits / total * 100) if total > 0 else 0
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for API responses."""
        return {
            "l1_hits": self.l1_hits,
            "l1_misses": self.l1_misses,
            "l1_hit_rate": round(self.l1_hit_rate, 2),
            "l1_evictions": self.l1_evictions,
            "l2_hits": self.l2_hits,
            "l2_misses": self.l2_misses,
            "l2_hit_rate": round(self.l2_hit_rate, 2),
            "l2_evictions": self.l2_evictions,
            "overall_hit_rate": round(self.overall_hit_rate, 2),
            "warmup_keys_loaded": self.warmup_keys_loaded,
            "invalidations": self.invalidations,
            "total_operations": self.total_operations,
            "avg_latency_ms": round(self.avg_latency_ms, 2),
        }


class LRUCache:
    """
    Thread-safe LRU cache with TTL support.
    
    Used as the L1 (in-memory) cache tier.
    """
    
    def __init__(self, max_size: int = 1000, default_ttl: int = 300):
        """
        Initialize the LRU cache.
        
        Args:
            max_size: Maximum number of entries
            default_ttl: Default TTL in seconds
        """
        self._cache: OrderedDict[str, CacheEntry] = OrderedDict()
        self._lock = RLock()
        self._max_size = max_size
        self._default_ttl = default_ttl
        self._eviction_count = 0
    
    def get(self, key: str) -> Optional[Any]:
        """
        Get a value from the cache.
        
        Args:
            key: Cache key
            
        Returns:
            Cached value or None if not found/expired
        """
        with self._lock:
            if key not in self._cache:
                return None
            
            entry = self._cache[key]
            
            # Check expiration
            if entry.is_expired:
                del self._cache[key]
                return None
            
            # Touch and move to end (most recently used)
            entry.touch()
            self._cache.move_to_end(key)
            
            return entry.value
    
    def set(self, key: str, value: Any, ttl: Optional[int] = None) -> bool:
        """
        Set a value in the cache.
        
        Args:
            key: Cache key
            value: Value to cache
            ttl: TTL in seconds (uses default if not specified)
            
        Returns:
            True if set successfully
        """
        with self._lock:
            now = time.time()
            ttl_seconds = ttl if ttl is not None else self._default_ttl
            
            entry = CacheEntry(
                value=value,
                created_at=now,
                expires_at=now + ttl_seconds if ttl_seconds > 0 else None,
            )
            
            # If key exists, update it
            if key in self._cache:
                self._cache[key] = entry
                self._cache.move_to_end(key)
                return True
            
            # Evict if necessary
            while len(self._cache) >= self._max_size:
                self._cache.popitem(last=False)  # Remove oldest
                self._eviction_count += 1
            
            self._cache[key] = entry
            return True
    
    def delete(self, key: str) -> bool:
        """Delete a key from the cache."""
        with self._lock:
            if key in self._cache:
                del self._cache[key]
                return True
            return False
    
    def clear(self):
        """Clear all entries from the cache."""
        with self._lock:
            self._cache.clear()
    
    def size(self) -> int:
        """Get the current cache size."""
        return len(self._cache)
    
    def eviction_count(self) -> int:
        """Get the total eviction count."""
        return self._eviction_count
    
    def cleanup_expired(self) -> int:
        """
        Remove all expired entries.
        
        Returns:
            Number of entries removed
        """
        with self._lock:
            expired = [k for k, v in self._cache.items() if v.is_expired]
            for key in expired:
                del self._cache[key]
            return len(expired)
    
    def keys(self) -> List[str]:
        """Get all cache keys."""
        with self._lock:
            return list(self._cache.keys())


class TieredCache:
    """
    Multi-tier caching system with L1 (memory) and L2 (Redis).
    
    Features:
    - Fast L1 lookups with LRU eviction
    - Persistent L2 storage with Redis
    - Automatic promotion from L2 to L1
    - Cache warming on startup
    - Invalidation hooks
    """
    
    def __init__(self, config: Optional[TieredCacheConfig] = None):
        """
        Initialize the tiered cache.
        
        Args:
            config: Cache configuration
        """
        self.config = config or TieredCacheConfig()
        self._l1 = LRUCache(
            max_size=self.config.l1_max_size,
            default_ttl=self.config.l1_ttl_seconds,
        )
        self._l2_client: Optional[Any] = None
        self._stats = CacheStats()
        self._invalidation_hooks: List[Callable[[str], None]] = []
        self._warmup_patterns: List[str] = []
        self._lock = asyncio.Lock()
    
    async def _get_l2_client(self):
        """Get or create the Redis client for L2."""
        if self._l2_client is None:
            try:
                from app.core.redis_cluster import get_redis_manager
                self._l2_client = get_redis_manager()
            except ImportError:
                logger.warning("Redis manager not available, L2 cache disabled")
                self.config.l2_enabled = False
        return self._l2_client
    
    def _generate_key(self, key: str) -> str:
        """Generate a prefixed cache key."""
        return f"{self.config.l2_key_prefix}{key}"
    
    async def get(self, key: str, default: Optional[Any] = None) -> Optional[Any]:
        """
        Get a value from the cache.
        
        Checks L1 first, then L2. If found in L2, promotes to L1.
        
        Args:
            key: Cache key
            default: Default value if not found
            
        Returns:
            Cached value or default
        """
        start_time = time.time()
        
        # Try L1 first
        if self.config.l1_enabled:
            value = self._l1.get(key)
            if value is not None:
                self._stats.l1_hits += 1
                latency_ms = (time.time() - start_time) * 1000
                self._stats.record_operation(latency_ms)
                return value
            self._stats.l1_misses += 1
        
        # Try L2
        if self.config.l2_enabled:
            try:
                l2_client = await self._get_l2_client()
                if l2_client:
                    l2_key = self._generate_key(key)
                    data = await l2_client.get(l2_key)
                    
                    if data:
                        self._stats.l2_hits += 1
                        value = json.loads(data)
                        
                        # Promote to L1
                        if self.config.l1_enabled:
                            self._l1.set(key, value, self.config.l1_ttl_seconds)
                        
                        latency_ms = (time.time() - start_time) * 1000
                        self._stats.record_operation(latency_ms)
                        return value
                    
                    self._stats.l2_misses += 1
            except Exception as e:
                logger.warning(f"L2 cache get failed: {e}")
                self._stats.l2_misses += 1
        
        latency_ms = (time.time() - start_time) * 1000
        self._stats.record_operation(latency_ms)
        return default
    
    async def set(
        self,
        key: str,
        value: Any,
        l1_ttl: Optional[int] = None,
        l2_ttl: Optional[int] = None,
    ) -> bool:
        """
        Set a value in the cache.
        
        Stores in both L1 and L2.
        
        Args:
            key: Cache key
            value: Value to cache (must be JSON serializable)
            l1_ttl: L1 TTL in seconds
            l2_ttl: L2 TTL in seconds
            
        Returns:
            True if set in at least one tier
        """
        start_time = time.time()
        success = False
        
        # Set in L1
        if self.config.l1_enabled:
            self._l1.set(key, value, l1_ttl or self.config.l1_ttl_seconds)
            success = True
        
        # Set in L2
        if self.config.l2_enabled:
            try:
                l2_client = await self._get_l2_client()
                if l2_client:
                    l2_key = self._generate_key(key)
                    await l2_client.set(
                        l2_key,
                        json.dumps(value),
                        ex=l2_ttl or self.config.l2_ttl_seconds,
                    )
                    success = True
            except Exception as e:
                logger.warning(f"L2 cache set failed: {e}")
        
        latency_ms = (time.time() - start_time) * 1000
        self._stats.record_operation(latency_ms)
        return success
    
    async def delete(self, key: str) -> bool:
        """
        Delete a key from all cache tiers.
        
        Args:
            key: Cache key
            
        Returns:
            True if deleted from at least one tier
        """
        success = False
        self._stats.invalidations += 1
        
        # Delete from L1
        if self.config.l1_enabled:
            if self._l1.delete(key):
                success = True
        
        # Delete from L2
        if self.config.l2_enabled and self.config.invalidation_cascade:
            try:
                l2_client = await self._get_l2_client()
                if l2_client:
                    l2_key = self._generate_key(key)
                    await l2_client.delete(l2_key)
                    success = True
            except Exception as e:
                logger.warning(f"L2 cache delete failed: {e}")
        
        # Run invalidation hooks
        await self._run_invalidation_hooks(key)
        
        return success
    
    async def _run_invalidation_hooks(self, key: str):
        """Run all registered invalidation hooks."""
        for hook in self._invalidation_hooks:
            try:
                if asyncio.iscoroutinefunction(hook):
                    await hook(key)
                else:
                    hook(key)
            except Exception as e:
                logger.warning(f"Invalidation hook failed: {e}")
    
    def add_invalidation_hook(self, hook: Callable[[str], None]):
        """
        Add an invalidation hook.
        
        The hook is called whenever a key is deleted.
        
        Args:
            hook: Callback function that receives the invalidated key
        """
        self._invalidation_hooks.append(hook)
    
    def add_warmup_pattern(self, pattern: str):
        """
        Add a key pattern for cache warming.
        
        Args:
            pattern: Key pattern (supports wildcards)
        """
        self._warmup_patterns.append(pattern)
    
    async def warmup(self, keys: Optional[List[str]] = None) -> int:
        """
        Warm up the L1 cache from L2.
        
        Args:
            keys: Specific keys to warm up, or None to use patterns
            
        Returns:
            Number of keys loaded
        """
        if not self.config.warmup_enabled:
            return 0
        
        if not self.config.l2_enabled:
            logger.info("L2 cache disabled, skipping warmup")
            return 0
        
        loaded = 0
        
        try:
            l2_client = await self._get_l2_client()
            if not l2_client:
                return 0
            
            # Get keys to warm up
            if keys is None:
                # Use patterns to find keys
                all_keys = []
                for pattern in self._warmup_patterns:
                    l2_pattern = self._generate_key(pattern)
                    # Scan for keys matching pattern
                    cursor = 0
                    while True:
                        result = await l2_client.execute("scan", cursor, match=l2_pattern, count=100)
                        cursor = int(result[0])
                        all_keys.extend(result[1])
                        if cursor == 0:
                            break
                keys = all_keys
            
            # Load keys in batches
            for i in range(0, len(keys), self.config.warmup_batch_size):
                batch = keys[i:i + self.config.warmup_batch_size]
                
                for key in batch:
                    try:
                        data = await l2_client.get(key)
                        if data:
                            # Strip prefix for L1 key
                            l1_key = key.replace(self.config.l2_key_prefix, "")
                            value = json.loads(data)
                            self._l1.set(l1_key, value, self.config.l1_ttl_seconds)
                            loaded += 1
                    except Exception as e:
                        logger.debug(f"Failed to warm key {key}: {e}")
                
                # Delay between batches to avoid overwhelming Redis
                if self.config.warmup_delay_ms > 0:
                    await asyncio.sleep(self.config.warmup_delay_ms / 1000)
            
            self._stats.warmup_keys_loaded = loaded
            logger.info(f"Cache warmup complete: {loaded} keys loaded")
            
        except Exception as e:
            logger.error(f"Cache warmup failed: {e}")
        
        return loaded
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        stats = self._stats.to_dict()
        stats["l1_size"] = self._l1.size()
        stats["l1_max_size"] = self.config.l1_max_size
        stats["l1_evictions"] = self._l1.eviction_count()
        self._stats.l1_evictions = self._l1.eviction_count()
        return stats
    
    async def clear(self):
        """Clear all cache entries."""
        self._l1.clear()
        
        if self.config.l2_enabled:
            try:
                l2_client = await self._get_l2_client()
                if l2_client:
                    # Delete all keys with our prefix
                    pattern = self._generate_key("*")
                    cursor = 0
                    while True:
                        result = await l2_client.execute("scan", cursor, match=pattern, count=100)
                        cursor = int(result[0])
                        keys = result[1]
                        if keys:
                            await l2_client.delete(*keys)
                        if cursor == 0:
                            break
            except Exception as e:
                logger.warning(f"L2 cache clear failed: {e}")
        
        logger.info("Cache cleared")
    
    def cleanup_expired(self) -> int:
        """Clean up expired L1 entries."""
        return self._l1.cleanup_expired()


# Global tiered cache instance
_tiered_cache: Optional[TieredCache] = None


def get_tiered_cache(config: Optional[TieredCacheConfig] = None) -> TieredCache:
    """
    Get the global tiered cache instance.
    
    Args:
        config: Optional configuration (only used on first call)
        
    Returns:
        TieredCache instance
    """
    global _tiered_cache
    if _tiered_cache is None:
        _tiered_cache = TieredCache(config)
    return _tiered_cache


async def warmup_cache():
    """Warm up the global cache on application startup."""
    cache = get_tiered_cache()
    
    # Add common warmup patterns
    cache.add_warmup_pattern("model_pricing:*")
    cache.add_warmup_pattern("tenant_config:*")
    cache.add_warmup_pattern("provider_status:*")
    
    await cache.warmup()
