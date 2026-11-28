/* ============================================================
   MAGRIN CHEATS — Procedural Game Art Engine
   Generates high-end character visuals per game via Canvas 2D
   ============================================================ */
(function () {
  "use strict";

  /* ---------- CONFIG PER GAME ---------- */
  var GAME_SPECS = {
    "Apex Legends": {
      palette: ["#00d4aa", "#ff6b35", "#0a1a2a", "#fff"],
      silhouette: "apex",
      particles: "energy",
      bgPattern: "hexgrid",
      glow: "#00d4aa"
    },
    "Valorant": {
      palette: ["#ff4655", "#00ffff", "#0f0f1a", "#fff"],
      silhouette: "valorant",
      particles: "radianite",
      bgPattern: "circuit",
      glow: "#ff4655"
    },
    "Counter-Strike 2": {
      palette: ["#ffc72c", "#e8e8e8", "#0d0d15", "#fff"],
      silhouette: "cs2",
      particles: "dust",
      bgPattern: "crosshatch",
      glow: "#ffc72c"
    },
    "Universal": {
      palette: ["#a855f7", "#22d3ee", "#0c0518", "#fff"],
      silhouette: "universal",
      particles: "data",
      bgPattern: "noise",
      glow: "#a855f7"
    },
    "FiveM": {
      palette: ["#ec4899", "#8b5cf6", "#1a0a1e", "#fff"],
      silhouette: "fivem",
      particles: "neon",
      bgPattern: "citygrid",
      glow: "#ec4899"
    },
    "BattlEye": {
      palette: ["#22c55e", "#f59e0b", "#051a0a", "#fff"],
      silhouette: "shield",
      particles: "matrix",
      bgPattern: "terminal",
      glow: "#22c55e"
    }
  };

  var DEFAULT_SPEC = {
    palette: ["#8b5cf6", "#22d3ee", "#080a14", "#fff"],
    silhouette: "generic",
    particles: "float",
    bgPattern: "gradient",
    glow: "#8b5cf6"
  };

  /* ---------- UTIL ---------- */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0) / 0xffffffff;
  }
  function seededRandom(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  /* ---------- SILHOUETTE PATHS ---------- */
  var SILHOUETTES = {
    apex: function (ctx, w, h, t, pal) {
      // Wraith-like phased runner
      var cx = w * 0.5, cy = h * 0.65;
      var s = Math.min(w, h) * 0.38;
      ctx.save();
      ctx.translate(cx, cy);
      // motion blur trail
      for (var i = 5; i > 0; i--) {
        var a = 0.06 - i * 0.01;
        ctx.globalAlpha = a;
        drawApexFrame(ctx, s, t - i * 0.08, pal);
      }
      ctx.globalAlpha = 1;
      drawApexFrame(ctx, s, t, pal);
      ctx.restore();
    },
    valorant: function (ctx, w, h, t, pal) {
      // Jett/Reyna dual silhouette
      var cx = w * 0.5, cy = h * 0.6;
      var s = Math.min(w, h) * 0.35;
      ctx.save();
      ctx.translate(cx, cy);
      // wind trails
      for (var i = 6; i > 0; i--) {
        ctx.globalAlpha = 0.04 * i;
        ctx.scale(1 + i * 0.015, 1 + i * 0.01);
        drawValorantFrame(ctx, s, t - i * 0.1, pal);
      }
      ctx.globalAlpha = 1;
      drawValorantFrame(ctx, s, t, pal);
      ctx.restore();
    },
    cs2: function (ctx, w, h, t, pal) {
      // CT/T operator tactical stance
      var cx = w * 0.5, cy = h * 0.68;
      var s = Math.min(w, h) * 0.4;
      ctx.save();
      ctx.translate(cx, cy);
      drawCS2Frame(ctx, s, t, pal);
      ctx.restore();
    },
    universal: function (ctx, w, h, t, pal) {
      // Hooded hacker / data ghost
      var cx = w * 0.5, cy = h * 0.55;
      var s = Math.min(w, h) * 0.32;
      ctx.save();
      ctx.translate(cx, cy);
      drawUniversalFrame(ctx, s, t, pal);
      ctx.restore();
    },
    fivem: function (ctx, w, h, t, pal) {
      // RP character leaning on car
      var cx = w * 0.5, cy = h * 0.7;
      var s = Math.min(w, h) * 0.38;
      ctx.save();
      ctx.translate(cx, cy);
      drawFiveMFrame(ctx, s, t, pal);
      ctx.restore();
    },
    shield: function (ctx, w, h, t, pal) {
      // Shield entity with circuit veins
      var cx = w * 0.5, cy = h * 0.5;
      var s = Math.min(w, h) * 0.35;
      ctx.save();
      ctx.translate(cx, cy);
      drawShieldFrame(ctx, s, t, pal);
      ctx.restore();
    },
    generic: function (ctx, w, h, t, pal) {
      var cx = w * 0.5, cy = h * 0.6;
      var s = Math.min(w, h) * 0.3;
      ctx.save();
      ctx.translate(cx, cy);
      drawGenericFrame(ctx, s, t, pal);
      ctx.restore();
    }
  };

  /* ---------- FRAME DRAWERS ---------- */
  function drawApexFrame(ctx, s, t, pal) {
    // Phased body
    var phase = Math.sin(t * 2.5) * 0.15 + 0.85;
    var grad = ctx.createRadialGradient(0, -s * 0.2, 0, 0, -s * 0.2, s);
    grad.addColorStop(0, hexA(pal[0], 0.9 * phase));
    grad.addColorStop(0.5, hexA(pal[0], 0.4 * phase));
    grad.addColorStop(1, hexA(pal[2], 0));
    ctx.fillStyle = grad;

    ctx.beginPath();
    // Helmet
    ctx.ellipse(0, -s * 0.45, s * 0.28, s * 0.22, 0, 0, Math.PI * 2);
    // Torso
    ctx.bezierCurveTo(s * 0.28, -s * 0.2, s * 0.35, s * 0.3, s * 0.15, s * 0.55);
    ctx.bezierCurveTo(0, s * 0.7, 0, s * 0.7, -s * 0.15, s * 0.55);
    ctx.bezierCurveTo(-s * 0.35, s * 0.3, -s * 0.28, -s * 0.2, -s * 0.28, -s * 0.22);
    ctx.closePath();
    ctx.fill();

    // Energy veins
    ctx.strokeStyle = hexA(pal[1], 0.7 * phase);
    ctx.lineWidth = s * 0.02;
    ctx.globalCompositeOperation = "screen";
    for (var v = 0; v < 3; v++) {
      ctx.beginPath();
      var ox = (v - 1) * s * 0.15;
      ctx.moveTo(ox, -s * 0.3);
      for (var y = -s * 0.3; y < s * 0.5; y += s * 0.08) {
        ctx.lineTo(ox + Math.sin(t * 4 + y * 0.05) * s * 0.04, y);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function drawValorantFrame(ctx, s, t, pal) {
    var wind = Math.sin(t * 3) * 0.12;
    // Dual blades trail
    ctx.strokeStyle = hexA(pal[1], 0.5);
    ctx.lineWidth = s * 0.025;
    ctx.globalCompositeOperation = "screen";
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.2);
    ctx.bezierCurveTo(-s * 0.5 + wind * s, -s * 0.4, -s * 0.6 + wind * s, s * 0.1, -s * 0.4 + wind * s, s * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.35, -s * 0.2);
    ctx.bezierCurveTo(s * 0.5 - wind * s, -s * 0.4, s * 0.6 - wind * s, s * 0.1, s * 0.4 - wind * s, s * 0.4);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";

    // Body
    var grad = ctx.createLinearGradient(-s * 0.3, -s * 0.4, s * 0.3, s * 0.5);
    grad.addColorStop(0, hexA(pal[0], 0.95));
    grad.addColorStop(0.5, hexA(pal[0], 0.6));
    grad.addColorStop(1, hexA(pal[2], 0.2));
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.ellipse(0, -s * 0.42, s * 0.22, s * 0.18, 0, 0, Math.PI * 2);
    ctx.bezierCurveTo(s * 0.22, -s * 0.2, s * 0.3, s * 0.35, s * 0.1, s * 0.55);
    ctx.lineTo(-s * 0.1, s * 0.55);
    ctx.bezierCurveTo(-s * 0.3, s * 0.35, -s * 0.22, -s * 0.2, -s * 0.22, -s * 0.24);
    ctx.closePath();
    ctx.fill();
  }

  function drawCS2Frame(ctx, s, t, pal) {
    // Tactical vest + rifle silhouette
    var breath = Math.sin(t * 1.8) * 0.02;
    // Rifle
    ctx.strokeStyle = hexA(pal[0], 0.7);
    ctx.lineWidth = s * 0.035;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-s * 0.45, -s * 0.15 + breath * s);
    ctx.lineTo(s * 0.2, -s * 0.25 + breath * s);
    ctx.stroke();

    // Body armor
    var grad = ctx.createLinearGradient(0, -s * 0.4, 0, s * 0.5);
    grad.addColorStop(0, hexA(pal[3], 0.3));
    grad.addColorStop(0.3, hexA(pal[3], 0.15));
    grad.addColorStop(1, hexA(pal[1], 0.05));
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.roundRect(-s * 0.28, -s * 0.4, s * 0.56, s * 0.9, s * 0.08);
    ctx.fill();

    // Helmet visor glow
    ctx.fillStyle = hexA(pal[0], 0.6 + Math.sin(t * 4) * 0.2);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.4, s * 0.2, s * 0.12, 0, 0, Math.PI);
    ctx.fill();
  }

  function drawUniversalFrame(ctx, s, t, pal) {
    // Hooded figure with data streams
    var pulse = Math.sin(t * 2) * 0.1 + 0.9;

    // Data particles rising
    ctx.fillStyle = hexA(pal[1], 0.4);
    for (var p = 0; p < 12; p++) {
      var hx = hash("p" + p + t * 0.1);
      var hy = hash("py" + p + t * 0.1);
      var px = (hx - 0.5) * s * 0.8;
      var py = -hy * s * 1.2 - (t * 30) % (s * 1.2);
      var pr = s * 0.015 * (0.5 + hx * 0.5);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cloak
    var grad = ctx.createRadialGradient(0, -s * 0.1, 0, 0, -s * 0.1, s);
    grad.addColorStop(0, hexA(pal[0], 0.7 * pulse));
    grad.addColorStop(1, hexA(pal[2], 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.3);
    ctx.bezierCurveTo(-s * 0.45, 0, -s * 0.4, s * 0.6, -s * 0.15, s * 0.7);
    ctx.lineTo(s * 0.15, s * 0.7);
    ctx.bezierCurveTo(s * 0.4, s * 0.6, s * 0.45, 0, s * 0.3, -s * 0.3);
    ctx.closePath();
    ctx.fill();

    // Face void
    ctx.fillStyle = pal[2];
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.3, s * 0.12, s * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye glow
    ctx.fillStyle = hexA(pal[1], 0.9 * pulse);
    ctx.beginPath();
    ctx.arc(-s * 0.05, -s * 0.31, s * 0.025, 0, Math.PI * 2);
    ctx.arc(s * 0.05, -s * 0.31, s * 0.025, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFiveMFrame(ctx, s, t, pal) {
    // Character leaning, city lights reflection
    var sway = Math.sin(t * 1.2) * 0.03;

    // Neon ground reflection
    var grad = ctx.createLinearGradient(0, s * 0.3, 0, s * 0.7);
    grad.addColorStop(0, hexA(pal[0], 0.3));
    grad.addColorStop(1, hexA(pal[2], 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.5, s * 0.5, s * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = hexA(pal[3], 0.85);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.25 + sway * s, s * 0.18, s * 0.14, 0, 0, Math.PI * 2);
    ctx.bezierCurveTo(s * 0.18, -s * 0.1, s * 0.25, s * 0.4, s * 0.1, s * 0.6);
    ctx.lineTo(-s * 0.1, s * 0.6);
    ctx.bezierCurveTo(-s * 0.25, s * 0.4, -s * 0.18, -s * 0.1, -s * 0.18, -s * 0.14);
    ctx.closePath();
    ctx.fill();

    // Phone glow in hand
    ctx.fillStyle = hexA(pal[1], 0.9);
    ctx.beginPath();
    ctx.roundRect(s * 0.18, s * 0.05 + sway * s, s * 0.08, s * 0.14, s * 0.02);
    ctx.fill();
  }

  function drawShieldFrame(ctx, s, t, pal) {
    // Rotating shield with circuit veins
    var rot = t * 0.3;

    // Outer ring
    ctx.strokeStyle = hexA(pal[0], 0.5);
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.75, 0, Math.PI * 2);
    ctx.stroke();

    // Inner rotating segments
    for (var seg = 0; seg < 6; seg++) {
      var a = rot + seg * Math.PI / 3;
      ctx.save();
      ctx.rotate(a);
      var g = ctx.createLinearGradient(0, 0, s * 0.6, 0);
      g.addColorStop(0, hexA(pal[0], 0));
      g.addColorStop(0.5, hexA(pal[1], 0.6));
      g.addColorStop(1, hexA(pal[0], 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = s * 0.05;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s * 0.15, 0);
      ctx.lineTo(s * 0.6, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Core
    var pulse = Math.sin(t * 3) * 0.2 + 0.8;
    var cg = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.35);
    cg.addColorStop(0, hexA(pal[1], pulse));
    cg.addColorStop(1, hexA(pal[2], 0));
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Circuit lines
    ctx.strokeStyle = hexA(pal[1], 0.4);
    ctx.lineWidth = s * 0.01;
    for (var c = 0; c < 8; c++) {
      var ca = rot + c * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ca) * s * 0.35, Math.sin(ca) * s * 0.35);
      ctx.lineTo(Math.cos(ca) * s * 0.7, Math.sin(ca) * s * 0.7);
      ctx.stroke();
    }
  }

  function drawGenericFrame(ctx, s, t, pal) {
    var pulse = Math.sin(t * 2) * 0.1 + 0.9;
    var g = ctx.createRadialGradient(0, -s * 0.1, 0, 0, -s * 0.1, s);
    g.addColorStop(0, hexA(pal[0], 0.8 * pulse));
    g.addColorStop(1, hexA(pal[2], 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.2, s * 0.25, s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- BACKGROUND PATTERNS ---------- */
  var BG_PATTERNS = {
    hexgrid: function (ctx, w, h, t, pal) {
      var size = Math.min(w, h) * 0.12;
      ctx.strokeStyle = hexA(pal[0], 0.06);
      ctx.lineWidth = 0.5;
      for (var x = -size; x < w + size; x += size * 1.5) {
        for (var y = -size; y < h + size; y += size * 1.73) {
          var ox = (Math.floor(y / size) % 2) * size * 0.75;
          drawHex(ctx, x + ox, y, size * 0.55);
        }
      }
    },
    circuit: function (ctx, w, h, t, pal) {
      ctx.strokeStyle = hexA(pal[1], 0.05);
      ctx.lineWidth = 0.8;
      ctx.lineCap = "round";
      for (var i = 0; i < 12; i++) {
        var sx = hash("cx" + i) * w;
        var sy = hash("cy" + i) * h;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (var s = 0; s < 4; s++) {
          var nx = sx + (hash("cnx" + i + s) - 0.5) * w * 0.3;
          var ny = sy + (hash("cny" + i + s) - 0.5) * h * 0.3;
          ctx.lineTo(nx, ny);
          sx = nx; sy = ny;
        }
        ctx.stroke();
      }
    },
    crosshatch: function (ctx, w, h, t, pal) {
      ctx.strokeStyle = hexA(pal[0], 0.04);
      ctx.lineWidth = 0.4;
      var step = Math.min(w, h) * 0.06;
      for (var x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + h, h);
        ctx.stroke();
      }
      for (var y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y); ctx.lineTo(w, y + w);
        ctx.stroke();
      }
    },
    noise: function (ctx, w, h, t, pal) {
      var id = ctx.createImageData(w, h);
      var d = id.data;
      for (var i = 0; i < d.length; i += 4) {
        var n = (hash("n" + i + t * 0.01) - 0.5) * 20;
        var c = clamp(n + 10, 0, 20);
        d[i] = d[i + 1] = d[i + 2] = c;
        d[i + 3] = 25;
      }
      ctx.putImageData(id, 0, 0);
    },
    citygrid: function (ctx, w, h, t, pal) {
      var block = Math.min(w, h) * 0.15;
      ctx.strokeStyle = hexA(pal[0], 0.07);
      ctx.lineWidth = 1;
      for (var x = 0; x < w; x += block) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (var y = 0; y < h; y += block) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Windows
      ctx.fillStyle = hexA(pal[1], 0.15);
      for (var gx = block * 0.2; gx < w; gx += block) {
        for (var gy = block * 0.2; gy < h; gy += block) {
          if (hash("w" + gx + gy) > 0.3) {
            ctx.fillRect(gx, gy, block * 0.3, block * 0.3);
          }
        }
      }
    },
    terminal: function (ctx, w, h, t, pal) {
      ctx.font = "10px monospace";
      ctx.fillStyle = hexA(pal[0], 0.05);
      ctx.textBaseline = "top";
      var cols = Math.floor(w / 8);
      for (var c = 0; c < cols; c++) {
        for (var r = 0; r < h / 14; r++) {
          if (hash("t" + c + r + t * 0.05) > 0.92) {
            ctx.fillText(String.fromCharCode(0x30 + Math.floor(hash("tc" + c + r) * 64)), c * 8, r * 14);
          }
        }
      }
    },
    gradient: function (ctx, w, h, t, pal) {
      var g = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, Math.max(w, h) * 0.7);
      g.addColorStop(0, hexA(pal[0], 0.12));
      g.addColorStop(1, hexA(pal[2], 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  };

  function drawHex(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3 - Math.PI / 6;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.stroke();
  }

  /* ---------- PARTICLE SYSTEMS ---------- */
  var PARTICLE_TYPES = {
    energy: function (ctx, w, h, t, pal, pts) {
      // Orbiting energy shards
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.a += p.v;
        var x = w * 0.5 + Math.cos(p.a) * p.r;
        var y = h * 0.55 + Math.sin(p.a) * p.r * 0.6;
        var a = 0.6 + Math.sin(t * 5 + i) * 0.3;
        ctx.fillStyle = hexA(pal[1], a * p.o);
        ctx.beginPath();
        ctx.arc(x, y, p.s * (0.8 + Math.sin(t * 6 + i) * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }
    },
    radianite: function (ctx, w, h, t, pal, pts) {
      // Floating upward crystals
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.y -= p.v;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        var a = 0.4 + Math.sin(t * 3 + i * 0.5) * 0.3;
        ctx.fillStyle = hexA(pal[1], a);
        drawDiamond(ctx, p.x, p.y, p.s);
      }
    },
    dust: function (ctx, w, h, t, pal, pts) {
      // Subtle dust motes
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += Math.sin(t + i) * 0.15;
        p.y += Math.cos(t * 0.7 + i) * 0.1;
        var a = 0.15 + Math.sin(t * 2 + i) * 0.1;
        ctx.fillStyle = hexA(pal[0], a);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    data: function (ctx, w, h, t, pal, pts) {
      // Binary rain
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.y += p.v;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        ctx.fillStyle = hexA(pal[1], p.o * 0.6);
        ctx.font = "bold " + (p.s * 1.2) + "px monospace";
        ctx.fillText(p.ch, p.x, p.y);
      }
    },
    neon: function (ctx, w, h, t, pal, pts) {
      // Neon sign flicker particles
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.phase += p.v;
        var a = 0.3 + Math.sin(p.phase) * 0.4;
        ctx.fillStyle = hexA(pal[0], a);
        ctx.shadowColor = pal[0];
        ctx.shadowBlur = p.s * 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    matrix: function (ctx, w, h, t, pal, pts) {
      // Falling code columns
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.y += p.v;
        if (p.y > h + 30) { p.y = -30; p.x = (i / pts.length) * w; }
        ctx.fillStyle = hexA(pal[0], p.o);
        ctx.font = "11px monospace";
        ctx.fillText(p.ch, p.x, p.y);
      }
    },
    float: function (ctx, w, h, t, pal, pts) {
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += Math.sin(t * 0.5 + i) * 0.08;
        p.y += Math.cos(t * 0.3 + i) * 0.05;
        var a = 0.2 + Math.sin(t + i) * 0.15;
        ctx.fillStyle = hexA(pal[1], a);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  function drawDiamond(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s, y);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s, y);
    ctx.closePath();
    ctx.fill();
  }

  /* ---------- MAIN RENDERER CLASS ---------- */
  function ShowcaseRenderer(canvas, gameName, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    this.spec = GAME_SPECS[gameName] || DEFAULT_SPEC;
    this.pal = this.spec.palette;
    this.time = 0;
    this.running = false;
    this.raf = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = 0; this.h = 0;
    this.particles = [];
    this.parallax = { x: 0, y: 0, tx: 0, ty: 0 };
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

  ShowcaseRenderer.prototype.initParticles = function () {
    var count = Math.floor((this.w * this.h) / 18000) || 30;
    count = clamp(count, 15, 80);
    this.particles = [];
    var type = this.spec.particles;
    for (var i = 0; i < count; i++) {
      switch (type) {
        case "energy":
          this.particles.push({
            a: Math.random() * Math.PI * 2,
            v: (0.3 + Math.random() * 0.7) * (Math.random() > 0.5 ? 1 : -1),
            r: 30 + Math.random() * 80,
            s: 1.5 + Math.random() * 2.5,
            o: 0.4 + Math.random() * 0.5
          });
          break;
        case "radianite":
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            v: 0.3 + Math.random() * 0.8,
            s: 2 + Math.random() * 4
          });
          break;
        case "dust":
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            s: 0.5 + Math.random() * 1.5
          });
          break;
        case "data":
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            v: 10 + Math.random() * 30,
            s: 8 + Math.random() * 6,
            ch: Math.random() > 0.5 ? "0" : "1",
            o: 0.3 + Math.random() * 0.5
          });
          break;
        case "neon":
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            v: 0.02 + Math.random() * 0.05,
            phase: Math.random() * Math.PI * 2,
            s: 1 + Math.random() * 2.5
          });
          break;
        case "matrix":
          this.particles.push({
            x: (i / count) * this.w + (Math.random() - 0.5) * 20,
            y: Math.random() * this.h,
            v: 15 + Math.random() * 25,
            ch: String.fromCharCode(0x30 + Math.floor(Math.random() * 94)),
            o: 0.2 + Math.random() * 0.4
          });
          break;
        default:
          this.particles.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            s: 1 + Math.random() * 3
          });
      }
    }
  };

  ShowcaseRenderer.prototype.bindEvents = function () {
    var self = this;
    var canvas = this.canvas;

    function onMove(e) {
      if (!self.options.parallax) return;
      var rect = canvas.getBoundingClientRect();
      self.parallax.tx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5) * 30;
      self.parallax.ty = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5) * 20;
    }
    function onLeave() {
      self.parallax.tx = 0; self.parallax.ty = 0;
    }
    canvas.addEventListener("mousemove", onMove, { passive: true });
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("touchmove", function (e) {
      if (e.touches[0]) onMove(e.touches[0]);
    }, { passive: true });

    // Resize observer
    if (window.ResizeObserver) {
      new ResizeObserver(function () { self.resize(); }).observe(canvas);
    } else {
      window.addEventListener("resize", function () { self.resize(); });
    }
  };

  ShowcaseRenderer.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(1, Math.floor(rect.width * this.dpr));
    var h = Math.max(1, Math.floor(rect.height * this.dpr));
    if (w === this.w && h === this.h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = rect.width + "px";
    this.canvas.style.height = rect.height + "px";
    this.w = w; this.h = h;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.initParticles();
  };

  ShowcaseRenderer.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.tick();
  };

  ShowcaseRenderer.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  };

  ShowcaseRenderer.prototype.tick = function () {
    if (!this.running) return;
    var now = performance.now();
    var dt = Math.min(50, now - this.lastTime) / 1000;
    this.lastTime = now;
    this.time += dt;
    this.render();
    this.raf = requestAnimationFrame(this.tick.bind(this));
  };

  ShowcaseRenderer.prototype.render = function () {
    var ctx = this.ctx;
    var w = this.w / this.dpr, h = this.h / this.dpr;
    var t = this.time;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Smooth parallax
    this.parallax.x += (this.parallax.tx - this.parallax.x) * 0.05;
    this.parallax.y += (this.parallax.ty - this.parallax.y) * 0.05;

    ctx.save();
    ctx.translate(this.parallax.x, this.parallax.y);

    // 1. Background pattern
    var bgFn = BG_PATTERNS[this.spec.bgPattern] || BG_PATTERNS.gradient;
    bgFn(ctx, w, h, t, this.pal);

    // 2. Base gradient atmosphere
    var atm = ctx.createRadialGradient(w * 0.5, h * 0.2, 0, w * 0.5, h * 0.2, Math.max(w, h) * 0.8);
    atm.addColorStop(0, hexA(this.pal[0], 0.08));
    atm.addColorStop(1, hexA(this.pal[2], 0));
    ctx.fillStyle = atm;
    ctx.fillRect(0, 0, w, h);

    // 3. Particles
    if (this.options.particles) {
      var pf = PARTICLE_TYPES[this.spec.particles] || PARTICLE_TYPES.float;
      pf(ctx, w, h, t, this.pal, this.particles);
    }

    // 4. Silhouette (main character)
    ctx.save();
    ctx.translate(w * 0.5, h * 0.55);
    var sfn = SILHOUETTES[this.spec.silhouette] || SILHOUETTES.generic;
    sfn(ctx, w, h, t, this.pal);
    ctx.restore();

    // 5. Foreground particles (some systems draw on top)
    if (this.spec.particles === "radianite" || this.spec.particles === "neon") {
      var pf2 = PARTICLE_TYPES[this.spec.particles];
      pf2(ctx, w, h, t, this.pal, this.particles);
    }

    ctx.restore();

    // 6. Post-process effects (screen space)
    if (this.options.vignette) this.drawVignette(ctx, w, h);
    if (this.options.scanlines) this.drawScanlines(ctx, w, h, t);
    if (this.options.glitch && Math.random() < 0.002) this.drawGlitchFlash(ctx, w, h);
  };

  ShowcaseRenderer.prototype.drawVignette = function (ctx, w, h) {
    var vig = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.75);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(0.6, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  };

  ShowcaseRenderer.prototype.drawScanlines = function (ctx, w, h, t) {
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.35;
    var spacing = 3;
    var offset = (t * 40) % spacing;
    ctx.strokeStyle = "rgba(0,0,0,0.6)";
    ctx.lineWidth = 1;
    for (var y = -spacing + offset; y < h; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  ShowcaseRenderer.prototype.drawGlitchFlash = function (ctx, w, h) {
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.08;
    var y = Math.random() * h;
    var hh = 2 + Math.random() * 8;
    var g = ctx.createLinearGradient(0, y, w, y);
    g.addColorStop(0, this.pal[0]);
    g.addColorStop(0.5, this.pal[1]);
    g.addColorStop(1, this.pal[0]);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, hh);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* ---------- HELPERS ---------- */
  function hexA(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  /* ---------- EXPORT ---------- */
  window.ShowcaseRenderer = ShowcaseRenderer;
  window.GAME_SPECS = GAME_SPECS;

  /* ---------- AUTO-INIT for .showcase-canvas ---------- */
  function autoInit() {
    var canvases = document.querySelectorAll(".showcase-canvas[data-game]");
    canvases.forEach(function (canvas) {
      if (canvas._renderer) return;
      var game = canvas.getAttribute("data-game");
      var opts = {};
      try { opts = JSON.parse(canvas.getAttribute("data-options") || "{}"); } catch (e) {}
      var renderer = new ShowcaseRenderer(canvas, game, opts);
      canvas._renderer = renderer;
      renderer.resize();
      renderer.start();

      // Pause when not visible
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) renderer.start();
            else renderer.stop();
          });
        }, { rootMargin: "100px", threshold: 0.01 }).observe(canvas);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit);
  } else {
    autoInit();
  }

  // Re-init on dynamic content
  var _origAppend = Element.prototype.appendChild;
  Element.prototype.appendChild = function (node) {
    var res = _origAppend.call(this, node);
    if (node.nodeType === 1 && node.querySelectorAll) {
      setTimeout(autoInit, 0);
    }
    return res;
  };
})();