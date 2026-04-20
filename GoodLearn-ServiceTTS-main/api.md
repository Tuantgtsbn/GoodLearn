# VieNeu-TTS API Reference

This document describes the HTTP API exposed by `apps/web_stream.py` for serving TTS requests from another service.

## Base URL

Default local server address:

```text
http://127.0.0.1:8001
```

If you run the app with a different host or port, replace the base URL accordingly.

## Running the server

Start the FastAPI server with:

```bash
python apps/web_stream.py
```

Or using `uv`:

```bash
uv run python apps/web_stream.py
```

## Endpoints

### 1. `GET /`

Returns a simple HTML UI for the streaming demo.

#### Request

```http
GET / HTTP/1.1
Host: 127.0.0.1:8001
```

#### Response

- `200 OK` with HTML content.

### 2. `GET /models`

Returns a list of available preset model keys and descriptions.

#### Request

```http
GET /models HTTP/1.1
Host: 127.0.0.1:8001
```

#### Response

- `200 OK`
- JSON array of model objects:

```json
[
  {"key": "q4", "name": "VieNeu 0.3B (Q4_0) - Fast/Light", "desc": "Recommended for most CPUs (Speed > Quality)", "active": false},
  {"key": "q8", "name": "VieNeu 0.3B (Q8_0) - High Quality", "desc": "Higher quality but slower (Requires strong CPU)", "active": false},
  {"key": "ngochuyen", "name": "VieNeu 0.3B (Q4_0) - Ngoc Huyen", "desc": "Ngoc Huyen Voice", "active": true}
]
```

### 3. `POST /set_model`

Switches the currently loaded model.

#### Request

```http
POST /set_model HTTP/1.1
Host: 127.0.0.1:8001
Content-Type: application/json

{
  "model_key": "pnnbao-ump/VieNeu-TTS-0.3B-ngoc-huyen-gguf-Q4_0"
}
```

#### Behavior

- If `model_key` matches one of the preset keys in the server, the server loads that preset model.
- If the value does not match a preset, the server accepts it only when the string contains `gguf`.
- This enables custom GGUF model usage.

#### Response

- `200 OK` with JSON `{ "status": "ok", "current_model": "..." }` on success.
- `200 OK` with JSON `{ "status": "error", "message": "..." }` on failure.

### 4. `POST /extract_url`

Extracts text from a remote URL and returns the extracted content.

#### Request

```http
POST /extract_url HTTP/1.1
Host: 127.0.0.1:8001
Content-Type: application/json

{
  "url": "https://example.com/article",
  "max_chars": 5000
}
```

#### Response

- `200 OK`
- JSON object with extracted text:

```json
{
  "status": "ok",
  "title": "Example Title",
  "text": "Extracted full article text...",
  "char_count": 1234,
  "truncated": false
}
```

- If extraction fails, response contains `status: "error"` and `message`.

### 5. `GET /voices`

Returns available preset voices from the currently loaded model.

#### Request

```http
GET /voices HTTP/1.1
Host: 127.0.0.1:8001
```

#### Response

- `200 OK`
- JSON list of voice objects, for example:

```json
[
  {"id": "ngoc_huyen", "name": "Ngọc Huyền"},
  {"id": "xuan_vinh", "name": "Xuân Vĩnh"}
]
```

- If voices are unavailable, response may include an error entry such as:

```json
[{"id": "error_no_voices", "name": "⚠️ ERROR: No voices found! Please create voices.json in the model folder."}]
```

### 6. `GET /stream`

Synthesizes speech and returns WAV audio as a streaming response.

#### Request

```http
GET /stream?text=Xin+chao&voice_id=ngoc_huyen HTTP/1.1
Host: 127.0.0.1:8001
```

#### Parameters

- `text` (required): The text to synthesize.
- `voice_id` (optional): The voice preset ID.

#### Response

- `200 OK`
- `Content-Type: audio/wav`
- Audio data in WAV format.

### 7. `POST /stream`

Synthesizes speech from JSON input and returns WAV audio as a streaming response.

#### Request

```http
POST /stream HTTP/1.1
Host: 127.0.0.1:8001
Content-Type: application/json

{
  "text": "Xin chào từ VieNeu TTS",
  "voice_id": "ngoc_huyen"
}
```

#### Response

- `200 OK`
- `Content-Type: audio/wav`
- Audio data in WAV format.

## Sample usage

### cURL example: set model

```bash
curl -X POST http://127.0.0.1:8001/set_model \
  -H "Content-Type: application/json" \
  -d '{"model_key":"pnnbao-ump/VieNeu-TTS-0.3B-ngoc-huyen-gguf-Q4_0"}'
```

### cURL example: synthesize speech

```bash
curl -X POST http://127.0.0.1:8001/stream \
  -H "Content-Type: application/json" \
  -d '{"text":"Xin chào","voice_id":"ngoc_huyen"}' \
  --output output.wav
```

## Notes

- The server must be running before calling these APIs.
- Use `/set_model` to switch to a custom GGUF model before calling `/stream`.
- If no voice preset is provided, the server uses the default voice from the loaded model.
