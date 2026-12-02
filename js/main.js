/* ============================================================
   MAGRIN CHEATS — front-end
   ============================================================ */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function ico(name, cls) {
    return '<svg class="' + (cls || "ico") + '"><use href="#i-' + name + '"/></svg>';
  }
  var money = function (n) { return Store.money(n); };

  /* ---------------- preloader ---------------- */
  function hidePreloader() {
    var p = $("#preloader");
    if (p) p.classList.add("is-done");
    document.body.classList.add("is-ready");
  }
  if (document.readyState === "complete") {
    setTimeout(hidePreloader, 300);
  } else {
    window.addEventListener("load", function () { setTimeout(hidePreloader, 300); });
  }
  // Fallback: never stay stuck on the loading screen.
  setTimeout(hidePreloader, 2000);

  /* ---------------- theme + textos ---------------- */
  function applyContent() {
    var d = Store.get();
    Store.applyTheme(d.site);

    if ($("#brandName")) $("#brandName").textContent = d.site.name;
    if ($("#footerBrand")) $("#footerBrand").textContent = d.site.name;
    if ($("#heroTagline")) $("#heroTagline").textContent = d.site.tagline;
    if ($("#heroAnnounce")) $("#heroAnnounce").textContent = d.site.announce;
    if ($("#discordLink")) $("#discordLink").href = d.site.discord || "#";
    document.title = d.site.name + " — Cheats, Bypass, Spoofer e Métodos";
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------------- marquee ---------------- */
  function buildMarquee(el, text, times) {
    if (!el) return;
    var block = "";
    for (var i = 0; i < times; i++) block += "<span>" + esc(text) + "</span>";
    el.innerHTML = block + block;
  }

  /* ---------------- stats ---------------- */
  function renderStats() {
    var d = Store.get();
    var hero = $("#heroStats");
    var strip = $("#statStrip");

    if (hero) {
      hero.innerHTML = d.stats.slice(0, 3).map(function (s) {
        return '<div class="hero-stat"><b>' + esc(s.value) + "</b><span>" + esc(s.label) + "</span></div>";
      }).join("");
    }
    if (strip) {
      strip.innerHTML = d.stats.map(function (s) {
        return '<div class="stat-cell"><b>' + esc(s.value) + "</b><span>" + esc(s.label) + "</span></div>";
      }).join("");
    }
  }

  /* ---------------- orbit ---------------- */
  function initOrbit() {
    var orbit = $("#orbit");
    if (!orbit) return;
    if (orbit._stop) orbit._stop();

    var ac = new AbortController();
    var sig = { signal: ac.signal };
    var io2 = null;

    var d = Store.get();
    var featured = d.products.filter(function (p) { return p.featured; }).slice(0, 6);
    if (featured.length < 3) featured = d.products.slice(0, 6);

    orbit.innerHTML = featured.map(function (p) {
      var imgs = [];
      if (window.Showcase && window.Showcase.resolveImages) {
        imgs = window.Showcase.resolveImages({
          id: p.id,
          game: p.game,
          category: p.cat,
          images: p.images || []
        }) || [];
      } else if (p.images && p.images.length) {
        imgs = p.images;
      }
      return (
        '<article class="orbit-card">' +
          '<div class="orbit-card-top">' +
            '<span class="tag cat">' + esc(p.cat) + "</span>" +
            (p.badge ? '<span class="tag hot">' + esc(p.badge) + "</span>" : "") +
          "</div>" +
          '<div class="orbit-card-showcase pc-showcase" data-game="' + esc(p.game) + '" data-images="' + esc(JSON.stringify(imgs)) + '">' +
            '<img class="showcase-img" alt="' + esc(p.name + " — " + p.game) + '" loading="lazy" decoding="async">' +
            '<canvas class="showcase-fx" data-game="' + esc(p.game) + '" aria-hidden="true"></canvas>' +
          "</div>" +
          '<div class="orbit-card-bottom">' +
            "<h4>" + esc(p.name) + "</h4>" +
            "<p>" + esc(p.game) + "</p>" +
            '<div class="orbit-card-price"><b>' + money(p.price) + "</b>" +
              (p.old ? "<s>" + money(p.old) + "</s>" : "") +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    var cards = $$(".orbit-card", orbit);
    var n = cards.length;
    if (!n) return;
    var radius = 340;

    cards.forEach(function (card, i) {
      card.style.transform = "rotateY(" + (360 / n) * i + "deg) translateZ(" + radius + "px)";
      card.style.willChange = "transform";
    });

    var rot = 0, target = 0, dragging = false, hovering = false, lastX = 0, raf = null;
    var lastVisibilityCheck = 0;

    var lastRot = rot;
    function frame() {
      if (!dragging && !hovering) target += 0.055;
      rot += (target - rot) * 0.09;
      if (Math.abs(rot - lastRot) > 0.01) {
        orbit.style.transform = "translateZ(-40px) rotateY(" + rot + "deg)";
        lastRot = rot;
      }

      var now = performance.now();
      if (now - lastVisibilityCheck > 200) {
        lastVisibilityCheck = now;
        updateOrbitCardVisibility();
      }

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    // Pause the carousel when the tab is hidden or the orbit leaves the viewport.
    function pauseOrbit() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function resumeOrbit() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pauseOrbit(); else resumeOrbit();
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) resumeOrbit(); else pauseOrbit(); });
      }, { threshold: 0.1 });
      io.observe(orbit);
    }

    // Pause/resume showcase renderers based on card facing direction
    // Pre-compute card base rotations once
    var cardBaseRots = $$(".orbit-card", orbit).map(function (card, i) {
      return (360 / n) * i;
    });
    function updateOrbitCardVisibility() {
      var cards = $$(".orbit-card", orbit);
      cards.forEach(function (card, i) {
        var canvas = card.querySelector("canvas.showcase-fx");
        var renderer = canvas?._renderer;
        if (!renderer) return;

        var cardRotY = cardBaseRots[i];
        var combined = (rot + cardRotY) % 360;
        if (combined < 0) combined += 360;
        var isFrontFacing = combined < 70 || combined > 290;

        if (isFrontFacing) {
          renderer.start();
        } else {
          renderer.stop();
        }
      });
    }

    orbit.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; orbit.classList.add("is-dragging");
      orbit.setPointerCapture && orbit.setPointerCapture(e.pointerId);
    }, sig);
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      target += (e.clientX - lastX) * 0.28;
      lastX = e.clientX;
    }, sig);
    window.addEventListener("pointerup", function () {
      dragging = false; orbit.classList.remove("is-dragging");
    }, sig);
    orbit.addEventListener("pointerenter", function () { hovering = true; }, sig);
    orbit.addEventListener("pointerleave", function () { hovering = false; }, sig);

    var prev = $("#orbitPrev"), next = $("#orbitNext");
    if (prev) prev.addEventListener("click", function () { target -= 360 / n; }, sig);
    if (next) next.addEventListener("click", function () { target += 360 / n; }, sig);

    // Initialize showcase images + FX canvas (same as catalog)
    if (window.Showcase && window.Showcase.mountAll) {
      window.Showcase.mountAll(orbit);
    }

    // Single IntersectionObserver already handles pause/resume above.

    orbit._stop = function () {
      ac.abort();
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      if (io2) io2.disconnect();
    };
  }

  /* ---------------- catálogo ---------------- */
  var currentCat = "all";

  function statusClass(status) {
    var s = String(status || "").toUpperCase();
    if (s === "UNDETECTED") return "ok";
    if (s === "BETA") return "warn";
    if (s === "UPDATED") return "beta";
    return "cat";
  }

  /* ---------------- showcase (imagem + FX canvas) ---------------- */
  function showcaseBlock(p) {
    var imgs = [];
    if (window.Showcase && window.Showcase.resolveImages) {
      imgs = window.Showcase.resolveImages({
        id: p.id,
        game: p.game,
        category: p.cat,
        images: p.images || []
      }) || [];
    } else if (p.images && p.images.length) {
      imgs = p.images;
    }
    return (
      '<div class="pc-showcase" data-game="' + esc(p.game) + '" data-images="' + esc(JSON.stringify(imgs)) + '">' +
        '<img class="showcase-img" alt="' + esc(p.name + " — " + p.game) + '" loading="lazy" decoding="async">' +
        '<canvas class="showcase-fx" data-game="' + esc(p.game) + '" aria-hidden="true"></canvas>' +
        '<div class="showcase-label">' +
          '<span>' + esc(p.game) + "</span>" +
          '<span class="showcase-tag">' + esc(p.cat) + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function renderCatalog() {
    var grid = $("#productGrid");
    var empty = $("#emptyState");
    if (!grid) return;
    var d = Store.get();
    var list = d.products.filter(function (p) {
      return currentCat === "all" || p.cat === currentCat;
    });

    if (!list.length) {
      grid.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    grid.innerHTML = list.map(function (p) {
      var feats = (p.features || []).slice(0, 4).map(function (f) {
        return "<li>" + ico("check") + "<span>" + esc(f) + "</span></li>";
      }).join("");
      return (
        '<article class="product-card" data-id="' + esc(p.id) + '">' +
          showcaseBlock(p) +
          '<div class="pc-head">' +
            '<div class="pc-icon">' + ico(p.icon || "bolt") + "</div>" +
            '<div class="pc-badges">' +
              '<span class="tag cat">' + esc(p.cat) + "</span>" +
              (p.badge ? '<span class="tag hot">' + esc(p.badge) + "</span>" : "") +
              '<span class="tag ' + statusClass(p.status) + '">' + esc(p.status) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="pc-body">' +
            '<h3 class="pc-title">' + esc(p.name) + "</h3>" +
            '<div class="pc-game">' + esc(p.game) + "</div>" +
            '<div class="pc-rating">' + ico("star") + "<b>" + Number(p.rating || 0).toFixed(1) + "</b><span>&middot; build verificada</span></div>" +
            '<ul class="pc-features">' + feats + "</ul>" +
          "</div>" +
          '<div class="pc-foot">' +
            '<div class="pc-price">' + (p.old ? "<s>" + money(p.old) + "</s>" : "") + "<b>" + money(p.price) + "</b></div>" +
            '<button class="pc-add" data-add="' + esc(p.id) + '" aria-label="Adicionar ' + esc(p.name) + ' ao carrinho">' + ico("plus") + "</button>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    if (window.dispatchEvent && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("showcase:refresh", { detail: { root: grid } }));
    }

    $$(".product-card", grid).forEach(function (card) {
      var cardRaf = null;
      card.addEventListener("pointermove", function (e) {
        if (cardRaf) return;
        cardRaf = requestAnimationFrame(function () {
          cardRaf = null;
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width;
          var y = (e.clientY - r.top) / r.height;
          card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
          card.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 5).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 6).toFixed(2) + "deg) translateY(-4px)";
        });
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });

    observeReveals();
  }

  /* ---------------- planos ---------------- */
  function renderPlans() {
    var grid = $("#planGrid");
    if (!grid) return;
    var d = Store.get();
    grid.innerHTML = d.plans.map(function (p) {
      var on = (p.features || []).map(function (f) {
        return "<li>" + ico("check") + "<span>" + esc(f) + "</span></li>";
      }).join("");
      var off = (p.off || []).map(function (f) {
        return '<li class="off">' + ico("x") + "<span>" + esc(f) + "</span></li>";
      }).join("");
      return (
        '<article class="plan' + (p.highlight ? " is-featured" : "") + '">' +
          (p.highlight ? '<span class="plan-badge">Mais escolhido</span>' : "") +
          '<span class="plan-name">' + esc(p.name) + "</span>" +
          '<div class="plan-price"><b>' + money(p.price) + "</b><span>" + esc(p.period) + "</span></div>" +
          '<p class="plan-desc">' + esc(p.desc) + "</p>" +
          '<ul class="plan-features">' + on + off + "</ul>" +
          '<button class="btn ' + (p.highlight ? "btn-primary" : "btn-ghost") + ' btn-block" data-plan="' + esc(p.id) + '"><svg class="ico"><use href="#i-whatsapp"/></svg> Comprar pelo WhatsApp</button>' +
        "</article>"
      );
    }).join("");

    $$("[data-plan]", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var plan = Store.get().plans.find(function (p) { return p.id === btn.getAttribute("data-plan"); });
        if (!plan) return;
        var d2 = Store.get();
        var msg = "Olá! Quero contratar o plano " + plan.name + " (" + money(plan.price) + " " + plan.period + ") na " + d2.site.name + ".\n\nPor favor, envie as instruções para concluir o pagamento.";
        var whatsappUrl = "https://wa.me/5581981448976?text=" + encodeURIComponent(msg);
        window.open(whatsappUrl, "_blank", "noopener");
        toast("WhatsApp aberto. Aguarde instruções do vendedor.", 5000);
      });
    });
  }

  /* ---------------- métodos ---------------- */
  function renderMethods() {
    var grid = $("#methodGrid");
    if (!grid) return;
    var d = Store.get();
    grid.innerHTML = d.methods.map(function (m) {
      return (
        '<article class="method">' +
          '<div class="method-top">' +
            '<span class="method-lv">' + esc(m.level) + "</span>" +
            '<span class="method-lock">' + ico(m.locked ? "lock" : "eye") + (m.locked ? "Clientes" : "Livre") + "</span>" +
          "</div>" +
          "<h4>" + esc(m.title) + "</h4>" +
          "<p>" + esc(m.desc) + "</p>" +
          '<div class="method-meta">' +
            "<span>" + ico("bolt") + esc(m.time) + "</span>" +
            "<span>" + ico("box") + esc(m.level) + "</span>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ---------------- reviews ---------------- */
  function renderReviews() {
    var rail = $("#reviewRail");
    if (!rail) return;
    var d = Store.get();
    rail.innerHTML = d.reviews.map(function (r) {
      var stars = "";
      for (var i = 0; i < 5; i++) stars += ico("star");
      var initial = (r.name || "?").trim().charAt(0).toUpperCase();
      return (
        '<article class="review">' +
          '<div class="review-stars">' + stars + "</div>" +
          '<p class="review-text">&ldquo;' + esc(r.text) + '&rdquo;</p>' +
          '<div class="review-who">' +
            '<span class="review-av">' + esc(initial) + "</span>" +
            "<div><b>" + esc(r.name) + "</b><span>" + esc(r.game) + "</span></div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ---------------- faq ---------------- */
  function renderFaq() {
    var list = $("#faqList");
    if (!list) return;
    var d = Store.get();
    list.innerHTML = d.faq.map(function (f) {
      return (
        '<div class="faq-item">' +
          '<button class="faq-q" aria-expanded="false"><span>' + esc(f.q) + "</span><i>+</i></button>" +
          '<div class="faq-a"><p>' + esc(f.a) + "</p></div>" +
        "</div>"
      );
    }).join("");

    $$(".faq-q", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.parentElement;
        var ans = item.querySelector(".faq-a");
        var isOpen = item.classList.contains("is-open");

        $$(".faq-item", list).forEach(function (other) {
          if (other !== item) {
            other.classList.remove("is-open");
            other.querySelector(".faq-a").style.maxHeight = "";
            other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
          }
        });

        if (isOpen) {
          item.classList.remove("is-open");
          ans.style.maxHeight = "";
          btn.setAttribute("aria-expanded", "false");
        } else {
          item.classList.add("is-open");
          ans.style.maxHeight = ans.scrollHeight + "px";
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ---------------- carrinho ---------------- */
  function renderCart() {
    var box = $("#cartItems");
    var count = $("#cartCount");
    var total = $("#cartTotal");
    if (!box) return;
    var cart = Store.getCart();

    if (count) {
      count.textContent = cart.length;
      count.classList.remove("bump");
      void count.offsetWidth;
      count.classList.add("bump");
    }
    if (total) total.textContent = money(Store.cartTotal());

    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty">Carrinho vazio.<br>Adicione um produto para continuar.</div>';
      return;
    }

    box.innerHTML = cart.map(function (i) {
      return (
        '<div class="cart-item">' +
          '<span class="cart-item-art">' + ico(i.icon || "bolt") + "</span>" +
          '<div class="cart-item-info"><b>' + esc(i.name) + "</b><span>" + esc(i.cat) + " &middot; " + esc(i.game) + "</span></div>" +
          '<span class="cart-item-price">' + money(i.price) + "</span>" +
          '<button class="cart-item-rm" data-rm="' + esc(i.id) + '" aria-label="Remover">' + ico("x") + "</button>" +
        "</div>"
      );
    }).join("");

    $$("[data-rm]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        Store.removeFromCart(btn.getAttribute("data-rm"));
        renderCart();
      });
    });
  }

  function openCart() {
    var drawer = $("#cartDrawer"), ov = $("#drawerOverlay");
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    ov.hidden = false;
    requestAnimationFrame(function () { ov.classList.add("is-on"); });
    document.body.classList.add("is-locked");
  }
  function closeCart() {
    var drawer = $("#cartDrawer"), ov = $("#drawerOverlay");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    ov.classList.remove("is-on");
    document.body.classList.remove("is-locked");
    setTimeout(function () { ov.hidden = true; }, 350);
  }

  /* ---------------- toast ---------------- */
  function toast(msg) {
    var wrap = $("#toastWrap");
    if (!wrap) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = ico("check") + "<span>" + esc(msg) + "</span>";
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-out");
      setTimeout(function () { el.remove(); }, 320);
    }, 3200);
  }

  function copyAndOpen(url, text) {
    try {
      if (navigator.clipboard && text) navigator.clipboard.writeText(text);
    } catch (e) {}
    if (url) setTimeout(function () { window.open(url, "_blank", "noopener"); }, 250);
  }

  /* ---------------- reveal ---------------- */
  var io = null;
  function observeReveals() {
    var items = $$(".reveal:not(.is-in)");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- cursor ---------------- */
  function initCursor() {
    if (!window.matchMedia("(pointer:fine)").matches) return;
    var c = $("#cursor"), dot = $("#cursorDot");
    if (!c || !dot) return;
    document.body.classList.add("has-cursor");
    c.style.willChange = "transform";
    dot.style.willChange = "transform";
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2, tx = cx, ty = cy;

    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
    }, { passive: true });
    var cursorRaf = null;
    function cursorLoop() {
      if (document.hidden) { cursorRaf = null; return; }
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      c.style.transform = "translate(" + cx + "px," + cy + "px)";
      cursorRaf = requestAnimationFrame(cursorLoop);
    }
    cursorRaf = requestAnimationFrame(cursorLoop);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (cursorRaf) { cancelAnimationFrame(cursorRaf); cursorRaf = null; } }
      else if (!cursorRaf) cursorRaf = requestAnimationFrame(cursorLoop);
    });

    document.addEventListener("pointerover", function (e) {
      if (e.target.closest("a,button,.product-card,.orbit-card,.plan,.method,.review")) {
        document.body.classList.add("cursor-hot");
      } else {
        document.body.classList.remove("cursor-hot");
      }
    });
  }

  /* ---------------- nav ---------------- */
  function initNav() {
    var nav = $("#nav");
    var burger = $("#burger");
    var links = $("#navLinks");

    var scrollRaf = null;
    function onScroll() {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(function () {
        if (window.scrollY > 20) nav.classList.add("is-scrolled");
        else nav.classList.remove("is-scrolled");
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (burger && links) {
      burger.addEventListener("click", function () {
        links.classList.toggle("is-open");
        var open = links.classList.contains("is-open");
        burger.innerHTML = '<svg class="ico"><use href="#i-' + (open ? "x" : "menu") + '"/></svg>';
      });
      $$("a", links).forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("is-open");
          burger.innerHTML = '<svg class="ico"><use href="#i-menu"/></svg>';
        });
      });
    }
  }

  /* ---------------- hidratação do catálogo (Supabase via /api/catalog) ---------------- */
  var catalogState = { started: false, done: false };

  function num(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : (Number(fallback) || 0);
  }

  function mapApiProduct(api, prev) {
    var local = prev || {};
    return {
      id: api.id || local.id,
      name: api.name || local.name || "Produto",
      game: api.game || local.game || "",
      cat: api.category || api.cat || local.cat || "",
      price: num(api.price, local.price),
      old: num(api.old_price != null ? api.old_price : local.old, 0),
      badge: api.badge != null ? api.badge : (local.badge || ""),
      status: api.status || local.status || "UNDETECTED",
      rating: num(api.rating, local.rating),
      icon: api.icon || local.icon || "bolt",
      featured: api.featured != null ? !!api.featured : !!local.featured,
      features: Array.isArray(api.features) && api.features.length ? api.features : (local.features || []),
      images: Array.isArray(api.images) ? api.images.filter(Boolean) : (local.images || []),
      showcase_config: api.showcase_config || local.showcase_config || {}
    };
  }

  function mapApiPlan(api, prev) {
    var local = prev || {};
    return {
      id: api.id || local.id,
      name: api.name || local.name || "",
      price: num(api.price, local.price),
      period: api.period || local.period || "",
      highlight: api.highlight != null ? !!api.highlight : !!local.highlight,
      desc: api.description || local.desc || "",
      features: Array.isArray(api.features) && api.features.length ? api.features : (local.features || []),
      off: Array.isArray(api.not_included) && api.not_included.length ? api.not_included : (local.off || [])
    };
  }

  function mapApiMethod(api, prev) {
    var local = prev || {};
    return {
      id: api.id || local.id,
      title: api.title || local.title || "",
      level: api.level || local.level || "",
      time: api.duration || local.time || "",
      locked: api.locked != null ? !!api.locked : !!local.locked,
      desc: api.description || local.desc || ""
    };
  }

  function mapApiReview(api, prev) {
    var local = prev || {};
    return {
      id: api.id || local.id,
      name: api.customer_name || local.name || "Cliente",
      game: api.game || local.game || "",
      stars: num(api.stars, local.stars || 5) || 5,
      text: api.text || local.text || ""
    };
  }

  function mapApiFaq(api, prev) {
    var local = prev || {};
    return {
      id: api.id || local.id,
      q: api.question || local.q || "",
      a: api.answer || local.a || ""
    };
  }

  function mergeSite(local, api) {
    var out = Object.assign({}, local || {});
    if (!api) return out;
    if (api.name) out.name = api.name;
    if (api.short_name) out.short = api.short_name;
    if (api.tagline) out.tagline = api.tagline;
    if (api.announce_text) out.announce = api.announce_text;
    if (api.discord_url) out.discord = api.discord_url;
    if (api.email) out.email = api.email;
    if (api.currency) out.currency = api.currency;
    if (api.accent_color) out.accent = api.accent_color;
    if (api.accent2_color) out.accent2 = api.accent2_color;
    return out;
  }

  function formatCount(n) {
    var v = Number(n) || 0;
    if (v >= 1000) return (v / 1000).toFixed(1).replace(".", ",") + "k";
    return String(v);
  }

  function mapApiStats(api, local) {
    var base = (local || []).slice();
    if (!api) return base;
    while (base.length < 4) base.push({ value: "", label: "" });
    if (Number(api.customers) > 0) base[0] = { value: formatCount(api.customers), label: base[0].label || "Clientes ativos" };
    if (api.uptime) base[1] = { value: api.uptime, label: base[1].label || "Uptime das builds" };
    if (Number(api.rating) > 0) base[2] = { value: Number(api.rating).toFixed(1) + "/5", label: base[2].label || "Nota média" };
    if (api.support_time) base[3] = { value: api.support_time, label: base[3].label || "Tempo de suporte" };
    return base;
  }

  function indexById(list) {
    var out = {};
    (list || []).forEach(function (x) { if (x && x.id) out[x.id] = x; });
    return out;
  }

  function indexByName(list) {
    var out = {};
    (list || []).forEach(function (x) {
      if (x && x.name) out[String(x.name).toLowerCase()] = x;
    });
    return out;
  }

  function reconcileCart(products) {
    var cart = Store.getCart();
    if (!cart.length) return;
    var byId = indexById(products);
    var byName = indexByName(products);
    var changed = false;
    var next = [];

    cart.forEach(function (item) {
      var p = byId[item.id] || byName[String(item.name || "").toLowerCase()];
      if (!p) { changed = true; return; }
      var price = Number(p.price) || 0;
      if (item.id !== p.id || Number(item.price) !== price) changed = true;
      next.push({
        id: p.id,
        name: p.name,
        game: p.game,
        cat: p.cat,
        price: price,
        icon: p.icon || "bolt",
        qty: Number(item.qty) || 1
      });
    });

    if (changed) {
      Store.setCart(next);
      toast("Carrinho sincronizado com o catálogo.");
    }
  }

  function applyCatalog(data) {
    var d = Store.get();

    var prevProductsById = indexById(d.products);
    var prevProductsByName = indexByName(d.products);
    d.products = data.products.map(function (p) {
      return mapApiProduct(p, prevProductsById[p.id] || prevProductsByName[String(p.name || "").toLowerCase()]);
    });

    if (Array.isArray(data.plans) && data.plans.length) {
      var prevPlans = indexById(d.plans);
      d.plans = data.plans.map(function (p) { return mapApiPlan(p, prevPlans[p.id]); });
    }
    if (Array.isArray(data.methods) && data.methods.length) {
      var prevMethods = indexById(d.methods);
      d.methods = data.methods.map(function (m) { return mapApiMethod(m, prevMethods[m.id]); });
    }
    if (Array.isArray(data.reviews) && data.reviews.length) {
      var prevReviews = indexById(d.reviews);
      d.reviews = data.reviews.map(function (r) { return mapApiReview(r, prevReviews[r.id]); });
    }
    if (Array.isArray(data.faq) && data.faq.length) {
      var prevFaq = indexById(d.faq);
      d.faq = data.faq.map(function (f) { return mapApiFaq(f, prevFaq[f.id]); });
    }

    d.site = mergeSite(d.site, data.site);
    d.stats = mapApiStats(data.stats, d.stats);

    Store.save(d);
    reconcileCart(d.products);

    applyContent();
    buildMarquee($("#announceTrack"), d.site.announce, 4);
    renderStats();
    if (orbit._stop) orbit._stop();
    initOrbit();
    renderCatalog();
    renderPlans();
    renderMethods();
    renderReviews();
    renderFaq();
    renderCart();
    observeReveals();

    document.documentElement.setAttribute("data-catalog", "supabase");
  }

  function hydrateCatalog() {
    if (catalogState.started || catalogState.done) return;
    catalogState.started = true;

    fetch("/api/catalog", {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store"
    })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.products) || !data.products.length) {
          throw new Error("catálogo vazio");
        }
        applyCatalog(data);
        catalogState.done = true;
        catalogState.started = false;
        console.info("[catalog] hidratado:", data.products.length, "produtos");
      })
      .catch(function (err) {
        catalogState.started = false;
        console.warn("[catalog] mantendo dados locais:", err.message);
      });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    applyContent();
    buildMarquee($("#announceTrack"), Store.get().site.announce, 4);
    buildMarquee($("#tickerTrack"), "BUILDS VERIFICADAS · ENTREGA IMEDIATA · SUPORTE 24/7 · UPDATE EM 24H · SEM RENOVAÇÃO AUTOMÁTICA", 4);

    renderStats();
    // initOrbit() será chamado após hydrateCatalog() completar (em applyCatalog)
    // para garantir que produtos do Supabase estejam disponíveis com imagens reais
    renderCatalog();
    renderPlans();
    renderMethods();
    renderReviews();
    renderFaq();
    renderCart();
    observeReveals();
    initCursor();
    initNav();

    var cartBtn = $("#cartBtn");
    if (cartBtn) cartBtn.addEventListener("click", openCart);
    var closeBtn = $("#closeCart");
    if (closeBtn) closeBtn.addEventListener("click", closeCart);
    var ov = $("#drawerOverlay");
    if (ov) ov.addEventListener("click", closeCart);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeCart();
    });

    var grid = $("#productGrid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-add]");
        if (!btn) return;
        var id = btn.getAttribute("data-add");
        var p = Store.get().products.find(function (x) { return x.id === id; });
        if (!p) return;
        Store.addToCart(p);
        renderCart();
        toast(p.name + " adicionado ao carrinho.");
      });
    }

    var filters = $("#filters");
    if (filters) {
      filters.addEventListener("click", function (e) {
        var chip = e.target.closest(".chip");
        if (!chip) return;
        $$(".chip", filters).forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        currentCat = chip.getAttribute("data-cat");
        renderCatalog();
      });
    }

    // Detect test mode from URL
    var isTestMode = new URLSearchParams(window.location.search).has('test');

    var checkout = $("#checkoutBtn");
    if (checkout) {
      checkout.addEventListener("click", function () {
        var cart = Store.getCart();
        var d = Store.get();
        if (!cart.length) { toast("Carrinho vazio."); return; }

        if (isTestMode) {
          // Test mode: create test order in database (existing behavior)
          checkout.disabled = true;
          checkout.textContent = "Enviando teste...";

          fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: cart,
              customer: { 
                discord_tag: "Teste Local",
                email: ""
              },
              payment_method: "test",
              is_test: true
            })
          })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) {
              if (!r.ok) throw new Error(data.error || ("HTTP " + r.status));
              if (!data.order_id) throw new Error("Resposta inválida do servidor");
              return data;
            });
          })
          .then(function (data) {
            checkout.disabled = false;
            checkout.textContent = "Finalizar Teste";

            Store.clearCart();
            renderCart();

            toast("Pedido de teste enviado. Verifique o Discord.", 5000);
            console.log("Test order:", data);
          })
          .catch(function (err) {
            checkout.disabled = false;
            checkout.textContent = "Finalizar Teste";
            console.error("Order error:", err);
            toast("Erro ao processar pedido: " + (err.message || "tente novamente."));
          });
        } else {
          // Normal mode: open WhatsApp with pre-filled message
          openWhatsAppOrder(cart, d);
        }
      });
    }

    // Update checkout button text for test mode
    if (isTestMode && checkout) {
      checkout.textContent = "Finalizar Teste";
      checkout.classList.add("btn-ghost");
      checkout.classList.remove("btn-primary");
    }

    function openWhatsAppOrder(cart, siteData) {
      var total = cart.reduce(function (sum, item) {
        return sum + (Number(item.price) || 0) * (Number(item.qty) || 1);
      }, 0);

      var itemsText = cart.map(function (item) {
        var qty = item.qty > 1 ? " x" + item.qty : "";
        return "• " + item.name + " (" + item.game + ")" + qty + " — " + siteData.site.currency + " " + (Number(item.price) || 0).toFixed(2).replace(".", ",");
      }).join("\n");

      var message = "Olá! Quero finalizar a compra dos seguintes itens na " + siteData.site.name + ":\n\n" +
        itemsText + "\n\n" +
        "Total: " + siteData.site.currency + " " + total.toFixed(2).replace(".", ",") + "\n\n" +
        "Por favor, envie as instruções para concluir o pagamento.";

      var whatsappUrl = "https://wa.me/5581981448976?text=" + encodeURIComponent(message);

      window.open(whatsappUrl, "_blank", "noopener");

      // Do NOT clear cart or mark as purchased — wait for manual admin confirmation
      toast("WhatsApp aberto. Aguarde instruções do vendedor.", 5000);
    }

    $$("[data-legal]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        toast("Documento disponível no Discord: " + Store.get().site.email);
      });
    });

    /* --- cinematic particles init --- */
    initCinematicParticles();

    hydrateCatalog();
  }

  function initCinematicParticles() {
    var container = $("#cinematicParticles");
    if (!container) return;
    var count = 24;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("div");
      p.className = "cine-particle";
      p.style.left = Math.random() * 100 + "vw";
      p.style.animationDelay = (Math.random() * 15) + "s";
      p.style.animationDuration = (12 + Math.random() * 8) + "s";
      p.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
      var size = 3 + Math.random() * 5;
      p.style.width = size + "px";
      p.style.height = size + "px";
      var hue = Math.random() > 0.5 ? "270" : "185";
      p.style.background = "radial-gradient(circle at 30% 30%, #fff, hsl(" + hue + ", 100%, 65%) 40%, hsl(" + (hue === "270" ? "185" : "270") + ", 100%, 55%) 70%, transparent)";
      container.appendChild(p);
    }
  }

  function waitForShowcase(cb) {
    if (window.Showcase && window.Showcase.resolveImages) {
      cb();
    } else {
      var check = setInterval(function () {
        if (window.Showcase && window.Showcase.resolveImages) {
          clearInterval(check);
          cb();
        }
      }, 50);
      setTimeout(function () { clearInterval(check); cb(); }, 3000);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { waitForShowcase(boot); });
  } else {
    waitForShowcase(boot);
  }
})();
