# 🎵 YouTube to MP3 Downloader

Convert YouTube videos and playlists to high-quality MP3 files.

## Prerequisites

Make sure you have these installed:

- **Python 3** - Check: `python3 --version`
- **Node.js** - Check: `node --version`
- **FFmpeg** - Check: `ffmpeg -version`

### Installing Prerequisites (Mac)

**FFmpeg:**
1. Download from https://evermeet.cx/ffmpeg/
2. Extract and move to path:
```bash
   sudo mv ~/Downloads/ffmpeg /usr/local/bin/
   sudo chmod +x /usr/local/bin/ffmpeg
   sudo xattr -rd com.apple.quarantine /usr/local/bin/ffmpeg
```

**Node.js:**
- Download from https://nodejs.org

**Python:**
- Usually pre-installed on Mac. If not, download from https://python.org

---

## How to Run

### Step 1: Start the Backend

Open Terminal and run:
```bash
cd ~/youtube-mp3-downloader/backend
python3 server.py
```

You should see:
```
╔═══════════════════════════════════════════════════════════╗
║         YouTube to MP3 Backend Server                     ║
║                                                           ║
║   API running at: http://localhost:5000                   ║
╚═══════════════════════════════════════════════════════════╝
```

**Keep this terminal open!**

---

### Step 2: Start the Frontend

Open a **new terminal tab** (`Cmd + T`) and run:
```bash
cd ~/youtube-mp3-downloader/frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

---

### Step 3: Open the App

Go to **http://localhost:5173** in your browser.

---

## How to Use

1. Paste a YouTube video or playlist URL
2. Select audio quality (320kbps recommended)
3. Click **Convert**
4. Wait for download to complete
5. Click **Download** for individual files or **Download All as ZIP** for multiple files

---

## Stopping the App

- Press `Ctrl + C` in each terminal to stop the servers

---

## Troubleshooting

**"Cannot connect to server"**
- Make sure the backend is running (Step 1)

**"FFmpeg not found"**
- Install FFmpeg (see Prerequisites above)

**Port already in use**
- Kill existing processes:
```bash
  lsof -ti:5000 | xargs kill -9
  lsof -ti:5173 | xargs kill -9
```

---

## Project Structure
```
youtube-mp3-downloader/
├── frontend/           # React app
│   ├── src/
│   │   ├── App.jsx     # Main component
│   │   ├── main.jsx    # Entry point
│   │   └── index.css   # Styles
│   └── package.json
├── backend/
│   └── server.py       # Flask API server
└── README.md           # This file
```

---

Built with React + Flask + yt-dlp