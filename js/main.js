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
  window.addEventListener("load", function () {
    setTimeout(function () {
      var p = $("#preloader");
      if (p) p.classList.add("is-done");
      document.body.classList.add("is-ready");
    }, 550);
  });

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

    var d = Store.get();
    var featured = d.products.filter(function (p) { return p.featured; }).slice(0, 6);
    if (featured.length < 3) featured = d.products.slice(0, 6);

    orbit.innerHTML = featured.map(function (p) {
      return (
        '<article class="orbit-card">' +
          '<div class="orbit-card-top">' +
            '<span class="tag cat">' + esc(p.cat) + "</span>" +
            (p.badge ? '<span class="tag hot">' + esc(p.badge) + "</span>" : "") +
          "</div>" +
          '<div class="orbit-card-art"><div class="glyph">' + ico(p.icon || "bolt") + "</div></div>" +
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
    });

    var rot = 0, target = 0, dragging = false, hovering = false, lastX = 0, raf = null;

    function frame() {
      if (!dragging && !hovering) target += 0.055;
      rot += (target - rot) * 0.09;
      orbit.style.transform = "translateZ(-40px) rotateY(" + rot + "deg)";
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    orbit.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; orbit.classList.add("is-dragging");
      orbit.setPointerCapture && orbit.setPointerCapture(e.pointerId);
    });
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      target += (e.clientX - lastX) * 0.28;
      lastX = e.clientX;
    });
    window.addEventListener("pointerup", function () {
      dragging = false; orbit.classList.remove("is-dragging");
    });
    orbit.addEventListener("pointerenter", function () { hovering = true; });
    orbit.addEventListener("pointerleave", function () { hovering = false; });

    var prev = $("#orbitPrev"), next = $("#orbitNext");
    if (prev) prev.addEventListener("click", function () { target -= 360 / n; });
    if (next) next.addEventListener("click", function () { target += 360 / n; });

    // pausa quando fora da viewport
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); }
          else { cancelAnimationFrame(raf); raf = null; }
        });
      }, { threshold: 0.05 }).observe(orbit);
    }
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

    $$(".product-card", grid).forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 5).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 6).toFixed(2) + "deg) translateY(-4px)";
      });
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
          '<button class="btn ' + (p.highlight ? "btn-primary" : "btn-ghost") + ' btn-block" data-plan="' + esc(p.id) + '">Assinar ' + esc(p.name.toLowerCase()) + "</button>" +
        "</article>"
      );
    }).join("");

    $$("[data-plan]", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var plan = Store.get().plans.find(function (p) { return p.id === btn.getAttribute("data-plan"); });
        if (!plan) return;
        var d2 = Store.get();
        var msg = "Olá! Quero assinar o plano " + plan.name + " (" + money(plan.price) + " " + plan.period + ") na " + d2.site.name + ".";
        copyAndOpen(d2.site.discord, msg);
        toast("Plano " + plan.name + " selecionado. Abrindo Discord...");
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
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2, tx = cx, ty = cy;

    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = "translate(" + tx + "px," + ty + "px)";
    });
    (function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      c.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(loop);
    })();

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

    function onScroll() {
      if (window.scrollY > 20) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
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

  /* ---------------- boot ---------------- */
  function boot() {
    applyContent();
    buildMarquee($("#announceTrack"), Store.get().site.announce, 4);
    buildMarquee($("#tickerTrack"), "BUILDS VERIFICADAS · ENTREGA IMEDIATA · SUPORTE 24/7 · UPDATE EM 24H · SEM RENOVAÇÃO AUTOMÁTICA", 4);

    renderStats();
    initOrbit();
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

        checkout.disabled = true;
        checkout.textContent = isTestMode ? "Enviando teste..." : "Processando...";

        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart,
            customer: { 
              discord_tag: isTestMode ? "Teste Local" : (d.user?.discord_tag || "Cliente"),
              email: d.user?.email || ""
            },
            payment_method: isTestMode ? "test" : "discord",
            is_test: isTestMode
          })
        })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          checkout.disabled = false;
          checkout.textContent = isTestMode ? "Finalizar Teste" : "Finalizar no Discord";
          
          if (data.is_test) {
            // Test mode success
            toast("✅ Pedido de teste enviado! Verifique o Discord.", 5000);
            console.log("Test order:", data);
          } else {
            // Normal mode success
            toast("✅ Pedido criado! Processando no Discord...", 5000);
            console.log("Order created:", data);
            
            // Open Discord for normal orders
            if (d.site.discord) {
              setTimeout(function() {
                window.open(d.site.discord, "_blank", "noopener");
              }, 1500);
            }
          }
        })
        .catch(function (err) {
          checkout.disabled = false;
          checkout.textContent = isTestMode ? "Finalizar Teste" : "Finalizar no Discord";
          console.error("Order error:", err);
          toast("Erro ao processar pedido. Tente novamente.");
        });
      });
    }

    // Update checkout button text for test mode
    if (isTestMode && checkout) {
      checkout.textContent = "Finalizar Teste";
      checkout.classList.add("btn-ghost");
      checkout.classList.remove("btn-primary");
    }

    $$("[data-legal]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        toast("Documento disponível no Discord: " + Store.get().site.email);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
