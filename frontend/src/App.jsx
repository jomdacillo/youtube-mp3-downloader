import React, { useState } from 'react';

// Component for the input field
function URLInput({ url, setUrl, onSubmit, isLoading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste YouTube URL or Playlist URL here..."
          className="flex-1 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner />
              Processing...
            </>
          ) : (
            <>
              <DownloadIcon />
              Convert
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// Loading spinner component
function LoadingSpinner() {
  return (
    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

// Download icon component
function DownloadIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

// Music icon component
function MusicIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  );
}

// ZIP icon component
function ZipIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
    </svg>
  );
}

// Quality selector component
function QualitySelector({ quality, setQuality }) {
  const qualities = [
    { value: '320', label: '320 kbps', desc: 'Highest Quality' },
    { value: '256', label: '256 kbps', desc: 'High Quality' },
    { value: '192', label: '192 kbps', desc: 'Standard' },
    { value: '128', label: '128 kbps', desc: 'Smaller Size' },
  ];

  return (
    <div className="w-full">
      <label className="block text-gray-400 text-sm mb-2">Audio Quality</label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {qualities.map((q) => (
          <button
            key={q.value}
            onClick={() => setQuality(q.value)}
            className={`p-3 rounded-lg border transition-all ${
              quality === q.value
                ? 'border-red-500 bg-red-500/20 text-white'
                : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600'
            }`}
          >
            <div className="font-semibold">{q.label}</div>
            <div className="text-xs opacity-70">{q.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// Download item component
function DownloadItem({ item, onDownload }) {
  const statusColors = {
    pending: 'text-gray-400',
    downloading: 'text-yellow-400',
    completed: 'text-green-400',
    error: 'text-red-400',
  };

  const statusIcons = {
    pending: '⏳',
    downloading: '⬇️',
    completed: '✅',
    error: '❌',
  };

  const getStatusText = () => {
    const statusName = item.status.charAt(0).toUpperCase() + item.status.slice(1);
    if (item.status === 'downloading' && typeof item.progress === 'number') {
      return `${statusName} - ${item.progress}%`;
    }
    return statusName;
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
      <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
        {item.thumbnail ? (
          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <MusicIcon />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-white font-medium truncate">{item.title}</h3>
        <p className="text-gray-500 text-sm">{item.duration || 'Unknown duration'}</p>
        <p className={`text-sm ${statusColors[item.status]}`}>
          {statusIcons[item.status]} {getStatusText()}
        </p>
      </div>
      {item.status === 'completed' && (
        <button
          onClick={() => onDownload(item)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all flex-shrink-0"
        >
          Download
        </button>
      )}
    </div>
  );
}

// Download list component
function DownloadList({ items, onDownload, onDownloadAll, isZipping }) {
  if (items.length === 0) return null;

  const completedItems = items.filter(item => item.status === 'completed');

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <MusicIcon />
          Downloads ({items.length})
        </h2>
        {completedItems.length >= 1 && (
          <button
            onClick={() => onDownloadAll(completedItems)}
            disabled={isZipping}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2"
          >
            {isZipping ? (
              <>
                <LoadingSpinner />
                Creating ZIP...
              </>
            ) : (
              <>
                <ZipIcon />
                Download All as ZIP ({completedItems.length})
              </>
            )}
          </button>
        )}
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {items.map((item) => (
          <DownloadItem key={item.id} item={item} onDownload={onDownload} />
        ))}
      </div>
    </div>
  );
}

// Instructions component
function Instructions() {
  return (
    <div className="w-full p-4 bg-gray-800/30 rounded-lg border border-gray-700/50">
      <h3 className="text-white font-medium mb-2">How to use:</h3>
      <ol className="text-gray-400 text-sm space-y-1 list-decimal list-inside">
        <li>Paste a YouTube video or playlist URL</li>
        <li>Select your preferred audio quality</li>
        <li>Click Convert and wait for processing</li>
        <li>Download your MP3 files</li>
      </ol>
      <p className="text-gray-500 text-xs mt-3">
        ℹ️ This UI requires the Python backend to be running on localhost:5000
      </p>
    </div>
  );
}

// Main App component
export default function App() {
  const [url, setUrl] = useState('');
  const [quality, setQuality] = useState('320');
  const [isLoading, setIsLoading] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloads, setDownloads] = useState([]);
  const [error, setError] = useState('');

  const isValidYouTubeUrl = (url) => {
    const pattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    return pattern.test(url);
  };

  const handleSubmit = async () => {
    setError('');
    
    if (!isValidYouTubeUrl(url)) {
      setError('Please enter a valid YouTube URL');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, quality }),
      });

      const data = await response.json();

      if (data.success) {
        const newItems = data.items.map((item) => ({
          id: item.id,
          title: item.title,
          duration: item.duration,
          thumbnail: item.thumbnail,
          status: 'downloading',
          progress: 0,
        }));
        setDownloads((prev) => [...newItems, ...prev]);
        setUrl('');
        
        // Start polling and simulated progress for each item
        newItems.forEach((item) => {
          simulateProgressAndPoll(item.id);
        });
      } else {
        setError(data.error || 'Failed to process URL');
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateProgressAndPoll = (itemId) => {
    let progress = 0;
    
    // Simulate progress while waiting for backend
    const progressInterval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 90) {
        progress = 90; // Cap at 90% until backend confirms completion
      }
      
      setDownloads((prev) =>
        prev.map((d) =>
          d.id === itemId && d.status === 'downloading'
            ? { ...d, progress: Math.round(progress) }
            : d
        )
      );
    }, 500);
    
    // Poll backend for actual status
    const pollStatus = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/status/${itemId}`);
        const status = await response.json();
        
        if (status.status === 'completed') {
          clearInterval(progressInterval);
          setDownloads((prev) =>
            prev.map((d) =>
              d.id === itemId
                ? { ...d, status: 'completed', progress: 100 }
                : d
            )
          );
        } else if (status.status === 'error') {
          clearInterval(progressInterval);
          setDownloads((prev) =>
            prev.map((d) =>
              d.id === itemId
                ? { ...d, status: 'error', progress: 0 }
                : d
            )
          );
        } else {
          // Keep polling
          setTimeout(pollStatus, 1000);
        }
      } catch (err) {
        console.error('Failed to check status:', err);
        setTimeout(pollStatus, 2000);
      }
    };
    
    pollStatus();
  };

  const handleDownload = (item) => {
    window.location.href = `http://localhost:5000/api/download/${item.id}`;
  };

  const handleDownloadAll = async (completedItems) => {
    setIsZipping(true);
    
    try {
      const ids = completedItems.map(item => item.id);
      
      const response = await fetch('http://localhost:5000/api/download-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = 'youtube-mp3-downloads.zip';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        a.remove();
      } else {
        setError('Failed to create ZIP file');
      }
    } catch (err) {
      setError('Failed to download ZIP file');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center justify-center gap-3">
            <span className="text-red-500">▶</span>
            YouTube to MP3
          </h1>
          <p className="text-gray-400">
            Convert YouTube videos and playlists to high-quality MP3
          </p>
        </div>

        <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 space-y-6">
          <URLInput
            url={url}
            setUrl={setUrl}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />

          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <QualitySelector quality={quality} setQuality={setQuality} />

          <DownloadList 
            items={downloads} 
            onDownload={handleDownload} 
            onDownloadAll={handleDownloadAll}
            isZipping={isZipping}
          />

          {downloads.length === 0 && <Instructions />}
        </div>

        <p className="text-center text-gray-600 text-sm">
          Built with React • Created by Joe Dacillo
        </p>
      </div>
    </div>
  );
}