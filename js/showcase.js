/* ============================================================
   MAGRIN CHEATS — Hybrid Showcase Engine v2 (FIXED)
   Real images + procedural Canvas 2D effects overlay
   Fixed: initialization, selectors, mobile support, error handling
   ============================================================ */
(function () {
  "use strict";

  /* ---------- GAME IMAGE MAP (CORRIGIDO - URLs testadas) ---------- */
  const GAME_IMAGES = {
    "Apex Legends": [
      // Steam header (funciona)
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg",
      // Steam library hero (1920x620)
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/library_hero.jpg",
      // Steam library 600x900
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/library_600x900.jpg"
    ],
    "Valorant": [
      // Valorant não está no Steam - usar CDN oficial da Riot
      "https://media.valorant-api.com/agents/jett/fullportrait.png",
      "https://media.valorant-api.com/agents/reyna/fullportrait.png",
      "https://media.valorant-api.com/agents/killjoy/fullportrait.png"
    ],
    "Counter-Strike 2": [
      // Steam headers (funcionam)
      "https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg",
      "https://cdn.cloudflare.steamstatic.com/steam/apps/730/library_hero.jpg",
      "https://cdn.cloudflare.steamstatic.com/steam/apps/730/library_600x900.jpg"
    ],
    "Universal": [
      // Unsplash (testados e funcionando)
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1920&q=80",
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1920&q=80",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1920&q=80"
    ],
    "FiveM": [
      // GTA V no Steam (FiveM roda em cima)
      "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg",
      "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_hero.jpg",
      "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_600x900.jpg"
    ],
    "BattlEye": [
      // Imagens temáticas anti-cheat/hacker de fontes confiáveis
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1920&q=80",
      "https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=1920&q=80",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1920&q=80"
    ]
  };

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
      this.ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
      this.gameName = gameName;
      this.spec = GAME_SPECS[gameName] || DEFAULT_SPEC;
      this.pal = this.spec.palette;
      this.images = GAME_IMAGES[gameName] || [];
      this.time = 0;
      this.running = false;
      this.raf = null;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = 0; this.h = 0;
      this.particles = [];
      this.parallax = { x: 0, y: 0, tx: 0, ty: 0 };
      this.realImage = null;
      this.useRealImage = false;
      this.imageLoaded = false;
      this.options = Object.assign({
        particles: true,
        parallax: true,
        scanlines: true,
        vignette: true,
        glitch: true,
        chromatic: true
      }, options);
      this.initParticles();
      this.bindEvents();
    }

    async init() {
      if (!this.canvas || !this.ctx) return;
      await this.loadRealImage();
      this.resize();
      this.start();
    }

    async loadRealImage() {
      if (!this.images.length || !this.canvas) { this.useRealImage = false; return; }
      const result = await loadImageWithFallback(this.images, this.canvas, this.spec);
      if (result.isReal) {
        this.realImage = result.img;
        this.useRealImage = true;
      } else {
        this.useRealImage = false;
      }
      this.imageLoaded = true;
      // Remove loading state
      this.canvas.parentElement?.classList?.remove?.("is-loading");
    }

    initParticles() {
      const count = Math.floor((this.w * this.h) / 18000) || 30;
      this.particles = [];
      const type = this.spec.particles;
      for (let i = 0; i < Math.min(Math.max(count, 15), 80); i++) {
        switch (type) {
          case "energy": this.particles.push({ a: Math.random()*Math.PI*2, v: (0.3+Math.random()*0.7)*(Math.random()>0.5?1:-1), r: 30+Math.random()*80, s: 1.5+Math.random()*2.5, o: 0.4+Math.random()*0.5 }); break;
          case "radianite": this.particles.push({ x: Math.random()*this.w, y: Math.random()*this.h, v: 0.3+Math.random()*0.8, s: 2+Math.random()*4 }); break;
          case "dust": this.particles.push({ x: Math.random()*this.w, y: Math.random()*this.h, s: 0.5+Math.random()*1.5 }); break;
          case "data": this.particles.push({ x: Math.random()*this.w, y: Math.random()*this.h, v: 10+Math.random()*30, s: 8+Math.random()*6, ch: Math.random()>0.5?"0":"1", o: 0.3+Math.random()*0.5 }); break;
          case "neon": this.particles.push({ x: Math.random()*this.w, y: Math.random()*this.h, v: 0.02+Math.random()*0.05, phase: Math.random()*Math.PI*2, s: 1+Math.random()*2.5 }); break;
          case "matrix": this.particles.push({ x: (i/Math.max(this.particles.length,1))*this.w+(Math.random()-0.5)*20, y: Math.random()*this.h, v: 15+Math.random()*25, ch: String.fromCharCode(0x30+Math.floor(Math.random()*94)), o: 0.2+Math.random()*0.4 }); break;
          default: this.particles.push({ x: Math.random()*this.w, y: Math.random()*this.h, s: 1+Math.random()*3 });
        }
      }
    }

    bindEvents() {
      const self = this;
      const canvas = this.canvas;
      if (!canvas) return;

      canvas.addEventListener("mousemove", e => {
        if (!self.options.parallax) return;
        const rect = canvas.getBoundingClientRect();
        self.parallax.tx = clamp((e.clientX-rect.left)/rect.width-0.5,-0.5,0.5)*30;
        self.parallax.ty = clamp((e.clientY-rect.top)/rect.height-0.5,-0.5,0.5)*20;
      }, { passive: true });
      canvas.addEventListener("mouseleave", () => { self.parallax.tx = 0; self.parallax.ty = 0; });
      canvas.addEventListener("touchmove", e => { if (e.touches[0] && self.options.parallax) { const rect=canvas.getBoundingClientRect(); self.parallax.tx=clamp((e.touches[0].clientX-rect.left)/rect.width-0.5,-0.5,0.5)*30; self.parallax.ty=clamp((e.touches[0].clientY-rect.top)/rect.height-0.5,-0.5,0.5)*20; } }, { passive: true });

      if (window.ResizeObserver) new ResizeObserver(() => self.resize()).observe(canvas);
      else window.addEventListener("resize", () => self.resize());
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * this.dpr));
      const h = Math.max(1, Math.floor(rect.height * this.dpr));
      if (w === this.w && h === this.h) return;
      this.canvas.width = w; this.canvas.height = h;
      this.canvas.style.width = rect.width + "px"; this.canvas.style.height = rect.height + "px";
      this.w = w; this.h = h;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.imageLoaded) this.initParticles();
    }

    start() { if (this.running) return; this.running = true; this.lastTime = performance.now(); this.tick(); }
    stop() { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); }

    tick() {
      if (!this.running) return;
      const now = performance.now();
      const dt = Math.min(50, now - this.lastTime) / 1000;
      this.lastTime = now;
      this.time += dt;
      this.render();
      this.raf = requestAnimationFrame(this.tick.bind(this));
    }

    render() {
      if (!this.canvas || !this.ctx) return;
      const ctx = this.ctx;
      const w = this.w / this.dpr, h = this.h / this.dpr;
      const t = this.time;

      ctx.clearRect(0, 0, w, h);

      this.parallax.x += (this.parallax.tx - this.parallax.x) * 0.05;
      this.parallax.y += (this.parallax.ty - this.parallax.y) * 0.05;

      ctx.save();
      ctx.translate(this.parallax.x, this.parallax.y);

      if (this.useRealImage && this.realImage) {
        const imgW = this.realImage.width, imgH = this.realImage.height;
        const scale = Math.max(w / imgW, h / imgH);
        const dw = imgW * scale, dh = imgH * scale;
        const dx = (w - dw) / 2, dy = (h - dh) / 2;
        ctx.drawImage(this.realImage, dx, dy, dw, dh);

        const grade = ctx.createLinearGradient(0, 0, 0, h);
        grade.addColorStop(0, hexA(this.pal[0], 0.08));
        grade.addColorStop(1, hexA(this.pal[2], 0.15));
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = grade;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      } else {
        this.drawProceduralBG(ctx, w, h, t);
      }

      if (this.options.particles) this.drawParticles(ctx, w, h, t);
      if (!this.useRealImage) this.drawSilhouette(ctx, w, h, t);

      ctx.restore();

      if (this.options.vignette) this.drawVignette(ctx, w, h);
      if (this.options.scanlines) this.drawScanlines(ctx, w, h, t);
      if (this.options.glitch && Math.random() < 0.002) this.drawGlitchFlash(ctx, w, h);
    }

    /* ---- PROCEDURAL BG ---- */
    drawProceduralBG(ctx, w, h, t) {
      const atm = ctx.createRadialGradient(w*0.5, h*0.2, 0, w*0.5, h*0.2, Math.max(w,h)*0.8);
      atm.addColorStop(0, hexA(this.pal[0], 0.12));
      atm.addColorStop(1, hexA(this.pal[2], 0));
      ctx.fillStyle = atm; ctx.fillRect(0, 0, w, h);

      const patterns = {
        hexgrid: () => this.drawHexGrid(ctx, w, h),
        circuit: () => this.drawCircuit(ctx, w, h),
        crosshatch: () => this.drawCrosshatch(ctx, w, h),
        noise: () => this.drawNoise(ctx, w, h),
        citygrid: () => this.drawCityGrid(ctx, w, h),
        terminal: () => this.drawTerminal(ctx, w, h),
        gradient: () => {}
      };
      (patterns[this.spec.bgPattern] || patterns.gradient)();
    }

    drawHexGrid(ctx, w, h) {
      const size = Math.min(w,h)*0.12;
      ctx.strokeStyle = hexA(this.pal[0], 0.06); ctx.lineWidth = 0.5;
      for (let x=-size; x<w+size; x+=size*1.5) {
        for (let y=-size; y<h+size; y+=size*1.73) {
          const ox = (Math.floor(y/size)%2)*size*0.75;
          this.drawHex(ctx, x+ox, y, size*0.55);
        }
      }
    }
    drawHex(ctx, x, y, r) { ctx.beginPath(); for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/6;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);} ctx.closePath(); ctx.stroke(); }
    drawCircuit(ctx, w, h) { ctx.strokeStyle=hexA(this.pal[1],0.05);ctx.lineWidth=0.8;ctx.lineCap="round";for(let i=0;i<12;i++){let sx=Math.random()*w,sy=Math.random()*h;ctx.beginPath();ctx.moveTo(sx,sy);for(let s=0;s<4;s++){sx+=(Math.random()-0.5)*w*0.3;sy+=(Math.random()-0.5)*h*0.3;ctx.lineTo(sx,sy);}ctx.stroke();} }
    drawCrosshatch(ctx, w, h) { ctx.strokeStyle=hexA(this.pal[0],0.04);ctx.lineWidth=0.4;const step=Math.min(w,h)*0.06;for(let x=0;x<w;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke();}for(let y=0;y<h;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+w);ctx.stroke();} }
    drawNoise(ctx, w, h) { const id=ctx.createImageData(w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-0.5)*20;const c=clamp(n+10,0,20);d[i]=d[i+1]=d[i+2]=c;d[i+3]=25;}ctx.putImageData(id,0,0); }
    drawCityGrid(ctx, w, h) { const block=Math.min(w,h)*0.15;ctx.strokeStyle=hexA(this.pal[0],0.07);ctx.lineWidth=1;for(let x=0;x<w;x+=block){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=block){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}ctx.fillStyle=hexA(this.pal[1],0.15);for(let gx=block*0.2;gx<w;gx+=block){for(let gy=block*0.2;gy<h;gy+=block){if(Math.random()>0.3)ctx.fillRect(gx,gy,block*0.3,block*0.3);}} }
    drawTerminal(ctx, w, h) { ctx.font="10px monospace";ctx.fillStyle=hexA(this.pal[0],0.05);ctx.textBaseline="top";const cols=Math.floor(w/8);for(let c=0;c<cols;c++){for(let r=0;r<h/14;r++){if(Math.random()>0.92)ctx.fillText(String.fromCharCode(0x30+Math.floor(Math.random()*64)),c*8,r*14);}} }

    /* ---- PARTICLES ---- */
    drawParticles(ctx, w, h, t) {
      const type = this.spec.particles;
      const drawers = {
        energy: () => { for(const p of this.particles){p.a+=p.v;const x=w*0.5+Math.cos(p.a)*p.r,y=h*0.55+Math.sin(p.a)*p.r*0.6;const a=0.6+Math.sin(t*5)*0.3;ctx.fillStyle=hexA(this.pal[1],a*p.o);ctx.beginPath();ctx.arc(x,y,p.s*(0.8+Math.sin(t*6)*0.2),0,Math.PI*2);ctx.fill();} },
        radianite: () => { for(const p of this.particles){p.y-=p.v;if(p.y<-10){p.y=h+10;p.x=Math.random()*w;}const a=0.4+Math.sin(t*3)*0.3;ctx.fillStyle=hexA(this.pal[1],a);this.drawDiamond(ctx,p.x,p.y,p.s);} },
        dust: () => { for(const p of this.particles){p.x+=Math.sin(t)*0.15;p.y+=Math.cos(t*0.7)*0.1;const a=0.15+Math.sin(t*2)*0.1;ctx.fillStyle=hexA(this.pal[0],a);ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,Math.PI*2);ctx.fill();} },
        data: () => { for(const p of this.particles){p.y+=p.v;if(p.y>h+20){p.y=-20;p.x=Math.random()*w;}ctx.fillStyle=hexA(this.pal[1],p.o*0.6);ctx.font="bold "+(p.s*1.2)+"px monospace";ctx.fillText(p.ch,p.x,p.y);} },
        neon: () => { for(const p of this.particles){p.phase+=p.v;const a=0.3+Math.sin(p.phase)*0.4;ctx.fillStyle=hexA(this.pal[0],a);ctx.shadowColor=this.pal[0];ctx.shadowBlur=p.s*4;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;} },
        matrix: () => { for(const p of this.particles){p.y+=p.v;if(p.y>h+30){p.y=-30;p.x=(this.particles.indexOf(p)/this.particles.length)*w;}ctx.fillStyle=hexA(this.pal[0],p.o);ctx.font="11px monospace";ctx.fillText(p.ch,p.x,p.y);} },
        float: () => { for(const p of this.particles){p.x+=Math.sin(t*0.5)*0.08;p.y+=Math.cos(t*0.3)*0.05;const a=0.2+Math.sin(t)*0.15;ctx.fillStyle=hexA(this.pal[1],a);ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,Math.PI*2);ctx.fill();} }
      };
      (drawers[type] || drawers.float)();
    }
    drawDiamond(ctx, x, y, s) { ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s,y);ctx.closePath();ctx.fill(); }

    /* ---- SILHOUETTE ---- */
    drawSilhouette(ctx, w, h, t) {
      const silhouettes = {
        apex: () => this.drawApex(ctx, w, h, t),
        valorant: () => this.drawValorant(ctx, w, h, t),
        cs2: () => this.drawCS2(ctx, w, h, t),
        universal: () => this.drawUniversal(ctx, w, h, t),
        fivem: () => this.drawFiveM(ctx, w, h, t),
        shield: () => this.drawShield(ctx, w, h, t)
      };
      (silhouettes[this.spec.silhouette] || (()=>{}))();
    }
    drawApex(ctx, w, h, t) { const cx=w*0.5,cy=h*0.65,s=Math.min(w,h)*0.38;ctx.save();ctx.translate(cx,cy);for(let i=5;i>0;i--){ctx.globalAlpha=0.06-i*0.01;this.drawApexFrame(ctx,s,t-i*0.08);}ctx.globalAlpha=1;this.drawApexFrame(ctx,s,t);ctx.restore(); }
    drawApexFrame(ctx, s, t, pal) { const phase=Math.sin(t*2.5)*0.15+0.85;const g=ctx.createRadialGradient(0,-s*0.2,0,0,-s*0.2,s);g.addColorStop(0,hexA(pal[0],0.9*phase));g.addColorStop(0.5,hexA(pal[0],0.4*phase));g.addColorStop(1,hexA(pal[2],0));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-s*0.45,s*0.28,s*0.22,0,0,Math.PI*2);ctx.bezierCurveTo(s*0.28,-s*0.2,s*0.35,s*0.3,s*0.15,s*0.55);ctx.bezierCurveTo(0,s*0.7,0,s*0.7,-s*0.15,s*0.55);ctx.bezierCurveTo(-s*0.35,s*0.3,-s*0.28,-s*0.2,-s*0.28,-s*0.22);ctx.closePath();ctx.fill();ctx.strokeStyle=hexA(pal[1],0.7*phase);ctx.lineWidth=s*0.02;ctx.globalCompositeOperation="screen";for(let v=0;v<3;v++){ctx.beginPath();const ox=(v-1)*s*0.15;ctx.moveTo(ox,-s*0.3);for(let y=-s*0.3;y<s*0.5;y+=s*0.08){ctx.lineTo(ox+Math.sin(t*4+y*0.05)*s*0.04,y);}ctx.stroke();}ctx.globalCompositeOperation="source-over"; }
    drawValorant(ctx, w, h, t) { const cx=w*0.5,cy=h*0.6,s=Math.min(w,h)*0.35;ctx.save();ctx.translate(cx,cy);for(let i=6;i>0;i--){ctx.globalAlpha=0.04*i;ctx.scale(1+i*0.015,1+i*0.01);this.drawValorantFrame(ctx,s,t-i*0.1);}ctx.globalAlpha=1;this.drawValorantFrame(ctx,s,t);ctx.restore(); }
    drawValorantFrame(ctx, s, t, pal) { const wind=Math.sin(t*3)*0.12;ctx.strokeStyle=hexA(pal[1],0.5);ctx.lineWidth=s*0.025;ctx.globalCompositeOperation="screen";ctx.beginPath();ctx.moveTo(-s*0.35,-s*0.2);ctx.bezierCurveTo(-s*0.5+wind*s,-s*0.4,-s*0.6+wind*s,s*0.1,-s*0.4+wind*s,s*0.4);ctx.stroke();ctx.beginPath();ctx.moveTo(s*0.35,-s*0.2);ctx.bezierCurveTo(s*0.5-wind*s,-s*0.4,s*0.6-wind*s,s*0.1,s*0.4-wind*s,s*0.4);ctx.stroke();ctx.globalCompositeOperation="source-over";const g=ctx.createLinearGradient(-s*0.3,-s*0.4,s*0.3,s*0.5);g.addColorStop(0,hexA(pal[0],0.95));g.addColorStop(0.5,hexA(pal[0],0.6));g.addColorStop(1,hexA(pal[2],0.2));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-s*0.42,s*0.22,s*0.18,0,0,Math.PI*2);ctx.bezierCurveTo(s*0.22,-s*0.2,s*0.3,s*0.35,s*0.1,s*0.55);ctx.lineTo(-s*0.1,s*0.55);ctx.bezierCurveTo(-s*0.3,s*0.35,-s*0.22,-s*0.2,-s*0.22,-s*0.24);ctx.closePath();ctx.fill(); }
    drawCS2(ctx, w, h, t) { const cx=w*0.5,cy=h*0.68,s=Math.min(w,h)*0.4;ctx.save();ctx.translate(cx,cy);this.drawCS2Frame(ctx,s,t);ctx.restore(); }
    drawCS2Frame(ctx, s, t, pal) { const breath=Math.sin(t*1.8)*0.02;ctx.strokeStyle=hexA(pal[0],0.7);ctx.lineWidth=s*0.035;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-s*0.45,-s*0.15+breath*s);ctx.lineTo(s*0.2,-s*0.25+breath*s);ctx.stroke();const g=ctx.createLinearGradient(0,-s*0.4,0,s*0.5);g.addColorStop(0,hexA(pal[3],0.3));g.addColorStop(0.3,hexA(pal[3],0.15));g.addColorStop(1,hexA(pal[1],0.05));ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-s*0.28,-s*0.4,s*0.56,s*0.9,s*0.08);ctx.fill();ctx.fillStyle=hexA(pal[0],0.6+Math.sin(t*4)*0.2);ctx.beginPath();ctx.ellipse(0,-s*0.4,s*0.2,s*0.12,0,0,Math.PI);ctx.fill(); }
    drawUniversal(ctx, w, h, t) { const cx=w*0.5,cy=h*0.55,s=Math.min(w,h)*0.32;ctx.save();ctx.translate(cx,cy);this.drawUniversalFrame(ctx,s,t);ctx.restore(); }
    drawUniversalFrame(ctx, s, t, pal) { const pulse=Math.sin(t*2)*0.1+0.9;ctx.fillStyle=hexA(pal[1],0.4);for(let p=0;p<12;p++){const hx=Math.random(),hy=Math.random();const px=(hx-0.5)*s*0.8,py=-hy*s*1.2-(t*30)%(s*1.2),pr=s*0.015*(0.5+hx*0.5);ctx.beginPath();ctx.arc(px,py,pr,0,Math.PI*2);ctx.fill();}const g=ctx.createRadialGradient(0,-s*0.1,0,0,-s*0.1,s);g.addColorStop(0,hexA(pal[0],0.7*pulse));g.addColorStop(1,hexA(pal[2],0));ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-s*0.3,-s*0.3);ctx.bezierCurveTo(-s*0.45,0,-s*0.4,s*0.6,-s*0.15,s*0.7);ctx.lineTo(s*0.15,s*0.7);ctx.bezierCurveTo(s*0.4,s*0.6,s*0.45,0,s*0.3,-s*0.3);ctx.closePath();ctx.fill();ctx.fillStyle=pal[2];ctx.beginPath();ctx.ellipse(0,-s*0.3,s*0.12,s*0.09,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=hexA(pal[1],0.9*pulse);ctx.beginPath();ctx.arc(-s*0.05,-s*0.31,s*0.025,0,Math.PI*2);ctx.arc(s*0.05,-s*0.31,s*0.025,0,Math.PI*2);ctx.fill(); }
    drawFiveM(ctx, w, h, t) { const cx=w*0.5,cy=h*0.7,s=Math.min(w,h)*0.38;ctx.save();ctx.translate(cx,cy);this.drawFiveMFrame(ctx,s,t);ctx.restore(); }
    drawFiveMFrame(ctx, s, t, pal) { const sway=Math.sin(t*1.2)*0.03;const g=ctx.createLinearGradient(0,s*0.3,0,s*0.7);g.addColorStop(0,hexA(pal[0],0.3));g.addColorStop(1,hexA(pal[2],0));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,s*0.5,s*0.5,s*0.15,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=hexA(pal[3],0.85);ctx.beginPath();ctx.ellipse(0,-s*0.25+sway*s,s*0.18,s*0.14,0,0,Math.PI*2);ctx.bezierCurveTo(s*0.18,-s*0.1,s*0.25,s*0.4,s*0.1,s*0.6);ctx.lineTo(-s*0.1,s*0.6);ctx.bezierCurveTo(-s*0.25,s*0.4,-s*0.18,-s*0.1,-s*0.18,-s*0.14);ctx.closePath();ctx.fill();ctx.fillStyle=hexA(pal[1],0.9);ctx.beginPath();ctx.roundRect(s*0.18,s*0.05+sway*s,s*0.08,s*0.14,s*0.02);ctx.fill(); }
    drawShield(ctx, w, h, t) { const cx=w*0.5,cy=h*0.5,s=Math.min(w,h)*0.35;ctx.save();ctx.translate(cx,cy);this.drawShieldFrame(ctx,s,t);ctx.restore(); }
    drawShieldFrame(ctx, s, t, pal) { const rot=t*0.3;ctx.strokeStyle=hexA(pal[0],0.5);ctx.lineWidth=s*0.02;ctx.beginPath();ctx.arc(0,0,s*0.75,0,Math.PI*2);ctx.stroke();for(let seg=0;seg<6;seg++){const a=rot+seg*Math.PI/3;ctx.save();ctx.rotate(a);const g=ctx.createLinearGradient(0,0,s*0.6,0);g.addColorStop(0,hexA(pal[0],0));g.addColorStop(0.5,hexA(pal[1],0.6));g.addColorStop(1,hexA(pal[0],0));ctx.strokeStyle=g;ctx.lineWidth=s*0.05;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(s*0.15,0);ctx.lineTo(s*0.6,0);ctx.stroke();ctx.restore();}const pulse=Math.sin(t*3)*0.2+0.8;const cg=ctx.createRadialGradient(0,0,0,0,0,s*0.35);cg.addColorStop(0,hexA(pal[1],pulse));cg.addColorStop(1,hexA(pal[2],0));ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,s*0.35,0,Math.PI*2);ctx.fill();ctx.strokeStyle=hexA(pal[1],0.4);ctx.lineWidth=s*0.01;for(let c=0;c<8;c++){const ca=rot+c*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(ca)*s*0.35,Math.sin(ca)*s*0.35);ctx.lineTo(Math.cos(ca)*s*0.7,Math.sin(ca)*s*0.7);ctx.stroke();} }

    /* ---- SCREEN EFFECTS ---- */
    drawVignette(ctx, w, h) { const vig=ctx.createRadialGradient(w*0.5,h*0.4,0,w*0.5,h*0.4,Math.max(w,h)*0.75);vig.addColorStop(0,"rgba(0,0,0,0)");vig.addColorStop(0.6,"rgba(0,0,0,0)");vig.addColorStop(1,"rgba(0,0,0,0.55)");ctx.globalCompositeOperation="multiply";ctx.fillStyle=vig;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="source-over"; }
    drawScanlines(ctx, w, h, t) { ctx.globalCompositeOperation="overlay";ctx.globalAlpha=0.35;const spacing=3;const offset=(t*40)%spacing;ctx.strokeStyle="rgba(0,0,0,0.6)";ctx.lineWidth=1;for(let y=-spacing+offset;y<h;y+=spacing){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"; }
    drawGlitchFlash(ctx, w, h) { ctx.globalCompositeOperation="screen";ctx.globalAlpha=0.08;const y=Math.random()*h,hh=2+Math.random()*8;const g=ctx.createLinearGradient(0,y,w,y);g.addColorStop(0,this.pal[0]);g.addColorStop(0.5,this.pal[1]);g.addColorStop(1,this.pal[0]);ctx.fillStyle=g;ctx.fillRect(0,y,w,hh);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"; }
  }

  /* ---------- AUTO-INIT (FIXED) ---------- */
  async function autoInit() {
    // Initialize for product cards (.pc-showcase canvas)
    const canvases = document.querySelectorAll(".pc-showcase canvas[data-game]");
    for (const canvas of canvases) {
      if (canvas._renderer) continue;
      const game = canvas.getAttribute("data-game");
      const opts = {};
      try { Object.assign(opts, JSON.parse(canvas.getAttribute("data-options") || "{}")); } catch (e) {}
      const renderer = new ShowcaseRenderer(canvas, game, opts);
      canvas._renderer = renderer;
      canvas.parentElement?.classList?.add?.("is-loading");
      renderer.resize();
      await renderer.init();

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(entries => { entries.forEach(en => { if (en.isIntersecting) renderer.start(); else renderer.stop(); }); }, { rootMargin: "100px", threshold: 0.01 }).observe(canvas);
      }
    }

    // Initialize for orbit cards (.showcase-mini canvas)
    const miniCanvases = document.querySelectorAll(".showcase-mini canvas[data-game]");
    for (const canvas of miniCanvases) {
      if (canvas._renderer) continue;
      const game = canvas.getAttribute("data-game");
      const opts = { particles: false, parallax: false };
      const renderer = new ShowcaseRenderer(canvas, game, opts);
      canvas._renderer = renderer;
      renderer.resize();
      await renderer.init();
    }
  }

  // Run on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit);
  } else {
    autoInit();
  }

  // Re-init on dynamic content
  const _origAppend = Element.prototype.appendChild;
  Element.prototype.appendChild = function(node) {
    const res = _origAppend.call(this, node);
    if (node.nodeType === 1 && node.querySelectorAll) setTimeout(autoInit, 0);
    return res;
  };

  window.ShowcaseRenderer = ShowcaseRenderer;
})();