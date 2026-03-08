# Fitness Form AI - Backend

Flask backend for the Fitness Form AI system.

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
```

2. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
cp .env.example .env
```

5. Add your Gemini API key to `.env`:
```
GEMINI_API_KEY=your_actual_api_key_here
```

## Running the Server

```bash
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### `GET /api/health`
Health check endpoint.

### `POST /api/generate-correction`
Generate instant corrective feedback.

**Request body:**
```json
{
  "type": "rounded_back",
  "severity": "high",
  "message": "Straighten your back"
}
```

### `POST /api/analyze-workout`
Analyze workout session and get personalized recommendations.

**Request body:**
```json
{
  "total_reps": 20,
  "correct_reps": 15,
  "errors": [...],
  "exercise": "squat"
}
```

### `GET /api/exercises`
Get available exercises and configurations.

### `POST /api/validate-form`
Validate exercise form from pose landmarks.

### `POST /api/clear-cache`
Clear feedback cache.
