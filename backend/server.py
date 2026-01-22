#!/usr/bin/env python3
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import subprocess
import os
import json
import uuid
import threading
import zipfile
import re
from pathlib import Path

app = Flask(__name__)
CORS(app)

DOWNLOAD_DIR = Path("downloads")
DOWNLOAD_DIR.mkdir(exist_ok=True)

downloads = {}

def sanitize_filename(title):
    """Remove invalid characters from filename."""
    # Remove invalid characters
    sanitized = re.sub(r'[<>:"/\\|?*]', '', title)
    # Replace multiple spaces with single space
    sanitized = re.sub(r'\s+', ' ', sanitized)
    # Trim and limit length
    sanitized = sanitized.strip()[:200]
    return sanitized if sanitized else 'untitled'

def get_video_info(url):
    cmd = [
        'yt-dlp',
        '--dump-json',
        '--flat-playlist',
        '--no-warnings',
        url
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        
        if result.returncode != 0:
            return None, result.stderr
        
        items = []
        for line in result.stdout.strip().split('\n'):
            if line:
                try:
                    data = json.loads(line)
                    video_id = data.get('id', str(uuid.uuid4()))
                    title = data.get('title', 'Unknown')
                    items.append({
                        'id': video_id,
                        'title': title,
                        'duration': format_duration(data.get('duration')),
                        'thumbnail': data.get('thumbnail'),
                        'url': data.get('url') or data.get('webpage_url') or f"https://youtube.com/watch?v={video_id}"
                    })
                except json.JSONDecodeError:
                    continue
        
        return items, None
    except subprocess.TimeoutExpired:
        return None, "Request timed out"
    except Exception as e:
        return None, str(e)

def format_duration(seconds):
    if not seconds:
        return "Unknown"
    
    seconds = int(seconds)
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"

def download_audio(video_url, video_id, title, quality):
    safe_title = sanitize_filename(title)
    output_path = DOWNLOAD_DIR / f"{safe_title}.mp3"
    
    # If file exists, add number suffix
    counter = 1
    while output_path.exists():
        output_path = DOWNLOAD_DIR / f"{safe_title} ({counter}).mp3"
        counter += 1
    
    quality_map = {
        '320': '0',
        '256': '2',
        '192': '4',
        '128': '6'
    }
    
    cmd = [
        'yt-dlp',
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', quality_map.get(quality, '0'),
        '--embed-thumbnail',
        '--add-metadata',
        '-o', str(output_path),
        '--no-playlist',
        '--no-warnings',
        video_url
    ]
    
    try:
        downloads[video_id] = {'status': 'downloading', 'progress': 0, 'title': title}
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        
        if result.returncode == 0 and output_path.exists():
            downloads[video_id] = {
                'status': 'completed',
                'progress': 100,
                'title': title,
                'filename': safe_title + '.mp3',
                'file': str(output_path)
            }
        else:
            downloads[video_id] = {
                'status': 'error',
                'title': title,
                'error': result.stderr or 'Download failed'
            }
    except subprocess.TimeoutExpired:
        downloads[video_id] = {'status': 'error', 'title': title, 'error': 'Download timed out'}
    except Exception as e:
        downloads[video_id] = {'status': 'error', 'title': title, 'error': str(e)}

@app.route('/api/convert', methods=['POST'])
def convert():
    data = request.json
    url = data.get('url', '').strip()
    quality = data.get('quality', '320')
    
    if not url:
        return jsonify({'success': False, 'error': 'URL is required'}), 400
    
    items, error = get_video_info(url)
    
    if error:
        return jsonify({'success': False, 'error': error}), 400
    
    if not items:
        return jsonify({'success': False, 'error': 'No videos found'}), 404
    
    for item in items:
        video_id = item['id']
        video_url = item.get('url', url)
        title = item.get('title', 'Unknown')
        
        thread = threading.Thread(
            target=download_audio,
            args=(video_url, video_id, title, quality)
        )
        thread.daemon = True
        thread.start()
    
    return jsonify({
        'success': True,
        'items': items,
        'message': f'Processing {len(items)} video(s)'
    })

@app.route('/api/status/<video_id>', methods=['GET'])
def get_status(video_id):
    status = downloads.get(video_id, {'status': 'pending'})
    return jsonify(status)

@app.route('/api/download/<video_id>', methods=['GET'])
def download_file(video_id):
    status = downloads.get(video_id)
    
    if not status or status.get('status') != 'completed':
        return jsonify({'error': 'File not ready'}), 404
    
    file_path = status.get('file')
    if not file_path or not os.path.exists(file_path):
        return jsonify({'error': 'File not found'}), 404
    
    return send_file(
        file_path,
        as_attachment=True,
        download_name=status.get('filename', os.path.basename(file_path))
    )

@app.route('/api/download-all', methods=['POST'])
def download_all():
    data = request.json
    video_ids = data.get('ids', [])
    
    if not video_ids:
        return jsonify({'error': 'No video IDs provided'}), 400
    
    # Create ZIP file
    zip_path = DOWNLOAD_DIR / f"youtube-mp3-{uuid.uuid4().hex[:8]}.zip"
    
    try:
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for video_id in video_ids:
                status = downloads.get(video_id)
                if status and status.get('status') == 'completed':
                    file_path = status.get('file')
                    if file_path and os.path.exists(file_path):
                        # Use the original title as filename in ZIP
                        filename = status.get('filename', os.path.basename(file_path))
                        zipf.write(file_path, filename)
        
        return send_file(
            zip_path,
            as_attachment=True,
            download_name='youtube-mp3-downloads.zip'
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    try:
        result = subprocess.run(['yt-dlp', '--version'], capture_output=True, text=True)
        yt_dlp_version = result.stdout.strip()
    except:
        yt_dlp_version = None
    
    return jsonify({
        'status': 'ok',
        'yt_dlp': yt_dlp_version or 'not installed'
    })

if __name__ == '__main__':
    print("""
╔═══════════════════════════════════════════════════════════╗
║         YouTube to MP3 Backend Server                     ║
║                                                           ║
║   API running at: http://localhost:5000                   ║
╚═══════════════════════════════════════════════════════════╝
    """)
    
    app.run(host='0.0.0.0', port=5000, debug=True)