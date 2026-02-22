# API Reference

> AI Legal Ops Gateway - Complete API Documentation

**Base URL:** `https://api.ai-legal-ops.de/`  
**Version:** 0.8.10  
**Authentication:** License Key (Header: `X-License-Key`)

---

## Authentication

All API endpoints (except `/health` and `/v1/providers`) require authentication via license key.

```bash
# Header-based authentication
curl -H "X-License-Key: your-license-key" \
     https://api.ai-legal-ops.de/api/v1/generate
```

---

## Core Endpoints

### Generate Text

**POST** `/api/v1/generate`

Generate AI text responses with privacy protection (PII Shield).

**Request:**
```json
{
  "prompt": "Explain GDPR Article 28",
  "model": "mistral-small-3.2-24b-instruct-2506",
  "max_tokens": 500,
  "temperature": 0.7,
  "eu_only": true
}
```

**Response:**
```json
{
  "content": "Article 28 of the GDPR...",
  "tokens_used": 234,
  "credits_deducted": 0.0012,
  "model": "mistral-small-3.2-24b-instruct-2506",
  "provider": "scaleway",
  "eu_compliant": true,
  "pii_detected": false
}
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | string | Yes | Input text (max 100k tokens) |
| `model` | string | No | Model ID (default: platform default) |
| `max_tokens` | integer | No | Max output tokens (default: 512) |
| `temperature` | float | No | 0.0-2.0 (default: 0.7) |
| `eu_only` | boolean | No | Force EU providers (default: true) |

---

### Vision Analysis

**POST** `/api/v1/vision`

Analyze images with AI vision models.

**Request:**
```json
{
  "prompt": "Describe this document",
  "image_url": "https://example.com/image.jpg",
  "model": "pixtral-12b-2409"
}
```

**Response:**
```json
{
  "content": "This document appears to be...",
  "tokens_used": 189,
  "credits_deducted": 0.0008
}
```

---

### Audio Transcription

**POST** `/api/v1/audio/transcribe`

Transcribe audio files (max 25MB, 30 min).

**Request:** `multipart/form-data`
```bash
curl -X POST \
  -H "X-License-Key: your-key" \
  -F "file=@audio.mp3" \
  -F "model=whisper-large-v3" \
  -F "language=de" \
  https://api.ai-legal-ops.de/api/v1/audio/transcribe
```

**Response:**
```json
{
  "text": "Transkribierter Text...",
  "language": "de",
  "duration_seconds": 45.3
}
```

---

### Text Embeddings

**POST** `/api/v1/embeddings`

Generate text embeddings for semantic search.

**Request:**
```json
{
  "input": ["Text 1", "Text 2"],
  "model": "qwen3-embedding-8b"
}
```

**Response:**
```json
{
  "data": [
    {"index": 0, "embedding": [0.123, ...]},
    {"index": 1, "embedding": [0.456, ...]}
  ],
  "model": "qwen3-embedding-8b",
  "usage": {"total_tokens": 12}
}
```

---

## Utility Endpoints

### Health Check

**GET** `/health`

No authentication required.

```json
{
  "status": "healthy",
  "version": "0.8.10",
  "database": "connected",
  "uptime_seconds": 86400
}
```

### List Providers

**GET** `/api/v1/providers`

Returns available AI providers and models.

```json
{
  "providers": [
    {
      "name": "scaleway",
      "region": "EU",
      "eu_compliant": true,
      "models": ["mistral-small-3.2-24b-instruct-2506", ...]
    }
  ]
}
```

---

## Rate Limiting

| Limit Type | Value | Scope |
|------------|-------|-------|
| API Requests | 100/min | Per License |
| Generate Tokens | 100k/min | Per License |
| File Upload | 25 MB | Per Request |

**Headers returned:**
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp of reset

**429 Response:**
```json
{
  "detail": "Rate limit exceeded",
  "retry_after": 60
}
```

---

## Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request format |
| 401 | Unauthorized | Valid license key required |
| 402 | Insufficient Credits | Top up credits |
| 403 | Forbidden | License inactive or IP blocked |
| 429 | Rate Limited | Wait and retry |
| 500 | Server Error | Contact support |

**Error Response Format (RFC 7807):**
```json
{
  "type": "https://api.ai-legal-ops.de/errors/insufficient_credits",
  "title": "Insufficient Credits",
  "status": 402,
  "detail": "Your account has 0 credits remaining",
  "instance": "/api/v1/generate",
  "trace_id": "abc123"
}
```

---

## SDKs & Examples

### Python

```python
import httpx

client = httpx.Client(
    base_url="https://api.ai-legal-ops.de",
    headers={"X-License-Key": "your-key"}
)

response = client.post("/api/v1/generate", json={
    "prompt": "Hello, AI!",
    "max_tokens": 100
})
print(response.json()["content"])
```

### JavaScript

```javascript
const response = await fetch('https://api.ai-legal-ops.de/api/v1/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-License-Key': 'your-key'
  },
  body: JSON.stringify({
    prompt: 'Hello, AI!',
    max_tokens: 100
  })
});
const data = await response.json();
console.log(data.content);
```

### cURL

```bash
curl -X POST https://api.ai-legal-ops.de/api/v1/generate \
  -H "Content-Type: application/json" \
  -H "X-License-Key: your-key" \
  -d '{"prompt": "Hello, AI!", "max_tokens": 100}'
```

---

## Changelog

See [CHANGELOG.md](/changelog) for API version history.
