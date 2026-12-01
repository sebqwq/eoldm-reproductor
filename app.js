(() => {
  const config = window.PLAYER_CONFIG || { songs: [] };
  const songs = Array.isArray(config.songs) ? config.songs : [];
  const defaultCover = config.defaultCover || "./assets/default-cover.svg";

  const audio = document.getElementById("audio");
  const cover = document.getElementById("cover");
  const currentTitle = document.getElementById("current-title");
  const currentDescription = document.getElementById("current-description");
  const currentTime = document.getElementById("current-time");
  const currentDuration = document.getElementById("current-duration");
  const progress = document.getElementById("progress");
  const playBtn = document.getElementById("play-btn");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const loopBtn = document.getElementById("loop-btn");
  const lyricsBtn = document.getElementById("lyrics-btn");
  const lyricsPanel = document.getElementById("lyrics-panel");
  const lyricsContent = document.getElementById("lyrics-content");
  const lyricsCloseBtn = document.getElementById("lyrics-close-btn");
  const playlist = document.getElementById("playlist");
  const playlistCount = document.getElementById("playlist-count");
  const playIcon = document.getElementById("play-icon");
  const nowPlaying = document.querySelector(".now-playing");
  const playerCard = document.querySelector(".player-card");

  const THEMES = new Set(["default", "cosmic", "sepia", "dusk"]);
  const STORAGE_KEY = "eoldm-player-state-v1";
  const NAME_PREFIX = "eoldm-player-state-v1:";

  let currentIndex = 0;
  let isSeeking = false;
  let isLooping = false;
  let lyricsOpen = false;
  let songChangeTimer = 0;
  let previousIndex = -1;
  let pendingSeekTime = 0;
  let lastStateSave = 0;

  const arrowMap = {
    right: "M9 6l6 6-6 6",
    left: "M15 6l-6 6 6 6",
    up: "M6 15l6-6 6 6",
    down: "M6 9l6 6 6-6",
  };

  function isImageLike(value) {
    return /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(value || "") || /^(data:image\/|https?:\/\/)/i.test(value || "") || value.startsWith("./") || value.startsWith("/");
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function parseDuration(value) {
    if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, value);
    if (typeof value !== "string") return NaN;
    const parts = value.trim().split(":").map(Number);
    if (parts.some((n) => !Number.isFinite(n))) return NaN;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function parseState(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch {
      return null;
    }
  }

  function readSavedState() {
    try {
      if (window.name.startsWith(NAME_PREFIX)) {
        const fromName = parseState(window.name.slice(NAME_PREFIX.length));
        if (fromName) return fromName;
      }
    } catch {
      // window.name no disponible.
    }
    try {
      return parseState(localStorage.getItem(STORAGE_KEY));
    } catch {
      // localStorage puede no estar disponible (modo privado, file:// restringido).
      return null;
    }
  }

  function saveState() {
    const state = JSON.stringify({
      index: currentIndex,
      theme: document.body.dataset.theme || "default",
      time: pendingSeekTime > 0 ? pendingSeekTime : Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
    });
    // window.name sobrevive a recargas incluso abriendo el archivo con file://,
    // donde algunos navegadores descartan localStorage al recargar.
    try {
      window.name = NAME_PREFIX + state;
    } catch {
      // ignore
    }
    try {
      localStorage.setItem(STORAGE_KEY, state);
    } catch {
      // ignore
    }
    lastStateSave = Date.now();
  }

  function saveStateThrottled() {
    if (Date.now() - lastStateSave >= 1000) saveState();
  }

  const durationProbeCache = new Map();

  function probeDuration(song, index) {
    if (!song?.src) return Promise.resolve(NaN);
    if (Number.isFinite(song.fileDuration) && song.fileDuration > 0) return Promise.resolve(song.fileDuration);

    if (durationProbeCache.has(song.src)) {
      return durationProbeCache.get(song.src).then((d) => {
        if (Number.isFinite(d) && !Number.isFinite(song.fileDuration)) {
          song.fileDuration = d;
          if (index === currentIndex) {
            currentDuration.textContent = formatTime(d);
            updateProgress();
          }
          renderPlaylist();
        }
        return d;
      });
    }

    const promise = new Promise((resolve) => {
      const probe = new Audio();
      probe.preload = "metadata";

      const cleanup = (value) => {
        probe.removeEventListener("loadedmetadata", onMeta);
        probe.removeEventListener("error", onError);
        probe.src = "";
        probe.load();
        resolve(value);
      };

      const onMeta = () => {
        const d = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : NaN;
        cleanup(d);
      };
      const onError = () => cleanup(NaN);

      probe.addEventListener("loadedmetadata", onMeta);
      probe.addEventListener("error", onError);
      probe.src = song.src;
    }).then((d) => {
      if (Number.isFinite(d)) {
        song.fileDuration = d;
        if (index === currentIndex) {
          currentDuration.textContent = formatTime(d);
          updateProgress();
        }
        renderPlaylist();
      }
      return d;
    });

    durationProbeCache.set(song.src, promise);
    return promise;
  }

  async function probeAllDurations() {
    const queue = songs.map((song, index) => ({ song, index })).filter(({ song }) => song?.src);
    const workerCount = Math.min(4, queue.length);
    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (queue.length) {
          const item = queue.shift();
          if (item) await probeDuration(item.song, item.index);
        }
      })
    );
  }

  function getDuration(song, index) {
    if (index === currentIndex && Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    if (Number.isFinite(song?.fileDuration) && song.fileDuration > 0) {
      return song.fileDuration;
    }
    const parsed = parseDuration(song.duration);
    return Number.isFinite(parsed) ? parsed : NaN;
  }

  function normalizeLyrics(lyrics) {
    if (!lyrics) return [];
    if (Array.isArray(lyrics)) {
      return lyrics.map((col) => String(col ?? "")).filter((col) => col.trim() !== "");
    }
    if (typeof lyrics === "string") {
      const trimmed = lyrics.trim();
      return trimmed ? [trimmed] : [];
    }
    return [];
  }

  function hasLyrics(song) {
    if (song?.hasLyrics === false) return false;
    return normalizeLyrics(song?.lyrics).length > 0;
  }

  function renderLyrics(song) {
    const cols = normalizeLyrics(song?.lyrics);
    lyricsContent.innerHTML = "";
    cols.forEach((text) => {
      const col = document.createElement("div");
      col.className = "lyrics-column";
      col.textContent = text;
      lyricsContent.appendChild(col);
    });
  }

  function syncLyricsUI() {
    const song = songs[currentIndex];
    const available = hasLyrics(song);
    lyricsBtn.disabled = !available;
    lyricsBtn.setAttribute("aria-disabled", String(!available));
    lyricsBtn.classList.toggle("is-active", available && lyricsOpen);
    lyricsBtn.setAttribute("aria-pressed", String(available && lyricsOpen));

    if (!available) lyricsOpen = false;
    const showLyrics = available && lyricsOpen;
    lyricsPanel.hidden = !showLyrics;
    playerCard?.classList.toggle("lyrics-visible", showLyrics);
    if (available) renderLyrics(song);
  }

  function syncLoopUI() {
    audio.loop = isLooping;
    loopBtn.classList.toggle("is-active", isLooping);
    loopBtn.setAttribute("aria-pressed", String(isLooping));
    loopBtn.title = isLooping ? "Repetir: activado" : "Repetir";
  }

  function setPlayIcon(playing) {
    playIcon.innerHTML = playing
      ? '<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor"/>'
      : '<path d="M8 5v14l11-7z" fill="currentColor"/>';
    playBtn.setAttribute("aria-label", playing ? "Pausar" : "Reproducir");
  }

  function renderPlaylist() {
    playlistCount.textContent = `${songs.length} ${songs.length === 1 ? "canción" : "canciones"}`;

    if (!songs.length) {
      playlist.innerHTML = '<li class="empty-state">Agrega canciones en <strong>songs.js</strong>.</li>';
      return;
    }

    playlist.innerHTML = songs
      .map((song, index) => {
        const isActive = index === currentIndex;
        const isLeaving = index === previousIndex && previousIndex !== currentIndex;
        const classes = ["song-item", isActive ? "active" : "", isLeaving ? "leaving" : ""].filter(Boolean).join(" ");
        const title = escapeHtml(song.title || `Canción ${index + 1}`);
        const duration = formatTime(getDuration(song, index));
        const leftIcon = song.leftIcon || "♪";
        const iconContent = isImageLike(leftIcon)
          ? `<img class="icon-image" src="${escapeHtml(leftIcon)}" alt="" />`
          : `<span>${escapeHtml(leftIcon)}</span>`;
        const arrowHtml = isActive
          ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${arrowMap.left}"></path></svg>`
          : "";

        return `
          <li>
            <button class="${classes}" type="button" data-index="${index}" aria-label="Reproducir ${title}">
              <span class="song-icon" aria-hidden="true">${iconContent}</span>
              <span class="song-meta">
                <span class="song-title">${title}</span>
              </span>
              <span class="song-duration">${duration}</span>
              <span class="song-arrow" aria-hidden="true">${arrowHtml}</span>
            </button>
          </li>
        `;
      })
      .join("");

    if (previousIndex !== -1 && previousIndex !== currentIndex) {
      const prev = previousIndex;
      setTimeout(() => {
        if (previousIndex === prev) {
          previousIndex = -1;
          const leaving = playlist.querySelector(".song-item.leaving");
          leaving?.classList.remove("leaving");
        }
      }, 240);
    }
  }

  function applyTheme(song) {
    const theme = THEMES.has(song?.theme) ? song.theme : "default";
    if (document.body.dataset.theme !== theme) {
      document.body.dataset.theme = theme;
    }
  }

  function applySongData(song) {
    applyTheme(song);
    currentTitle.textContent = song.title || `Canción ${currentIndex + 1}`;
    currentDescription.textContent = song.description || song.artist || "Descripción";
    cover.src = song.cover || defaultCover;
    cover.onerror = () => {
      cover.onerror = null;
      cover.src = defaultCover;
    };

    audio.src = song.src || "";
    audio.load();
    progress.value = "0";
    progress.style.background = "linear-gradient(90deg, var(--track-fill) 0%, var(--track) 0%)";
    currentTime.textContent = "0:00";
    currentDuration.textContent = formatTime(getDuration(song, currentIndex));
    renderPlaylist();
    syncLyricsUI();
    probeDuration(song, currentIndex);
  }

  function loadSong(index, autoplay = false) {
    if (!songs.length) {
      document.body.dataset.theme = "default";
      currentTitle.textContent = "Sin canciones";
      currentDescription.textContent = "Edita songs.js para agregar tu música";
      cover.src = defaultCover;
      currentDuration.textContent = "0:00";
      renderPlaylist();
      return;
    }

    const nextIndex = (index + songs.length) % songs.length;
    const shouldAnimate = !!nowPlaying && nextIndex !== currentIndex;
    const commit = () => {
      previousIndex = currentIndex;
      currentIndex = nextIndex;
      applySongData(songs[currentIndex]);
      saveState();
      if (autoplay) {
        audio.play().catch(() => {
          setPlayIcon(false);
        });
      } else {
        setPlayIcon(false);
      }
      if (nowPlaying) {
        requestAnimationFrame(() => nowPlaying.classList.remove("is-changing"));
      }
    };

    clearTimeout(songChangeTimer);
    if (shouldAnimate) {
      nowPlaying.classList.add("is-changing");
      songChangeTimer = setTimeout(commit, 180);
    } else {
      nowPlaying?.classList.remove("is-changing");
      commit();
    }
  }

  function updateProgress() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : getDuration(songs[currentIndex], currentIndex);
    if (!isSeeking) {
      const pct = duration > 0 ? (audio.currentTime / duration) * 100 : 0;
      progress.value = String(Math.round((pct / 100) * 1000));
      progress.style.background = `linear-gradient(90deg, var(--track-fill) ${pct}%, var(--track) ${pct}%)`;
    }
    currentTime.textContent = formatTime(audio.currentTime);
    if (Number.isFinite(duration) && duration > 0) {
      currentDuration.textContent = formatTime(duration);
    }
  }

  playBtn.addEventListener("click", () => {
    if (!songs.length) return;
    if (audio.paused) {
      audio.play().catch(() => setPlayIcon(false));
    } else {
      audio.pause();
    }
  });

  prevBtn.addEventListener("click", () => loadSong(currentIndex - 1, true));
  nextBtn.addEventListener("click", () => loadSong(currentIndex + 1, true));

  loopBtn.addEventListener("click", () => {
    isLooping = !isLooping;
    syncLoopUI();
  });

  lyricsBtn.addEventListener("click", () => {
    if (lyricsBtn.disabled) return;
    lyricsOpen = !lyricsOpen;
    syncLyricsUI();
  });

  lyricsCloseBtn.addEventListener("click", () => {
    lyricsOpen = false;
    syncLyricsUI();
  });

  playlist.addEventListener("click", (event) => {
    const button = event.target.closest("[data-index]");
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index)) return;
    if (index === currentIndex && !audio.paused) {
      audio.pause();
      return;
    }
    loadSong(index, true);
  });

  progress.addEventListener("input", () => {
    isSeeking = true;
    const duration = Number.isFinite(audio.duration) ? audio.duration : getDuration(songs[currentIndex], currentIndex);
    if (duration > 0) {
      const pct = Number(progress.value) / 1000;
      progress.style.background = `linear-gradient(90deg, var(--track-fill) ${pct * 100}%, var(--track) ${pct * 100}%)`;
      currentTime.textContent = formatTime(pct * duration);
    }
  });

  progress.addEventListener("change", () => {
    const duration = Number.isFinite(audio.duration) ? audio.duration : getDuration(songs[currentIndex], currentIndex);
    if (duration > 0) {
      audio.currentTime = (Number(progress.value) / 1000) * duration;
    }
    isSeeking = false;
    updateProgress();
    saveState();
  });

  audio.addEventListener("play", () => setPlayIcon(true));
  audio.addEventListener("pause", () => {
    setPlayIcon(false);
    saveState();
  });
  audio.addEventListener("timeupdate", () => {
    updateProgress();
    saveStateThrottled();
  });
  audio.addEventListener("loadedmetadata", () => {
    const song = songs[currentIndex];
    if (song && Number.isFinite(audio.duration) && audio.duration > 0) {
      song.fileDuration = audio.duration;
      durationProbeCache.set(song.src, Promise.resolve(audio.duration));
    }
    if (pendingSeekTime > 0) {
      const maxTime = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : pendingSeekTime;
      audio.currentTime = Math.min(pendingSeekTime, maxTime);
      pendingSeekTime = 0;
      saveState();
    }
    currentDuration.textContent = formatTime(audio.duration);
    renderPlaylist();
    updateProgress();
  });
  audio.addEventListener("ended", () => {
    if (audio.loop) return;
    loadSong(currentIndex + 1, true);
  });
  audio.addEventListener("error", () => {
    setPlayIcon(false);
  });

  window.addEventListener("pagehide", saveState);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveState();
  });

  syncLoopUI();

  const savedState = readSavedState();
  const savedIndex = Number.isInteger(savedState?.index) ? savedState.index : 0;
  currentIndex = Math.min(Math.max(savedIndex, 0), Math.max(songs.length - 1, 0));
  const savedTheme = THEMES.has(savedState?.theme) ? savedState.theme : null;
  pendingSeekTime = Number.isFinite(savedState?.time) && savedState.time > 0 ? savedState.time : 0;

  loadSong(currentIndex, false);
  if (savedTheme) {
    document.body.dataset.theme = savedTheme;
    saveState();
  }
  void document.body.offsetWidth;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.body.classList.remove("theme-instant"));
  });
  probeAllDurations();
})();
