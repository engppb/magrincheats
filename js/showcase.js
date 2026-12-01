/* ============================================================
   MAGRIN CHEATS — Hybrid Showcase Engine v2 (FIXED)
   Real images + procedural Canvas 2D effects overlay
   Fixed: initialization, selectors, mobile support, error handling
   ============================================================ */
(function () {
  "use strict";

  /* ---------- IMAGE SOURCES (HTTP 200 verificado) ---------- */
  const STEAM = (id) => [
    "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/library_hero.jpg",
    "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/capsule_616x353.jpg",
    "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/header.jpg"
  ];
  const UNS = (id) => "https://images.unsplash.com/photo-" + id + "?w=1200&q=80&auto=format&fit=crop";

  const GAME_IMAGES = {
    "Apex Legends": STEAM(1172470),
    "Counter-Strike 2": STEAM(730),
    "FiveM": STEAM(271590),
    "Valorant": [
      "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png",
      "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/fullportrait.png",
      "https://media.valorant-api.com/agents/5f8d3a7f-467b-97f3-062c-13acf203c006/fullportrait.png"
    ],
    "Universal": [
      UNS("1550745165-9bc0b252726f"),
      UNS("1563986768609-322da13575f3"),
      UNS("1526374965328-7f61d4dc18c5")
    ]
  };

  /* ---------- PER-PRODUCT IMAGE OVERRIDES (match data.js IDs) ---------- */
  const PRODUCT_IMAGES = {
    "p1": STEAM(1172470),                                                 // Apex Predator — Apex Legends
    "p2": [                                                               // Valorant Nightfall — Valorant
      "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/fullportrait.png",
      "https://media.valorant-api.com/agents/5f8d3a7f-467b-97f3-062c-13acf203c006/fullportrait.png",
      "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png"
    ],
    "p3": [                                                               // HWID Ghost — Universal spoofer
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop"
    ],
    "p4": [                                                               // EAC Kernel Bypass — Universal bypass
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&q=80&auto=format&fit=crop"
    ],
    "p5": STEAM(730),                                                     // CS2 Phantom — Counter-Strike 2
    "p6": STEAM(271590),                                                  // FiveM Reborn — GTA V / FiveM
    "p7": [                                                               // Spoofer Pro Suite — Universal
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop"
    ],
    "p8": [                                                               // Método Manual Map — Universal
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80&auto=format&fit=crop"
    ],
    "p9": [                                                               // BattlEye Shadow — Universal bypass
      "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1607705703571-c5a8695f18f6?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop"
    ]
  };

  /* ---------- CATEGORY FALLBACK ---------- */
  const CATEGORY_IMAGES = {
    "cheat": [UNS("1550745165-9bc0b252726f"), UNS("1542751371-adc38448a05e")],
    "bypass": [UNS("1526374965328-7f61d4dc18c5"), UNS("1550751827-4bd374c3f58b")],
    "spoofer": [UNS("1518770660439-4636190af475"), UNS("1591488320449-011701bb6704")],
    "metodo": [UNS("1555949963-ff9fe0c870eb"), UNS("1510511459019-5dda7724fd87")]
  };

  const PLACEHOLDER = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#0a0d1a"/><stop offset=".5" stop-color="#131a2e"/><stop offset="1" stop-color="#070a12"/>' +
    '</linearGradient></defs><rect width="1200" height="750" fill="url(#g)"/>' +
    '<g stroke="#8b5cf6" stroke-opacity=".18" stroke-width="1">' +
    '<path d="M0 150h1200M0 300h1200M0 450h1200M0 600h1200M200 0v750M400 0v750M600 0v750M800 0v750M1000 0v750"/></g>' +
    '<circle cx="600" cy="375" r="120" fill="none" stroke="#8b5cf6" stroke-opacity=".35" stroke-width="2"/>' +
    '<circle cx="600" cy="375" r="170" fill="none" stroke="#22d3ee" stroke-opacity=".18" stroke-width="1"/>' +
    '<text x="600" y="390" font-family="monospace" font-size="46" fill="#8b5cf6" fill-opacity=".7" text-anchor="middle">MAGRIN</text>' +
    '<text x="600" y="430" font-family="monospace" font-size="18" fill="#22d3ee" fill-opacity=".55" text-anchor="middle">CHEATS</text>' +
    '</svg>'
  );

  /* Resolve the image chain for a product object (API shape) or bare game name. */
  function resolveImages(product) {
    if (!product) return [];
    if (typeof product === "string") return GAME_IMAGES[product] || [];
    const own = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    if (own.length) return own.concat(PRODUCT_IMAGES[product.id] || []);
    if (PRODUCT_IMAGES[product.id]) return PRODUCT_IMAGES[product.id];
    const cat = String(product.category || product.cat || "").toLowerCase();
    if (CATEGORY_IMAGES[cat]) return CATEGORY_IMAGES[cat];
    if (GAME_IMAGES[product.game]) return GAME_IMAGES[product.game];
    return [UNS("1550745165-9bc0b252726f")];
  }

  /* ---------- FALLBACK PROCEDURAL SPECS ---------- */
  const GAME_SPECS = {
    "Apex Legends": { palette: ["#00d4aa","#ff6b35","#0a1a2a","#fff"], particles: "energy", bgPattern: "hexgrid", glow: "#00d4aa" },
    "Valorant": { palette: ["#ff4655","#00ffff","#0f0f1a","#fff"], particles: "radianite", bgPattern: "circuit", glow: "#ff4655" },
    "Counter-Strike 2": { palette: ["#ffc72c","#e8e8e8","#0d0d15","#fff"], particles: "dust", bgPattern: "crosshatch", glow: "#ffc72c" },
    "Universal": { palette: ["#a855f7","#22d3ee","#0c0518","#fff"], particles: "data", bgPattern: "noise", glow: "#a85cf6" },
    "FiveM": { palette: ["#ec4899","#8b5cf6","#1a0a1e","#fff"], particles: "neon", bgPattern: "citygrid", glow: "#ec4899" },
    "BattlEye": { palette: ["#22c55e","#f59e0b","#051a0a","#fff"], particles: "matrix", bgPattern: "terminal", glow: "#22c55e" }
  };

  const DEFAULT_SPEC = { palette: ["#8b5cf6","#22d3ee","#080a14","#fff"], particles: "float", bgPattern: "gradient", glow: "#8b5cf6" };

  /* ---------- UTIL ---------- */
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function hexA(hex,a){const h=hex.replace("#","");const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return `rgba(${r},${g},${b},${a})`}

  /* ---------- IMAGE LOADER WITH FALLBACK ---------- */
  async function loadImageWithFallback(urls, canvas, spec) {
    for (const url of urls) {
      try {
        const img = await loadImage(url);
        if (img) return { img, isReal: true };
      } catch (e) {
        console.warn(`[Showcase] Failed to load ${url}:`, e.message);
      }
    }
    return { spec, isReal: false };
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load"));
      img.src = url;
      setTimeout(() => reject(new Error("Timeout")), 5000);
    });
  }

  /* ---------- MAIN RENDERER CLASS ---------- */
  class ShowcaseRenderer {
    constructor(canvas, gameName, options = {}) {
      if (!canvas || !canvas.getContext) {
        console.warn("[Showcase] Invalid canvas element");
        return;
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: true, desynchronized: true, willReadFrequently: false });
      this.gameName = gameName;
      this.spec = GAME_SPECS[gameName] || DEFAULT_SPEC;
      this.pal = this.spec.palette;
      this.images = (options && options.images) || GAME_IMAGES[gameName] || [];
      this.time = 0;
      this.lastTime = performance.now();
      this.lastFrame = 0;
      this.running = false;
      this.raf = null;
      this.destroyed = false;
      
      // Detect if inside orbit carousel
      this.isOrbit = canvas.closest('.orbit-card') !== null;
      
      // Base DPR - capped at 1 for performance on all platforms
      this.dpr = Math.min(window.devicePixelRatio || 1, 1);
      this.w = 0; this.h = 0;
      this.particles = [];
      this.parallax = { x: 0, y: 0, tx: 0, ty: 0 };
      this.realImage = null;
      this.useRealImage = false;
      this.imageLoaded = false;
      this.options = Object.assign({
        particles: true,
        parallax: false, // Disabled by default for performance
        scanlines: false, // Disabled by default
        vignette: false, // Disabled by default
        glitch: false, // Disabled by default
        chromatic: false, // Disabled by default
        image: true,
        procedural: true
      }, options);
      
      // Orbit-specific optimizations - SAME QUALITY for both carousel and catalog
      if (this.isOrbit) {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2); // Higher DPR for quality
        this.options.particles = true;
        this.options.parallax = true; // Enable parallax for orbit
        this.options.vignette = true; // Enable vignette
        this.options.scanlines = false;
        this.options.glitch = true; // Enable glitch for orbit
        this.options.chromatic = false;
        this.maxParticles = 25; // Same quality as catalog
      } else {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2); // Higher DPR for quality
        this.options.particles = true;
        this.options.parallax = true; // Enable parallax for catalog
        this.options.vignette = true; // Enable vignette
        this.options.scanlines = false;
        this.options.glitch = false;
        this.options.chromatic = false;
        this.maxParticles = 25;
      }
      
      this._gradCache = {};
      this.initParticles();
      this.bindEvents();
    }

    async init() {
      if (!this.canvas || !this.ctx || this.destroyed) return;
      await this.loadRealImage();
      this.resize();
      this.start();
    }

    async loadRealImage() {
      if (!this.images.length || !this.canvas || this.destroyed) { this.useRealImage = false; return; }
      const result = await loadImageWithFallback(this.images, this.canvas, this.spec);
      if (result.isReal) {
        this.realImage = result.img;
        this.useRealImage = true;
      } else {
        this.useRealImage = false;
      }
      this.imageLoaded = true;
      this.initParticles();
      // Remove loading state
      this.canvas.parentElement?.classList?.remove?.("is-loading");
    }

    initParticles() {
      if (this.destroyed) return;
      const count = Math.min(this.maxParticles, 15);
      this.particles = [];
      const type = this.spec.particles;
      for (let i = 0; i < count; i++) {
        switch (type) {
          case "energy": this.particles.push({ a: Math.random()*Math.PI*2, v: (0.3+Math.random()*0.4)*(Math.random()>0.5?1:-1), r: 30+Math.random()*60, s: 1.5+Math.random()*1.5, o: 0.3+Math.random()*0.3 }); break;
          case "radianite": this.particles.push({ x: Math.random()*(this.w||300), y: Math.random()*(this.h||200), v: 0.2+Math.random()*0.5, s: 1.5+Math.random()*2.5 }); break;
          case "dust": this.particles.push({ x: Math.random()*(this.w||300), y: Math.random()*(this.h||200), s: 0.5+Math.random()*1 }); break;
          case "data": this.particles.push({ x: Math.random()*(this.w||300), y: Math.random()*(this.h||200), v: 8+Math.random()*20, s: 6+Math.random()*4, ch: Math.random()>0.5?"0":"1", o: 0.2+Math.random()*0.3 }); break;
          case "neon": this.particles.push({ x: Math.random()*(this.w||300), y: Math.random()*(this.h||200), v: 0.01+Math.random()*0.03, phase: Math.random()*Math.PI*2, s: 1+Math.random()*1.5 }); break;
          case "matrix": this.particles.push({ x: (i/Math.max(this.particles.length,1))*(this.w||300)+(Math.random()-0.5)*10, y: Math.random()*(this.h||200), v: 10+Math.random()*15, ch: String.fromCharCode(0x30+Math.floor(Math.random()*94)), o: 0.15+Math.random()*0.25 }); break;
          default: this.particles.push({ x: Math.random()*(this.w||300), y: Math.random()*(this.h||200), s: 1+Math.random()*2 });
        }
      }
    }

    bindEvents() {
      const self = this;
      const canvas = this.canvas;
      if (!canvas) return;

      // Only bind parallax if enabled and not orbit
      if (this.options.parallax && !this.isOrbit) {
        var parallaxRaf = null;
        canvas.addEventListener("mousemove", e => {
          if (parallaxRaf) return;
          parallaxRaf = requestAnimationFrame(() => {
            parallaxRaf = null;
            const rect = canvas.getBoundingClientRect();
            self.parallax.tx = clamp((e.clientX-rect.left)/rect.width-0.5,-0.5,0.5)*15;
            self.parallax.ty = clamp((e.clientY-rect.top)/rect.height-0.5,-0.5,0.5)*10;
          });
        }, { passive: true });
        canvas.addEventListener("mouseleave", () => { self.parallax.tx = 0; self.parallax.ty = 0; });
        canvas.addEventListener("touchmove", e => { if (e.touches[0]) { const rect=canvas.getBoundingClientRect(); self.parallax.tx=clamp((e.touches[0].clientX-rect.left)/rect.width-0.5,-0.5,0.5)*15; self.parallax.ty=clamp((e.touches[0].clientY-rect.top)/rect.height-0.5,-0.5,0.5)*10; } }, { passive: true });
      }

      // ResizeObserver only for non-orbit
      if (!this.isOrbit && window.ResizeObserver) { 
        const ro = new ResizeObserver(() => { if (self.running && !self.destroyed) self.resize(); }); 
        ro.observe(canvas); 
        canvas._ro = ro; 
      }
      else if (!this.isOrbit) window.addEventListener("resize", () => self.resize());
    }

    resize() {
      if (!this.canvas || !this.ctx || this.destroyed) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * this.dpr));
      const h = Math.max(1, Math.floor(rect.height * this.dpr));
      if (w === this.w && h === this.h) return;
      this.canvas.width = w; this.canvas.height = h;
      this.canvas.style.width = rect.width + "px"; this.canvas.style.height = rect.height + "px";
      this.w = w; this.h = h;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.imageLoaded && !this.destroyed) this.initParticles();
      this._gradCache = {};
    }

    start() { if (this.running || this.destroyed) return; this.running = true; this.lastTime = performance.now(); this.tick(); }
    stop() { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; if (this.canvas && this.canvas._ro) { this.canvas._ro.disconnect(); this.canvas._ro = null; } }
    destroy() { this.destroyed = true; this.stop(); if (this.canvas) { this.canvas._renderer = null; this.canvas._ro = null; } }

    tick() {
      if (!this.running || this.destroyed) return;
      const now = performance.now();
      // Cap at ~60fps for smooth quality
      if (now - this.lastFrame < 16) {
        this.raf = requestAnimationFrame(() => this.tick());
        return;
      }
      this.lastFrame = now;
      const dt = Math.min(50, now - this.lastTime) / 1000;
      this.lastTime = now;
      this.time += dt;
      this.render();
      this.raf = requestAnimationFrame(() => this.tick());
    }

    render() {
      if (!this.canvas || !this.ctx || this.destroyed) return;
      const ctx = this.ctx;
      const w = this.w / this.dpr, h = this.h / this.dpr;
      const t = this.time;

      ctx.clearRect(0, 0, w, h);

      this.parallax.x += (this.parallax.tx - this.parallax.x) * 0.03;
      this.parallax.y += (this.parallax.ty - this.parallax.y) * 0.03;

      ctx.save();
      ctx.translate(this.parallax.x, this.parallax.y);

      if (this.options.image !== false && this.useRealImage && this.realImage) {
        const imgW = this.realImage.width, imgH = this.realImage.height;
        const scale = Math.max(w / imgW, h / imgH);
        const dw = imgW * scale, dh = imgH * scale;
        const dx = (w - dw) / 2, dy = (h - dh) / 2;
        ctx.drawImage(this.realImage, dx, dy, dw, dh);

        const grade = ctx.createLinearGradient(0, 0, 0, h);
        grade.addColorStop(0, hexA(this.pal[0], 0.05));
        grade.addColorStop(1, hexA(this.pal[2], 0.1));
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = grade;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      } else if (this.options.procedural !== false) {
        this.drawProceduralBG(ctx, w, h, t);
      }

      if (this.options.particles) this.drawParticles(ctx, w, h, t);
      if (!this.useRealImage) this.drawSilhouette(ctx, w, h, t);

      ctx.restore();

      if (this.options.vignette) this.drawVignette(ctx, w, h, this._gradCache.vignette || (this._gradCache.vignette = this.createVignetteGradient(ctx, w, h)));
      if (this.options.scanlines) this.drawScanlines(ctx, w, h, t);
      if (this.options.glitch && Math.random() < 0.001) this.drawGlitchFlash(ctx, w, h);
    }

    /* ---- PROCEDURAL BG ---- */
    drawProceduralBG(ctx, w, h, t) {
      // Enhanced procedural background with subtle animated elements
      const atm = this._gradCache.atm || (this._gradCache.atm = ctx.createRadialGradient(w*0.5, h*0.2, 0, w*0.5, h*0.2, Math.max(w,h)*0.8));
      if (!this._gradCache.atm) {
        atm.addColorStop(0, hexA(this.pal[0], 0.1));
        atm.addColorStop(0.5, hexA(this.pal[1], 0.03));
        atm.addColorStop(1, hexA(this.pal[2], 0));
      }
      ctx.fillStyle = atm; ctx.fillRect(0, 0, w, h);
      
      // Subtle animated grid pattern
      ctx.save();
      ctx.globalAlpha = 0.03 + Math.sin(t * 0.5) * 0.02;
      ctx.strokeStyle = this.pal[0];
      ctx.lineWidth = 0.5;
      const gridSize = Math.min(w, h) * 0.15;
      const offset = (t * 10) % gridSize;
      for (let x = -offset; x < w + offset; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = -offset; y < h + offset; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* ---- PARTICLES ---- */
    drawParticles(ctx, w, h, t) {
      if (!this.particles.length) return;
      const type = this.spec.particles;
      
      // Enhanced particle rendering with glow effects
      ctx.save();
      for (const p of this.particles) {
        let x = p.x, y = p.y, s = p.s, a = p.o || 0.3;
        
        if (type === "energy" && p.a !== undefined) {
          p.a += p.v;
          x = w * 0.5 + Math.cos(p.a) * p.r;
          y = h * 0.55 + Math.sin(p.a) * p.r * 0.5;
          a = (0.5 + Math.sin(t * 3) * 0.25) * p.o;
        } else if (type === "radianite") {
          p.y -= p.v;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          a = 0.4 + Math.sin(t * 2) * 0.25;
        } else if (type === "dust") {
          p.x += Math.sin(t) * 0.08;
          p.y += Math.cos(t * 0.5) * 0.05;
          a = 0.15 + Math.sin(t) * 0.1;
        } else if (type === "data") {
          p.y += p.v;
          if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
          a = p.o * 0.5;
        } else if (type === "neon") {
          p.phase += p.v;
          a = 0.3 + Math.sin(p.phase) * 0.4;
        } else if (type === "matrix") {
          p.y += p.v;
          if (p.y > h + 30) { p.y = -30; p.x = Math.random() * w; }
          a = p.o * 0.4;
        } else {
          // float
          p.x += Math.sin(t * 0.3) * 0.05;
          p.y += Math.cos(t * 0.2) * 0.03;
          a = 0.2 + Math.sin(t) * 0.15;
        }
        
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
        
        const colorIdx = type === "energy" || type === "radianite" || type === "neon" ? 1 : 0;
        const particleColor = this.pal[colorIdx];
        
        // Add glow for energy/radianite/neon particles
        if (type === "energy" || type === "radianite" || type === "neon") {
          ctx.shadowColor = particleColor;
          ctx.shadowBlur = s * 3;
        }
        
        ctx.fillStyle = hexA(particleColor, a);
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, s * 0.6), 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    /* ---- SILHOUETTE ---- */
    drawSilhouette(ctx, w, h, t) {
      // Enhanced silhouette with game-specific shapes
      const cx = w * 0.5, cy = h * 0.55;
      const s = Math.min(w, h) * 0.28;
      const pulse = Math.sin(t * 1.5) * 0.15 + 0.85;
      
      // Outer glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 1.5);
      g.addColorStop(0, hexA(this.pal[0], 0.08 * pulse));
      g.addColorStop(0.5, hexA(this.pal[1], 0.04 * pulse));
      g.addColorStop(1, hexA(this.pal[2], 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Inner core
      const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, s);
      g2.addColorStop(0, hexA(this.pal[0], 0.2 * pulse));
      g2.addColorStop(1, hexA(this.pal[2], 0));
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, s, 0, Math.PI * 2);
      ctx.fill();
      
      // Accent ring
      ctx.strokeStyle = hexA(this.pal[1], 0.3 * pulse);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* ---- SCREEN EFFECTS ---- */
    drawVignette(ctx, w, h, cached) { 
      const vig = cached || ctx.createRadialGradient(w*0.5, h*0.4, 0, w*0.5, h*0.4, Math.max(w,h)*0.75);
      if (!cached) { 
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(0.7, "rgba(0,0,0,0)");
        vig.addColorStop(1, "rgba(0,0,0,0.3)");
      }
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over"; 
    }
    createVignetteGradient(ctx, w, h) { 
      const g = ctx.createRadialGradient(w*0.5, h*0.4, 0, w*0.5, h*0.4, Math.max(w,h)*0.75);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.7, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0.3)");
      return g; 
    }
    drawScanlines(ctx, w, h, t) { 
      ctx.globalCompositeOperation = "overlay"; 
      ctx.globalAlpha = 0.35; 
      const spacing = 3; 
      const offset = (t * 40) % spacing; 
      ctx.strokeStyle = "rgba(0,0,0,0.6)"; 
      ctx.lineWidth = 1; 
      ctx.beginPath(); 
      for (let y = -spacing + offset; y < h; y += spacing) { 
        ctx.moveTo(0, y); 
        ctx.lineTo(w, y); 
      } 
      ctx.stroke(); 
      ctx.globalAlpha = 1; 
      ctx.globalCompositeOperation = "source-over"; 
    }
    drawGlitchFlash(ctx, w, h) { 
      ctx.globalCompositeOperation = "screen"; 
      ctx.globalAlpha = 0.08; 
      const y = Math.random() * h; 
      const hh = 2 + Math.random() * 8; 
      const g = ctx.createLinearGradient(0, y, w, y); 
      g.addColorStop(0, this.pal[0]); 
      g.addColorStop(0.5, this.pal[1]); 
      g.addColorStop(1, this.pal[0]); 
      ctx.fillStyle = g; 
      ctx.fillRect(0, y, w, hh); 
      ctx.globalAlpha = 1; 
      ctx.globalCompositeOperation = "source-over"; 
    }
  }

  /* ---------- MOUNT (idempotent, no prototype monkeypatch) ---------- */
  function wireImage(container) {
    const img = container.querySelector(".showcase-img");
    if (!img || img._wired) return;
    img._wired = true;

    let chain = [];
    try { chain = JSON.parse(container.getAttribute("data-images") || "[]"); } catch (e) { chain = []; }
    if (!Array.isArray(chain) || !chain.length) chain = resolveImages(container.getAttribute("data-game") || "");
    chain = chain.filter(Boolean);

    let i = 0;
    const fail = () => {
      i++;
      if (i < chain.length) { img.src = chain[i]; return; }
      img.onerror = null;
      img.src = PLACEHOLDER;
      img.classList.add("is-placeholder");
      container.classList.add("showcase-empty");
      const cv = container.querySelector("canvas.showcase-fx");
      if (cv) {
        cv.setAttribute("data-procedural", "1");
        if (cv._renderer) { cv._renderer.options.procedural = true; cv._renderer.initParticles(); }
      }
    };
    img.onerror = fail;
    img.onload = () => {
      img.classList.add("is-loaded");
      container.classList.add("showcase-ready");
    };
    if (chain.length) img.src = chain[0];
    else fail();
  }

  function mountCanvas(canvas, container) {
    if (!canvas || canvas._renderer) return;
    const game = canvas.getAttribute("data-game") || container.getAttribute("data-game") || "";
    const opts = {};
    try { Object.assign(opts, JSON.parse(canvas.getAttribute("data-options") || "{}")); } catch (e) {}
    // When a real <img> sits underneath, the canvas is a transparent FX overlay only.
    if (container.querySelector(".showcase-img")) opts.image = false;
    if (canvas.getAttribute("data-procedural") === "1" || container.classList.contains("showcase-empty")) opts.procedural = true;

    // Skip heavy observers in orbit carousel
    const isOrbit = container.closest('#orbit') !== null;

    const renderer = new ShowcaseRenderer(canvas, game, opts);
    canvas._renderer = renderer;
    canvas.style.willChange = "transform, opacity";
    renderer.resize();
    if (isOrbit) {
      renderer.init();
    } else {
      var idleCallback = window.requestIdleCallback || function(cb) { return setTimeout(cb, 1); };
      idleCallback(() => renderer.init());
    }

    if ("IntersectionObserver" in window && !isOrbit) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { en.isIntersecting ? renderer.start() : renderer.stop(); });
      }, { rootMargin: "120px", threshold: 0.01 });
      io.observe(canvas);
      canvas._io = io;
    }
  }

  function mountAll(root) {
    const scope = root || document;
    const containers = scope.querySelectorAll(".pc-showcase, .showcase-mini, .showcase-box");
    containers.forEach((container) => {
      wireImage(container);
      const canvas = container.querySelector("canvas.showcase-fx, canvas[data-game]");
      if (canvas) mountCanvas(canvas, container);
    });
    // legacy canvases with no wrapper
    scope.querySelectorAll("canvas.showcase-fx[data-game]").forEach((canvas) => {
      if (!canvas._renderer) mountCanvas(canvas, canvas.parentElement || document.body);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => mountAll());
  } else {
    mountAll();
  }

  // main.js calls this after re-rendering the catalog
  window.addEventListener("showcase:refresh", (e) => mountAll(e.detail && e.detail.root));

  // Removed document-level MutationObserver (fired on every DOM change).
  // mountAll() is called explicitly after renderCatalog() and on showcase:refresh.

  // Pause every showcase renderer when the tab is hidden; resume when visible.
  function pauseAllRenderers() {
    document.querySelectorAll("canvas.showcase-fx").forEach(function (c) {
      if (c._renderer) c._renderer.stop();
    });
  }
  function resumeAllRenderers() {
    document.querySelectorAll("canvas.showcase-fx").forEach(function (c) {
      if (c._renderer && !c._renderer.running) c._renderer.start();
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseAllRenderers(); else resumeAllRenderers();
  });

  window.ShowcaseRenderer = ShowcaseRenderer;
  window.Showcase = { mountAll, resolveImages, GAME_IMAGES, PRODUCT_IMAGES, PLACEHOLDER, pauseAllRenderers, resumeAllRenderers };
})();// Force rebuild 11/30/2026 23:00:07
