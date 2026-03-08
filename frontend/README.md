# Fitness Form AI - Frontend

Real-time AI-powered fitness form monitoring web application.

## Features

- 🎯 Real-time pose detection using MediaPipe
- 🧠 AI-powered form corrections via Gemini API
- 🔊 Voice feedback during exercise
- 📊 Automatic rep counting
- 📈 Post-workout analytics and personalized recommendations

## Setup

1. **No installation required!** This is a static web application.

2. **Configure Backend URL** (if needed):
   - Open `config.js`
   - Update `API_BASE_URL` if your backend is not on `localhost:5000`

3. **Serve the application**:
   
   You can use any static file server. Here are some options:

   **Option 1: Python**
   ```bash
   # Python 3
   python -m http.server 8000
   ```

   **Option 2: Node.js**
   ```bash
   npx serve .
   ```

   **Option 3: VS Code Live Server**
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

4. **Open in browser**:
   ```
   http://localhost:8000
   ```

## Browser Requirements

- Modern browser (Chrome, Edge, Firefox, Safari)
- Webcam access
- Speech Synthesis API support (for voice feedback)

## Usage

1. **Grant camera permission** when prompted
2. **Select exercise** (currently supports Squats)
3. **Click "Start Workout"**
4. **Position yourself** so your full body is visible
5. **Perform the exercise** - you'll receive real-time feedback
6. **End workout** to see analytics and personalized recommendations

## Troubleshooting

### Camera not working
- Check browser permissions
- Ensure no other application is using the camera
- Try refreshing the page

### No voice feedback
- Check browser audio permissions
- Ensure volume is not muted
- Some browsers require user interaction before enabling audio

### Backend connection failed
- Ensure backend server is running on port 5000
- Check `config.js` for correct API URL
- Application will still work with limited functionality (no AI feedback)

## File Structure

```
frontend/
├── index.html          # Main HTML structure
├── styles.css          # Premium styling
├── config.js           # Configuration
├── app.js              # Main application controller
├── pose-detector.js    # MediaPipe pose detection
├── form-analyzer.js    # Biomechanical analysis
├── feedback-manager.js # AI feedback coordination
├── audio-service.js    # Text-to-speech
├── rep-counter.js      # Rep counting logic
└── analytics.js        # Workout analysis
```

## Technology Stack

- **Pose Detection**: MediaPipe Pose
- **AI Feedback**: Google Gemini API (via backend)
- **Audio**: Web Speech Synthesis API
- **Styling**: Modern CSS with glassmorphism
- **Architecture**: Modular vanilla JavaScript

## Performance

- Target: 30+ FPS for pose detection
- Feedback latency: < 2 seconds
- Rep detection accuracy: > 95%

## Future Enhancements

- Additional exercises (pushups, deadlifts, etc.)
- Workout history tracking
- Progress charts
- Social features
- Mobile app version
