// Song Library Storage
let songLibrary = [];
let currentSongIndex = -1;
let isPlaying = false;
let currentTime = 0;
let duration = 0;
let progressInterval = null;

// DOM Elements
const addSongForm = document.getElementById('addSongForm');
const songList = document.getElementById('songList');
const searchInput = document.getElementById('searchSong');
const playAllBtn = document.getElementById('playAll');
const shuffleBtn = document.getElementById('shuffleBtn');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeSlider = document.getElementById('volumeSlider');
const vinylRecord = document.querySelector('.vinyl-record');
const progressBar = document.querySelector('.progress-fill');
const progressBarContainer = document.querySelector('.progress-bar');
const currentTimeDisplay = document.querySelector('.current-time');
const totalTimeDisplay = document.querySelector('.total-time');
const currentSongDisplay = document.getElementById('currentSong');
const totalSongsDisplay = document.getElementById('totalSongs');
const totalArtistsDisplay = document.getElementById('totalArtists');
const totalDurationDisplay = document.getElementById('totalDuration');

// Initialize App
function init() {
    loadSongsFromStorage();
    renderSongList();
    updateStatistics();
    addEventListeners();
    
    // Add some sample songs if library is empty
    if (songLibrary.length === 0) {
        addSampleSongs();
    }
}

// Add Sample Songs
function addSampleSongs() {
    const sampleSongs = [
        {
            id: generateId(),
            title: "Blinding Lights",
            artist: "The Weeknd",
            album: "After Hours",
            duration: "3:20",
            genre: "Pop"
        },
        {
            id: generateId(),
            title: "Shape of You",
            artist: "Ed Sheeran",
            album: "÷ (Divide)",
            duration: "3:53",
            genre: "Pop"
        },
        {
            id: generateId(),
            title: "Bohemian Rhapsody",
            artist: "Queen",
            album: "A Night at the Opera",
            duration: "5:55",
            genre: "Rock"
        },
        {
            id: generateId(),
            title: "Levitating",
            artist: "Dua Lipa",
            album: "Future Nostalgia",
            duration: "3:23",
            genre: "Pop"
        },
        {
            id: generateId(),
            title: "Starboy",
            artist: "The Weeknd",
            album: "Starboy",
            duration: "3:50",
            genre: "R&B"
        }
    ];
    
    songLibrary = sampleSongs;
    saveSongsToStorage();
    renderSongList();
    updateStatistics();
}

// Generate Unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Event Listeners
function addEventListeners() {
    addSongForm.addEventListener('submit', handleAddSong);
    searchInput.addEventListener('input', handleSearch);
    playAllBtn.addEventListener('click', playAll);
    shuffleBtn.addEventListener('click', shufflePlaylist);
    playPauseBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', playPrevious);
    nextBtn.addEventListener('click', playNext);
    volumeSlider.addEventListener('input', handleVolume);
    progressBarContainer.addEventListener('click', seekProgress);
}

// Handle Add Song
function handleAddSong(e) {
    e.preventDefault();
    
    const songTitle = document.getElementById('songTitle').value.trim();
    const artistName = document.getElementById('artistName').value.trim();
    const albumName = document.getElementById('albumName').value.trim();
    const songDuration = document.getElementById('songDuration').value.trim();
    const songGenre = document.getElementById('songGenre').value;
    
    if (!songTitle || !artistName || !songDuration) {
        showNotification('Please fill in all required fields!', 'error');
        return;
    }
    
    const newSong = {
        id: generateId(),
        title: songTitle,
        artist: artistName,
        album: albumName || 'Unknown Album',
        duration: songDuration,
        genre: songGenre
    };
    
    songLibrary.unshift(newSong);
    saveSongsToStorage();
    renderSongList();
    updateStatistics();
    
    // Reset form with animation
    addSongForm.reset();
    showNotification(`"${songTitle}" added successfully!`, 'success');
}

// Render Song List
function renderSongList(songs = songLibrary) {
    if (songs.length === 0) {
        songList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎵</div>
                <p>No songs in your playlist. Add some music!</p>
            </div>
        `;
        return;
    }
    
    songList.innerHTML = songs.map((song, index) => `
        <div class="song-item ${currentSongIndex === songLibrary.indexOf(song) && isPlaying ? 'playing' : ''}" 
             data-index="${songLibrary.indexOf(song)}">
            <div class="song-number">${songLibrary.indexOf(song) + 1}</div>
            <div class="song-details">
                <div class="song-title">${song.title}</div>
                <div class="song-artist">${song.artist}</div>
                <div class="song-album">${song.album}</div>
            </div>
            <div class="song-genre">${song.genre}</div>
            <div class="song-duration">${song.duration}</div>
            <div class="song-actions">
                <button class="action-btn play" onclick="playSong(${songLibrary.indexOf(song)})" title="Play">▶</button>
                <button class="action-btn delete" onclick="deleteSong('${song.id}')" title="Delete">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Play Song
function playSong(index) {
    if (index < 0 || index >= songLibrary.length) return;
    
    currentSongIndex = index;
    const song = songLibrary[index];
    
    // Update UI
    currentSongDisplay.innerHTML = `
        <p class="song-name">${song.title}</p>
        <p class="artist-name">${song.artist} • ${song.album}</p>
    `;
    
    // Parse duration
    duration = parseDuration(song.duration);
    currentTime = 0;
    totalTimeDisplay.textContent = song.duration;
    
    // Start playing
    isPlaying = true;
    playPauseBtn.textContent = '⏸';
    vinylRecord.classList.add('spinning');
    
    // Update song list
    renderSongList();
    
    // Start progress
    startProgress();
    
    showNotification(`Now playing: ${song.title}`, 'info');
}

// Toggle Play/Pause
function togglePlayPause() {
    if (currentSongIndex === -1) {
        if (songLibrary.length > 0) {
            playSong(0);
        } else {
            showNotification('No songs available!', 'error');
        }
        return;
    }
    
    isPlaying = !isPlaying;
    
    if (isPlaying) {
        playPauseBtn.textContent = '⏸';
        vinylRecord.classList.add('spinning');
        startProgress();
    } else {
        playPauseBtn.textContent = '▶';
        vinylRecord.classList.remove('spinning');
        stopProgress();
    }
}

// Play Previous
function playPrevious() {
    if (currentSongIndex > 0) {
        playSong(currentSongIndex - 1);
    } else if (songLibrary.length > 0) {
        playSong(songLibrary.length - 1);
    }
}

// Play Next
function playNext() {
    if (currentSongIndex < songLibrary.length - 1) {
        playSong(currentSongIndex + 1);
    } else if (songLibrary.length > 0) {
        playSong(0);
    }
}

// Play All
function playAll() {
    if (songLibrary.length > 0) {
        playSong(0);
        showNotification('Playing all songs!', 'success');
    } else {
        showNotification('No songs to play!', 'error');
    }
}

// Shuffle Playlist
function shufflePlaylist() {
    const shuffled = [...songLibrary].sort(() => Math.random() - 0.5);
    renderSongList(shuffled);
    showNotification('Playlist shuffled!', 'success');
}

// Delete Song
function deleteSong(id) {
    const songIndex = songLibrary.findIndex(s => s.id === id);
    const song = songLibrary.find(s => s.id === id);
    
    if (confirm(`Delete "${song.title}"?`)) {
        // If currently playing song is deleted
        if (songIndex === currentSongIndex) {
            stopProgress();
            isPlaying = false;
            vinylRecord.classList.remove('spinning');
            currentSongIndex = -1;
            currentSongDisplay.innerHTML = `
                <p class="song-name">Select a song to play</p>
                <p class="artist-name">-</p>
            `;
            playPauseBtn.textContent = '▶';
        } else if (songIndex < currentSongIndex) {
            currentSongIndex--;
        }
        
        songLibrary = songLibrary.filter(s => s.id !== id);
        saveSongsToStorage();
        renderSongList();
        updateStatistics();
        showNotification(`"${song.title}" deleted!`, 'success');
    }
}

// Handle Search
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        renderSongList();
        return;
    }
    
    const filtered = songLibrary.filter(song => 
        song.title.toLowerCase().includes(searchTerm) ||
        song.artist.toLowerCase().includes(searchTerm) ||
        song.album.toLowerCase().includes(searchTerm) ||
        song.genre.toLowerCase().includes(searchTerm)
    );
    
    renderSongList(filtered);
}

// Handle Volume
function handleVolume(e) {
    const volume = e.target.value;
    // In a real app, this would control audio volume
    console.log('Volume:', volume);
}

// Progress Management
function startProgress() {
    stopProgress();
    progressInterval = setInterval(() => {
        if (isPlaying && currentTime < duration) {
            currentTime++;
            updateProgress();
        } else if (currentTime >= duration && isPlaying) {
            // Song ended, play next
            playNext();
        }
    }, 1000);
}

function stopProgress() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
}

function updateProgress() {
    const percentage = (currentTime / duration) * 100;
    progressBar.style.width = `${percentage}%`;
    currentTimeDisplay.textContent = formatTime(currentTime);
}

function seekProgress(e) {
    if (currentSongIndex === -1) return;
    
    const rect = progressBarContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    currentTime = Math.floor(duration * percentage);
    updateProgress();
}

// Utility Functions
function parseDuration(durationStr) {
    const parts = durationStr.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Update Statistics
function updateStatistics() {
    totalSongsDisplay.textContent = songLibrary.length;
    
    const uniqueArtists = new Set(songLibrary.map(s => s.artist));
    totalArtistsDisplay.textContent = uniqueArtists.size;
    
    const totalSeconds = songLibrary.reduce((sum, song) => {
        return sum + parseDuration(song.duration);
    }, 0);
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    totalDurationDisplay.textContent = hours > 0 
        ? `${hours}h ${minutes}m` 
        : `${minutes}m`;
}

// Local Storage
function saveSongsToStorage() {
    localStorage.setItem('songLibrary', JSON.stringify(songLibrary));
}

function loadSongsFromStorage() {
    const stored = localStorage.getItem('songLibrary');
    if (stored) {
        songLibrary = JSON.parse(stored);
    }
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? 'rgba(0, 255, 0, 0.2)' : 
                     type === 'error' ? 'rgba(255, 0, 0, 0.2)' : 
                     'rgba(255, 215, 0, 0.2)'};
        color: #fff;
        border-radius: 10px;
        border: 2px solid ${type === 'success' ? '#00ff00' : 
                            type === 'error' ? '#ff0000' : 
                            '#ffd700'};
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 1000;
        animation: slideInRight 0.5s ease-out;
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

// Easter Egg: Double click on logo to add random songs
document.querySelector('.logo-3d').addEventListener('dblclick', () => {
    const randomSongs = [
        { title: "Imagine", artist: "John Lennon", album: "Imagine", duration: "3:03", genre: "Rock" },
        { title: "Thriller", artist: "Michael Jackson", album: "Thriller", duration: "5:57", genre: "Pop" },
        { title: "Hotel California", artist: "Eagles", album: "Hotel California", duration: "6:30", genre: "Rock" },
        { title: "Sweet Child O' Mine", artist: "Guns N' Roses", album: "Appetite for Destruction", duration: "5:56", genre: "Rock" },
        { title: "Billie Jean", artist: "Michael Jackson", album: "Thriller", duration: "4:54", genre: "Pop" }
    ];
    
    const randomSong = randomSongs[Math.floor(Math.random() * randomSongs.length)];
    songLibrary.unshift({ ...randomSong, id: generateId() });
    saveSongsToStorage();
    renderSongList();
    updateStatistics();
    showNotification(`Random song added: ${randomSong.title}`, 'success');
});
