# Audio Router

Vendor-agnostic Audio Orchestration Server. Routes AI audio generation requests to multiple local/remote engines (ACE-Step, Levo2, Suno, Yue, etc.) through a unified `/api/v1/` interface.

## Quick Start

```bash
cd audio-router
cp .env.example .env
# Edit .env and set API_KEY=your_secret_key_here
npm install
npm start
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Service info |
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/engines` | List registered engines |
| POST | `/api/v1/generate` | Generate audio |

### POST /api/v1/generate

**Headers:**
```
X-API-Key: your_secret_key_here
Content-Type: application/json
```

**Body:**
```json
{
  "prompt": "a cheerful acoustic guitar melody",
  "style": "acoustic",
  "engine_id": "ace-step",
  "mode": "local"
}
```

**Response:**
```json
{
  "success": true,
  "engine": "ace-step",
  "mode": "local",
  "data": { ... },
  "meta": { "elapsed_ms": 1234 }
}
```

## Engine Configuration

Edit `src/config/engines.js` to add or modify engine mappings. Each engine needs:
- `id` — unique identifier
- `host` / `port` — service address
- `endpoint` — target API path
- `method` — HTTP method

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3210 | Server port |
| API_KEY | — | Bearer key for `X-API-Key` header |
| PROXY_TIMEOUT | 30000 | Proxy call timeout (ms) |
| MAX_RETRIES | 3 | Retry attempts per proxy call |
| LOG_FILE | logs/server.log | Log output path |

## License

MIT
