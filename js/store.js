/* ============================================================
   MAGRIN CHEATS — camada de dados (localStorage)
   Compartilhada entre index.html e admin.html
   ============================================================ */
(function () {
  "use strict";

  var KEY = "magrin_cheats_v1";
  var CART_KEY = "magrin_cart_v1";
  var ADMIN_KEY = "magrin_admin_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isPlainObject(v) {
    return v && typeof v === "object" && !Array.isArray(v);
  }

  function deepMerge(base, patch) {
    var out = clone(base);
    Object.keys(patch || {}).forEach(function (k) {
      var pv = patch[k];
      if (isPlainObject(pv) && isPlainObject(out[k])) {
        out[k] = deepMerge(out[k], pv);
      } else if (pv !== undefined) {
        out[k] = clone(pv);
      }
    });
    return out;
  }

  function defaults() {
    return clone(window.MAGRIN_DEFAULT || {});
  }

  function get() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch (e) {
      return defaults();
    }
    if (!raw) return defaults();
    try {
      return deepMerge(defaults(), JSON.parse(raw));
    } catch (e) {
      return defaults();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function reset() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
    return defaults();
  }

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  function importJSON(text) {
    var parsed = JSON.parse(text);
    if (!isPlainObject(parsed)) throw new Error("JSON inválido: raiz precisa ser objeto.");
    var merged = deepMerge(defaults(), parsed);
    save(merged);
    return merged;
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }

  function money(n) {
    var cur = (get().site && get().site.currency) || "R$";
    var v = Number(n) || 0;
    return cur + " " + v.toFixed(2).replace(".", ",");
  }

  function hexToRgb(hex) {
    var h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return "139,92,246";
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)
    ].join(",");
  }

  function applyTheme(site) {
    var s = site || get().site || {};
    var root = document.documentElement;
    if (s.accent) {
      root.style.setProperty("--accent", s.accent);
      root.style.setProperty("--accent-rgb", hexToRgb(s.accent));
    }
    if (s.accent2) {
      root.style.setProperty("--accent-2", s.accent2);
      root.style.setProperty("--accent2-rgb", hexToRgb(s.accent2));
    }
  }

  /* ---------------- carrinho ---------------- */
  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function setCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {}
    return items;
  }

  function addToCart(product) {
    var cart = getCart();
    var found = cart.find(function (i) { return i.id === product.id; });
    if (!found) {
      cart.push({
        id: product.id,
        name: product.name,
        game: product.game,
        cat: product.cat,
        price: Number(product.price) || 0,
        icon: product.icon || "bolt",
        qty: 1
      });
    }
    return setCart(cart);
  }

  function removeFromCart(id) {
    return setCart(getCart().filter(function (i) { return i.id !== id; }));
  }

  function clearCart() {
    return setCart([]);
  }

  function cartTotal() {
    return getCart().reduce(function (sum, i) {
      return sum + (Number(i.price) || 0) * (Number(i.qty) || 1);
    }, 0);
  }

  function cartCount() {
    return getCart().length;
  }

  /* ---------------- admin auth ---------------- */
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    }
    return String(h >>> 0);
  }

  function getAdminConfig() {
    try {
      var raw = localStorage.getItem(ADMIN_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { passHash: hash("magrin2026"), session: false };
  }

  function setAdminConfig(cfg) {
    try {
      localStorage.setItem(ADMIN_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function checkPassword(pass) {
    return hash(pass) === getAdminConfig().passHash;
  }

  function setPassword(pass) {
    var cfg = getAdminConfig();
    cfg.passHash = hash(pass);
    setAdminConfig(cfg);
  }

  window.Store = {
    KEY: KEY,
    CART_KEY: CART_KEY,
    defaults: defaults,
    get: get,
    save: save,
    reset: reset,
    exportJSON: exportJSON,
    importJSON: importJSON,
    uid: uid,
    money: money,
    hexToRgb: hexToRgb,
    applyTheme: applyTheme,
    getCart: getCart,
    setCart: setCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    cartTotal: cartTotal,
    cartCount: cartCount,
    getAdminConfig: getAdminConfig,
    setAdminConfig: setAdminConfig,
    checkPassword: checkPassword,
    setPassword: setPassword
  };
})();
