# 🚀 Quick Start Guide - Fitness Form AI

## ✅ What's Already Done

1. ✅ Backend server is **RUNNING** on `http://localhost:5000`
2. ✅ All dependencies installed
3. ✅ Project structure created
4. ✅ All code files implemented

## ⚡ Next Steps (2 minutes)

### Step 1: Add Your Gemini API Key

1. Open this file: `backend\.env`
2. Replace `your_gemini_api_key_here` with your actual Gemini API key
3. Get your key here: https://makersuite.google.com/app/apikey

```env
GEMINI_API_KEY=AIza...your_actual_key_here
```

### Step 2: Open the Frontend

**Option A - Python (Recommended)**:
```bash
cd frontend
python -m http.server 8000
```

**Option B - VS Code Live Server**:
1. Right-click `frontend/index.html`
2. Select "Open with Live Server"

### Step 3: Open in Browser

Navigate to: **http://localhost:8000**

### Step 4: Grant Permissions

When prompted:
- ✅ Allow camera access
- ✅ Allow microphone access (for audio feedback)

### Step 5: Start Working Out!

1. Click **"Start Workout"**
2. Position yourself so your **full body is visible**
3. Perform squats and listen for voice feedback
4. Watch your rep count increase
5. Click **"End Workout"** to see analytics

---

## 🎯 What to Expect

### During Workout:
- 👁️ Green skeleton overlay on your body
- 🔊 Voice corrections when form is wrong
- 📊 Live rep counter
- ⚡ Real-time feedback overlay

### After Workout:
- 📈 Performance summary
- 🤖 AI-generated analysis
- 💪 Personalized drill suggestions

---

## 🐛 Troubleshooting

### Camera not showing?
- Check browser permissions (Settings → Privacy → Camera)
- Refresh the page
- Try Chrome or Edge browser

### No voice feedback?
- Unmute your browser
- Check volume settings
- First feedback may take 2-3 seconds

### Backend connection failed?
- Backend is already running ✅
- If you closed it, restart with: `python app.py`
- Check that port 5000 is not blocked

---

## 📚 Documentation

- **Full Walkthrough**: See `walkthrough.md` in artifacts
- **Backend API**: See `backend/README.md`
- **Frontend Guide**: See `frontend/README.md`
- **Project Overview**: See `README.md`

---

## 🎉 You're Ready!

Everything is set up and running. Just add your API key and open the frontend!

**Happy training! 💪🏋️‍♂️**
