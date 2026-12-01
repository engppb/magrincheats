// ============================================================
// MAGRIN CHEATS — Music Player (YouTube IFrame API)
// ============================================================
(function () {
  "use strict";

  // Configuration — multiple fallbacks for embeddable tracks (verified embeddable)
  const YOUTUBE_VIDEO_IDS = [
    "Cr7xYSLwBEs",           // User requested
    "jfKfPfyJRdk",           // Lofi Girl
    "5qap5aO4i9A",           // Chillhop
    "dQw4w9WgXcQ",           // Rick Astley - guaranteed embeddable
    "9bZkp7q19f0",           // PSY Gangnam Style - embeddable
    "kJQP7kiw5Fk",           // Luis Fonsi Despacito - embeddable
  ];
  let currentVideoIndex = 0;
  const YOUTUBE_VIDEO_ID = YOUTUBE_VIDEO_IDS[currentVideoIndex];
  const DEFAULT_VOLUME = 0.3;
  const STORAGE_KEY = "magrin_music_prefs";

  // State
  let player = null;
  let ytApiReady = false;
  let playerReady = false;
  let isPlaying = false;
  let currentVolume = DEFAULT_VOLUME;
  let isMuted = false;
  let progressUpdateInterval = null;
  let userInteracted = false;

  // DOM Elements
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const elements = {
    player: $("#musicPlayer"),
    playPause: $("#musicPlayPause"),
    prev: $("#musicPrev"),
    next: $("#musicNext"),
    volumeSlider: $("#volumeSlider"),
    volIcon: $("#volIcon"),
    volIconMax: $("#volIconMax"),
    progressBar: $("#progressBar"),
    progressTime: $("#progressTime"),
    musicTitle: $("#musicTitle"),
    musicArtist: $("#musicArtist"),
    musicToggle: $("#musicToggle"),
    progressContainer: $("#musicProgress"),
  };

  // Format time helper
  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  // Update volume icon
  function updateVolumeIcon() {
    const vol = isMuted ? 0 : currentVolume;
    const icon = elements.volIcon;
    const iconMax = elements.volIconMax;
    if (!icon || !iconMax) return;

    if (vol === 0) {
      icon.innerHTML = '<use href="#i-volume-mute"/>';
      iconMax.innerHTML = '<use href="#i-volume-mute"/>';
    } else if (vol < 0.5) {
      icon.innerHTML = '<use href="#i-volume-low"/>';
      iconMax.innerHTML = '<use href="#i-volume-low"/>';
    } else {
      icon.innerHTML = '<use href="#i-volume-high"/>';
      iconMax.innerHTML = '<use href="#i-volume-high"/>';
    }
  }

  // Update play/pause button
  function updatePlayPauseButton() {
    const btn = elements.playPause;
    if (!btn) return;
    if (isPlaying) {
      btn.innerHTML = '<svg class="ico"><use href="#i-pause"/></svg>';
      btn.setAttribute("aria-label", "Pausar");
      btn.title = "Pausar";
    } else {
      btn.innerHTML = '<svg class="ico"><use href="#i-play"/></svg>';
      btn.setAttribute("aria-label", "Reproduzir");
      btn.title = "Reproduzir";
    }
  }

  // Update progress bar
  function updateProgress() {
    if (!player || !playerReady) return;
    try {
      const current = player.getCurrentTime();
      const duration = player.getDuration();
      if (!isFinite(duration) || duration <= 0) return;
      const percent = (current / duration) * 100;
      const fill = elements.progressBar;
      const timeEl = elements.progressTime;
      if (fill) fill.style.width = `${percent}%`;
      if (timeEl) timeEl.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    } catch (e) {
      // Ignore errors during progress update
    }
  }

  // Start progress interval
  function startProgressInterval() {
    if (progressUpdateInterval) clearInterval(progressUpdateInterval);
    progressUpdateInterval = setInterval(updateProgress, 500);
  }

  // Stop progress interval
  function stopProgressInterval() {
    if (progressUpdateInterval) {
      clearInterval(progressUpdateInterval);
      progressUpdateInterval = null;
    }
  }

  // Save preferences to localStorage
  function savePrefs() {
    try {
      const prefs = {
        volume: currentVolume,
        muted: isMuted,
        expanded: elements.player?.classList.contains("expanded") || false,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {
      // Ignore storage errors
    }
  }

  // Load preferences from localStorage
  function loadPrefs() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const prefs = JSON.parse(stored);
        if (typeof prefs.volume === "number") currentVolume = Math.max(0, Math.min(1, prefs.volume));
        if (typeof prefs.muted === "boolean") isMuted = prefs.muted;
        if (prefs.expanded && elements.player) elements.player.classList.add("expanded");
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  // Apply volume to player
  function applyVolume() {
    if (player && playerReady) {
      const vol = isMuted ? 0 : currentVolume;
      player.setVolume(vol * 100);
    }
    if (elements.volumeSlider) elements.volumeSlider.value = currentVolume;
    updateVolumeIcon();
  }

  // Toggle play/pause
  function togglePlayPause() {
    if (!player || !playerReady) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }

  // Play
  function play() {
    if (!player || !playerReady) return;
    player.playVideo();
  }

  // Pause
  function pause() {
    if (!player || !playerReady) return;
    player.pauseVideo();
  }

  // Seek to percentage
  function seekToPercent(percent) {
    if (!player || !playerReady) return;
    try {
      const duration = player.getDuration();
      if (isFinite(duration) && duration > 0) {
        player.seekTo(duration * percent, true);
      }
    } catch (e) {
      // Ignore
    }
  }

  // Toggle expanded state
  function toggleExpanded() {
    if (!elements.player) return;
    elements.player.classList.toggle("expanded");
    savePrefs();
  }

  // Initialize player when YouTube API is ready
  function initPlayer() {
    if (!ytApiReady || playerReady) return;

    // Create YT Player — autoplay=1 + mute=1 + playsinline=1 is the only combo browsers allow without interaction
    player = new YT.Player("yt-player-placeholder", {
      videoId: YOUTUBE_VIDEO_ID,
      width: "0",
      height: "0",
      playerVars: {
        autoplay: 1,          // Critical: tell YT to start immediately
        loop: 1,
        playlist: YOUTUBE_VIDEO_ID,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        playsinline: 1,       // Required for mobile autoplay
        rel: 0,
        showinfo: 0,
        start: 0,
        mute: 1,              // Must be muted for autoplay to work
        enablejsapi: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: onPlayerReady,
        onStateChange: onPlayerStateChange,
        onError: onPlayerError,
      },
    });
  }

  // Player ready callback — start playback immediately (muted), unmute on first interaction
  function onPlayerReady(event) {
    playerReady = true;
    player = event.target;

    // Apply saved volume (muted state preserved)
    applyVolume();

    // Force loop
    player.setLoop(true);

    // Update title/artist from video data if available
    try {
      const data = player.getVideoData();
      if (data && data.title) {
        elements.musicTitle.textContent = data.title;
      }
    } catch (e) {
      elements.musicTitle.textContent = "MAGRIN CHEATS Radio";
    }
    elements.musicArtist.textContent = "Background Mix";

    // Autoplay immediately — browser allows this ONLY because mute=1 + autoplay=1 + playsinline=1
    try {
      player.playVideo();
    } catch (e) {
      // Ignore — will retry on first interaction
    }

    // Update UI
    updatePlayPauseButton();
  }

  // Player state change callback
  function onPlayerStateChange(event) {
    const state = event.data;
    // YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
    if (state === YT.PlayerState.PLAYING) {
      isPlaying = true;
      elements.player?.classList.add("playing");
      startProgressInterval();
    } else if (state === YT.PlayerState.PAUSED) {
      isPlaying = false;
      elements.player?.classList.remove("playing");
      stopProgressInterval();
    } else if (state === YT.PlayerState.ENDED) {
      // Playlist loop should handle this, but force restart if needed
      isPlaying = false;
      elements.player?.classList.remove("playing");
      stopProgressInterval();
      try { player.playVideo(); } catch (e) {}
    } else if (state === YT.PlayerState.BUFFERING) {
      // Keep previous state
    }
    updatePlayPauseButton();
  }

  // Player error callback — try next video on 150 (not embeddable) or 100 (not found)
  function onPlayerError(event) {
    console.warn("[MusicPlayer] YouTube player error:", event.data);
    if ((event.data === 150 || event.data === 100) && currentVideoIndex < YOUTUBE_VIDEO_IDS.length - 1) {
      currentVideoIndex++;
      loadNextVideo();
      return;
    }
    // All fallbacks exhausted
    elements.musicTitle.textContent = "Música indisponível";
    elements.musicArtist.textContent = "Clique no botão play para tentar novamente";
    elements.player?.classList.add("error");
  }

  function loadNextVideo() {
    if (!player || !playerReady) return;
    const nextId = YOUTUBE_VIDEO_IDS[currentVideoIndex];
    console.info("[MusicPlayer] Fallback to video:", nextId);
    player.loadVideoById(nextId);
  }

  // Attempt autoplay / unmute on first user interaction
  function attemptAutoplay() {
    if (!playerReady) return;
    // Unmute and play at saved volume
    player.unMute();
    isMuted = false;
    // Keep saved volume, fallback to DEFAULT_VOLUME
    if (currentVolume === 0) currentVolume = DEFAULT_VOLUME;
    applyVolume();
    try {
      player.playVideo();
    } catch (e) {
      // Ignore
    }
  }

  // Handle first user interaction — unmute + play if needed
  function handleFirstInteraction() {
    if (userInteracted) return;
    userInteracted = true;
    if (playerReady) {
      // If still muted (autoplay was muted), unmute now
      if (isMuted || player.isMuted()) {
        attemptAutoplay();
      } else if (!isPlaying) {
        try { player.playVideo(); } catch (e) {}
      }
    }
    // Remove listeners after first interaction
    document.removeEventListener("click", handleFirstInteraction);
    document.removeEventListener("keydown", handleFirstInteraction);
    document.removeEventListener("touchstart", handleFirstInteraction);
  }

  // Bind UI events
  function bindEvents() {
    // Play/Pause
    elements.playPause?.addEventListener("click", () => {
      handleFirstInteraction();
      // If in error state, retry with first video
      if (elements.player?.classList.contains("error")) {
        currentVideoIndex = 0;
        elements.player.classList.remove("error");
        if (playerReady) {
          player.loadVideoById(YOUTUBE_VIDEO_IDS[0]);
        }
      } else {
        togglePlayPause();
      }
    });

    // Volume slider
    elements.volumeSlider?.addEventListener("input", (e) => {
      handleFirstInteraction();
      currentVolume = parseFloat(e.target.value);
      isMuted = currentVolume === 0;
      applyVolume();
      savePrefs();
    });

    // Volume icon click - toggle mute
    elements.volIcon?.addEventListener("click", () => {
      handleFirstInteraction();
      isMuted = !isMuted;
      applyVolume();
      savePrefs();
    });

    elements.volIconMax?.addEventListener("click", () => {
      handleFirstInteraction();
      isMuted = !isMuted;
      applyVolume();
      savePrefs();
    });

    // Progress bar click/seek
    elements.progressContainer?.addEventListener("click", (e) => {
      handleFirstInteraction();
      const rect = elements.progressContainer.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      seekToPercent(percent);
    });

    // Keyboard seek on progress container
    elements.progressContainer?.addEventListener("keydown", (e) => {
      if (!playerReady) return;
      const duration = player.getDuration();
      if (!isFinite(duration)) return;
      const current = player.getCurrentTime();
      const step = duration * 0.05; // 5%
      if (e.key === "ArrowRight") {
        player.seekTo(Math.min(duration, current + step), true);
      } else if (e.key === "ArrowLeft") {
        player.seekTo(Math.max(0, current - step), true);
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "m") {
        isMuted = !isMuted;
        applyVolume();
        savePrefs();
      }
    });

    // Expand/collapse toggle
    elements.musicToggle?.addEventListener("click", toggleExpanded);

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Only if not typing in input
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === " ") {
        e.preventDefault();
        handleFirstInteraction();
        togglePlayPause();
      } else if (e.key === "m") {
        handleFirstInteraction();
        isMuted = !isMuted;
        applyVolume();
        savePrefs();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleFirstInteraction();
        currentVolume = Math.min(1, currentVolume + 0.1);
        applyVolume();
        savePrefs();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        handleFirstInteraction();
        currentVolume = Math.max(0, currentVolume - 0.1);
        applyVolume();
        savePrefs();
      }
    });

    // Save prefs on visibility change
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        savePrefs();
      }
    });
  }

  // Initialize everything
  function init() {
    // Load saved preferences
    loadPrefs();

    // Create placeholder for YouTube player
    const placeholder = document.createElement("div");
    placeholder.id = "yt-player-placeholder";
    placeholder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    document.body.appendChild(placeholder);

    // Bind UI events
    bindEvents();

    // Listen for YouTube API ready
    window.onYouTubeIframeAPIReady = function () {
      ytApiReady = true;
      initPlayer();
    };

    // First interaction listeners for autoplay
    document.addEventListener("click", handleFirstInteraction, { passive: true });
    document.addEventListener("keydown", handleFirstInteraction, { passive: true });
    document.addEventListener("touchstart", handleFirstInteraction, { passive: true });
  }

  // Start when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();