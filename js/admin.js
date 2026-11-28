/* ============================================================
   MAGRIN CHEATS — painel administrativo
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function money(n) { return Store.money(n); }
  function ico(name) { return '<svg class="ico"><use href="#i-' + name + '"/></svg>'; }

  function pillClass(status) {
    var s = String(status || "").toUpperCase();
    if (s === "UNDETECTED") return "ok";
    if (s === "BETA") return "warn";
    if (s === "UPDATED") return "beta";
    return "neutral";
  }

  /* ============================================================
     SCHEMAS
     ============================================================ */
  var SCHEMAS = {
    products: {
      key: "products",
      title: "Produtos",
      crumb: "Catálogo, preços e status das builds",
      singular: "produto",
      columns: [
        { label: "Produto", render: function (p) { return '<div class="cell-strong">' + esc(p.name) + '</div><div class="cell-sub">' + esc(p.game) + "</div>"; } },
        { label: "Categoria", render: function (p) { return '<span class="pill neutral">' + esc(p.cat) + "</span>"; } },
        { label: "Status", render: function (p) { return '<span class="pill ' + pillClass(p.status) + '">' + esc(p.status) + "</span>"; } },
        { label: "Preço", render: function (p) { return "<b>" + money(p.price) + "</b>"; } },
        { label: "Destaque", render: function (p) { return p.featured ? '<span class="pill ok">Sim</span>' : '<span class="cell-sub">—</span>'; } }
      ],
      fields: [
        { k: "name", label: "Nome", type: "text", span: 2 },
        { k: "game", label: "Jogo / plataforma", type: "text" },
        { k: "cat", label: "Categoria", type: "select", options: ["Cheat", "Bypass", "Spoofer", "Método"] },
        { k: "price", label: "Preço", type: "number" },
        { k: "old", label: "Preço antigo (0 = sem)", type: "number" },
        { k: "badge", label: "Selo (TOP, NOVO...)", type: "text" },
        { k: "status", label: "Status", type: "select", options: ["UNDETECTED", "UPDATED", "BETA", "DISPONÍVEL"] },
        { k: "rating", label: "Nota (0-5)", type: "number" },
        { k: "icon", label: "Ícone", type: "select", options: ["bolt", "shield", "cpu", "key", "eye", "box", "lock", "star", "cart"] },
        { k: "features", label: "Características (uma por linha)", type: "lines", span: 2 },
        { k: "featured", label: "Exibir no carrossel giratório", type: "checkbox", span: 2 }
      ]
    },

    plans: {
      key: "plans",
      title: "Planos",
      crumb: "Assinaturas e preços",
      singular: "plano",
      columns: [
        { label: "Plano", render: function (p) { return '<div class="cell-strong">' + esc(p.name) + '</div><div class="cell-sub">' + esc(p.period) + "</div>"; } },
        { label: "Preço", render: function (p) { return "<b>" + money(p.price) + "</b>"; } },
        { label: "Destaque", render: function (p) { return p.highlight ? '<span class="pill ok">Sim</span>' : '<span class="cell-sub">—</span>'; } },
        { label: "Benefícios", render: function (p) { return '<span class="cell-sub">' + (p.features || []).length + " inclusos</span>"; } }
      ],
      fields: [
        { k: "name", label: "Nome", type: "text" },
        { k: "price", label: "Preço", type: "number" },
        { k: "period", label: "Período (ex: / 30 dias)", type: "text" },
        { k: "desc", label: "Descrição curta", type: "text", span: 2 },
        { k: "features", label: "Incluído (uma por linha)", type: "lines", span: 2 },
        { k: "off", label: "Não incluído (uma por linha)", type: "lines", span: 2 },
        { k: "highlight", label: "Marcar como mais escolhido", type: "checkbox", span: 2 }
      ]
    },

    methods: {
      key: "methods",
      title: "Métodos",
      crumb: "Guias técnicos e nível de acesso",
      singular: "método",
      columns: [
        { label: "Título", render: function (m) { return '<div class="cell-strong">' + esc(m.title) + '</div><div class="cell-sub">' + esc(m.desc) + "</div>"; } },
        { label: "Nível", render: function (m) { return '<span class="pill neutral">' + esc(m.level) + "</span>"; } },
        { label: "Duração", render: function (m) { return esc(m.time); } },
        { label: "Acesso", render: function (m) { return m.locked ? '<span class="pill warn">Clientes</span>' : '<span class="pill ok">Livre</span>'; } }
      ],
      fields: [
        { k: "title", label: "Título", type: "text", span: 2 },
        { k: "level", label: "Nível", type: "select", options: ["Iniciante", "Intermediário", "Avançado"] },
        { k: "time", label: "Duração (ex: 12 min)", type: "text" },
        { k: "desc", label: "Descrição", type: "lines", span: 2 },
        { k: "locked", label: "Somente clientes", type: "checkbox", span: 2 }
      ]
    },

    reviews: {
      key: "reviews",
      title: "Depoimentos",
      crumb: "Avaliações exibidas no site",
      singular: "depoimento",
      columns: [
        { label: "Cliente", render: function (r) { return '<div class="cell-strong">' + esc(r.name) + '</div><div class="cell-sub">' + esc(r.game) + "</div>"; } },
        { label: "Nota", render: function (r) { return '<span class="pill ok">' + esc(r.stars) + " / 5</span>"; } },
        { label: "Texto", render: function (r) { return '<span class="cell-sub">' + esc(String(r.text).slice(0, 70)) + "…</span>"; } }
      ],
      fields: [
        { k: "name", label: "Nome", type: "text" },
        { k: "game", label: "Jogo", type: "text" },
        { k: "stars", label: "Estrelas (1-5)", type: "number" },
        { k: "text", label: "Depoimento", type: "lines", span: 2 }
      ]
    },

    faq: {
      key: "faq",
      title: "FAQ",
      crumb: "Perguntas frequentes",
      singular: "pergunta",
      columns: [
        { label: "Pergunta", render: function (f) { return '<div class="cell-strong">' + esc(f.q) + "</div>"; } },
        { label: "Resposta", render: function (f) { return '<span class="cell-sub">' + esc(String(f.a).slice(0, 80)) + "…</span>"; } }
      ],
      fields: [
        { k: "q", label: "Pergunta", type: "text", span: 2 },
        { k: "a", label: "Resposta", type: "lines", span: 2 }
      ]
    }
  };

  /* ============================================================
     STATE
     ============================================================ */
  var state = { view: "dashboard", editing: null };
  var VIEW_META = {
    dashboard: ["Dashboard", "Visão geral da loja"],
    products: ["Produtos", "Catálogo, preços e status das builds"],
    plans: ["Planos", "Assinaturas e preços"],
    methods: ["Métodos", "Guias técnicos e nível de acesso"],
    reviews: ["Depoimentos", "Avaliações exibidas no site"],
    faq: ["FAQ", "Perguntas frequentes"],
    settings: ["Configurações", "Identidade, cores e senha"],
    backup: ["Backup", "Exportar, importar e resetar dados"]
  };

  /* ============================================================
     HELPERS
     ============================================================ */
  function toast(msg) {
    var wrap = $("#toastWrap");
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = ico("check") + "<span>" + esc(msg) + "</span>";
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-out");
      setTimeout(function () { el.remove(); }, 320);
    }, 3000);
  }

  function flashSaved() {
    var el = $("#saveState");
    if (!el) return;
    el.textContent = "Salvo";
    el.classList.remove("warn");
    el.classList.add("ok");
    setTimeout(function () {
      el.textContent = "Sincronizado";
    }, 1600);
  }

  function save(data) {
    Store.save(data);
    flashSaved();
  }

  /* ============================================================
     AUTH
     ============================================================ */
  function showShell() {
    $("#loginScreen").style.display = "none";
    $("#shell").hidden = false;
    render();
  }

  function initAuth() {
    var cfg = Store.getAdminConfig();
    if (cfg.session) { showShell(); return; }

    $("#loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var pass = $("#loginPass").value;
      var err = $("#loginError");
      if (Store.checkPassword(pass)) {
        var c = Store.getAdminConfig();
        c.session = true;
        Store.setAdminConfig(c);
        err.textContent = "";
        showShell();
      } else {
        err.textContent = "Senha incorreta. Tente novamente.";
        $("#loginPass").value = "";
        $("#loginPass").focus();
      }
    });

    $("#logoutBtn").addEventListener("click", function () {
      var c = Store.getAdminConfig();
      c.session = false;
      Store.setAdminConfig(c);
      location.reload();
    });
  }

  /* ============================================================
     NAV
     ============================================================ */
  function initNav() {
    $$(".side-link[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.view = btn.getAttribute("data-view");
        $$(".side-link[data-view]").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        render();
      });
    });
  }

  function setHeader() {
    var meta = VIEW_META[state.view] || ["Painel", ""];
    $("#viewTitle").textContent = meta[0];
    $("#viewCrumb").textContent = meta[1];
    $("#newBtn").hidden = !SCHEMAS[state.view];
  }

  /* ============================================================
     RENDER
     ============================================================ */
  function render() {
    Store.applyTheme(Store.get().site);
    setHeader();
    var view = $("#view");
    view.innerHTML = "";

    if (state.view === "dashboard") return renderDashboard(view);
    if (state.view === "settings") return renderSettings(view);
    if (state.view === "backup") return renderBackup(view);

    var schema = SCHEMAS[state.view];
    if (schema) return renderTable(view, schema);
  }

  /* ---------------- dashboard ---------------- */
  function renderDashboard(root) {
    var d = Store.get();
    var avg = d.reviews.length
      ? (d.reviews.reduce(function (s, r) { return s + Number(r.stars || 0); }, 0) / d.reviews.length).toFixed(1)
      : "—";
    var featured = d.products.filter(function (p) { return p.featured; }).length;
    var value = d.products.reduce(function (s, p) { return s + Number(p.price || 0); }, 0);

    root.innerHTML =
      '<div class="kpi-grid">' +
        kpi("Produtos", d.products.length, featured + " no carrossel") +
        kpi("Planos", d.plans.length, "assinaturas ativas") +
        kpi("Depoimentos", d.reviews.length, "nota média " + avg) +
        kpi("Ticket médio", money(d.products.length ? value / d.products.length : 0), "por item") +
      "</div>" +

      '<div class="split">' +
        '<div class="panel">' +
          '<div class="panel-head"><div><h2>Catálogo recente</h2><p>Últimos itens cadastrados</p></div>' +
            '<button class="btn btn-ghost btn-sm" data-goto="products">Gerenciar</button></div>' +
          '<div class="table-wrap"><table class="admin-table"><tbody>' +
            d.products.slice(0, 6).map(function (p) {
              return "<tr><td><div class=\"cell-strong\">" + esc(p.name) + '</div><div class="cell-sub">' + esc(p.game) + "</div></td>" +
                '<td><span class="pill ' + pillClass(p.status) + '">' + esc(p.status) + "</span></td>" +
                '<td style="text-align:right"><b>' + money(p.price) + "</b></td></tr>";
            }).join("") +
          "</tbody></table></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><div><h2>Status do site</h2><p>Configuração atual</p></div></div>' +
          '<div class="panel-body" style="display:grid;gap:14px">' +
            kv("Nome", d.site.name) +
            kv("Moeda", d.site.currency) +
            kv("Discord", d.site.discord) +
            kv("Aviso", d.site.announce) +
            '<div style="display:flex;gap:8px;margin-top:6px">' +
              '<button class="btn btn-ghost btn-sm" data-goto="settings">Editar</button>' +
              '<a class="btn btn-primary btn-sm" href="index.html" target="_blank" rel="noopener">Ver site</a>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="panel"><div class="panel-head"><div><h2>Atalhos</h2><p>Ações rápidas do painel</p></div></div>' +
        '<div class="panel-body" style="display:flex;flex-wrap:wrap;gap:10px">' +
          ['products', 'plans', 'methods', 'reviews', 'faq'].map(function (k) {
            return '<button class="btn btn-ghost btn-sm" data-goto="' + k + '">' + ico("plus") + " " + SCHEMAS[k].title + "</button>";
          }).join("") +
          '<button class="btn btn-ghost btn-sm" data-goto="backup">' + ico("download") + " Backup</button>" +
        "</div>" +
      "</div>";

    $$("[data-goto]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var target = b.getAttribute("data-goto");
        state.view = target;
        $$(".side-link[data-view]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-view") === target); });
        render();
      });
    });
  }

  function kpi(label, value, sub) {
    return '<div class="kpi"><span>' + esc(label) + "</span><b>" + esc(value) + "</b><small>" + esc(sub) + "</small></div>";
  }
  function kv(k, v) {
    return '<div style="display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid rgba(255,255,255,.05);padding-bottom:9px">' +
      '<span style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-2)">' + esc(k) + "</span>" +
      '<span style="font-size:12.5px;text-align:right;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(v) + "</span></div>";
  }

  /* ---------------- table ---------------- */
  function renderTable(root, schema) {
    var d = Store.get();
    var list = d[schema.key] || [];

    root.innerHTML =
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>' + esc(schema.title) + "</h2><p>" + list.length + " registro(s)</p></div>" +
          '<button class="btn btn-primary btn-sm" id="addRow">' + ico("plus") + " Adicionar</button></div>" +
        '<div class="table-wrap"><table class="admin-table">' +
          "<thead><tr>" + schema.columns.map(function (c) { return "<th>" + esc(c.label) + "</th>"; }).join("") + "<th></th></tr></thead>" +
          "<tbody>" +
            (list.length
              ? list.map(function (item) {
                  return "<tr>" +
                    schema.columns.map(function (c) { return "<td>" + c.render(item) + "</td>"; }).join("") +
                    '<td><div class="row-actions">' +
                      '<button class="mini-btn" data-edit="' + esc(item.id) + '" aria-label="Editar">' + ico("edit") + "</button>" +
                      '<button class="mini-btn danger" data-del="' + esc(item.id) + '" aria-label="Excluir">' + ico("trash") + "</button>" +
                    "</div></td></tr>";
                }).join("")
              : '<tr><td colspan="' + (schema.columns.length + 1) + '" style="text-align:center;color:var(--muted-2);padding:40px">Nenhum registro. Clique em Adicionar.</td></tr>') +
          "</tbody>" +
        "</table></div>" +
      "</div>";

    $("#addRow").addEventListener("click", function () { openEditor(schema.key, null); });

    $$("[data-edit]", root).forEach(function (b) {
      b.addEventListener("click", function () { openEditor(schema.key, b.getAttribute("data-edit")); });
    });
    $$("[data-del]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-del");
        if (!confirm("Excluir este registro? A ação não pode ser desfeita.")) return;
        var data = Store.get();
        data[schema.key] = data[schema.key].filter(function (x) { return x.id !== id; });
        save(data);
        render();
        toast("Registro excluído.");
      });
    });
  }

  /* ---------------- modal editor ---------------- */
  function openEditor(collKey, id) {
    var schema = SCHEMAS[collKey];
    var data = Store.get();
    var item = id ? (data[schema.key] || []).find(function (x) { return x.id === id; }) : null;
    state.editing = { collKey: collKey, id: id };

    $("#modalTitle").textContent = (item ? "Editar " : "Novo ") + schema.singular;
    $("#modalBody").innerHTML = '<div class="form-grid">' + schema.fields.map(function (f) {
      return fieldHTML(f, item);
    }).join("") + "</div>";

    openModal();
  }

  function fieldHTML(f, item) {
    var raw = item ? item[f.k] : (f.type === "checkbox" ? false : f.type === "lines" ? [] : "");
    var val = Array.isArray(raw) ? raw.join("\n") : raw;
    var span = f.span === 2 ? " span-2" : "";
    var id = "f_" + f.k;

    if (f.type === "checkbox") {
      return '<div class="' + span.trim() + '"><label class="switch"><input type="checkbox" id="' + id + '"' + (raw ? " checked" : "") + " /><span>" + esc(f.label) + "</span></label></div>";
    }
    if (f.type === "select") {
      return '<div class="field' + span + '"><label for="' + id + '">' + esc(f.label) + "</label>" +
        '<select class="select" id="' + id + '">' +
          (f.options || []).map(function (o) {
            return '<option value="' + esc(o) + '"' + (String(val) === String(o) ? " selected" : "") + ">" + esc(o) + "</option>";
          }).join("") +
        "</select></div>";
    }
    if (f.type === "lines" || f.type === "textarea") {
      return '<div class="field' + span + '"><label for="' + id + '">' + esc(f.label) + "</label>" +
        '<textarea class="textarea" id="' + id + '" rows="' + (f.type === "lines" ? 4 : 3) + '">' + esc(val) + "</textarea>" +
        (f.type === "lines" ? '<span class="help">Uma entrada por linha.</span>' : "") +
        "</div>";
    }
    var type = f.type === "number" ? "number" : "text";
    return '<div class="field' + span + '"><label for="' + id + '">' + esc(f.label) + "</label>" +
      '<input class="input" type="' + type + '" id="' + id + '" value="' + esc(val) + '"' + (type === "number" ? ' step="0.01"' : "") + " /></div>";
  }

  function saveEditor() {
    var collKey = state.editing.collKey;
    var schema = SCHEMAS[collKey];
    var data = Store.get();
    var list = data[schema.key] || [];
    var existing = state.editing.id ? list.find(function (x) { return x.id === state.editing.id; }) : null;
    var obj = existing ? JSON.parse(JSON.stringify(existing)) : { id: Store.uid(collKey.slice(0, 2)) };

    schema.fields.forEach(function (f) {
      var el = $("#f_" + f.k);
      if (!el) return;
      var v;
      if (f.type === "checkbox") v = el.checked;
      else if (f.type === "number") v = Number(el.value) || 0;
      else if (f.type === "lines") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      else v = el.value;
      obj[f.k] = v;
    });

    if (existing) {
      data[schema.key] = list.map(function (x) { return x.id === obj.id ? obj : x; });
    } else {
      data[schema.key] = list.concat([obj]);
    }
    save(data);
    closeModal();
    render();
    toast((existing ? "Alterações salvas" : "Registro criado") + " com sucesso.");
  }

  /* ---------------- settings ---------------- */
  function renderSettings(root) {
    var d = Store.get();
    var s = d.site;

    root.innerHTML =
      '<div class="panel"><div class="panel-head"><div><h2>Identidade do site</h2><p>Nome, textos e links</p></div></div>' +
        '<div class="panel-body"><div class="form-grid">' +
          '<div class="field"><label for="s_name">Nome do site</label><input class="input" id="s_name" value="' + esc(s.name) + '" /></div>' +
          '<div class="field"><label for="s_short">Nome curto</label><input class="input" id="s_short" value="' + esc(s.short) + '" /></div>' +
          '<div class="field"><label for="s_currency">Moeda</label><input class="input" id="s_currency" value="' + esc(s.currency) + '" /></div>' +
          '<div class="field"><label for="s_email">E-mail de contato</label><input class="input" id="s_email" value="' + esc(s.email) + '" /></div>' +
          '<div class="field span-2"><label for="s_tagline">Tagline do hero</label><textarea class="textarea" id="s_tagline" rows="2">' + esc(s.tagline) + "</textarea></div>" +
          '<div class="field span-2"><label for="s_announce">Aviso do topo</label><textarea class="textarea" id="s_announce" rows="2">' + esc(s.announce) + "</textarea></div>" +
          '<div class="field span-2"><label for="s_discord">Link do Discord</label><input class="input" id="s_discord" value="' + esc(s.discord) + '" /></div>' +
        "</div></div></div>" +

      '<div class="panel"><div class="panel-head"><div><h2>Cores</h2><p>Define o tema do site inteiro</p></div></div>' +
        '<div class="panel-body"><div class="form-grid">' +
          '<div class="field"><label for="s_accent">Cor principal</label><input class="input input-color" type="color" id="s_accent" value="' + esc(s.accent) + '" /></div>' +
          '<div class="field"><label for="s_accent2">Cor secundária</label><input class="input input-color" type="color" id="s_accent2" value="' + esc(s.accent2) + '" /></div>' +
        "</div>" +
        '<div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary btn-sm" id="saveSite">Salvar configurações</button>' +
        '<a class="btn btn-ghost btn-sm" href="index.html" target="_blank" rel="noopener">Ver resultado</a></div>' +
        "</div></div>" +

      '<div class="panel"><div class="panel-head"><div><h2>Segurança</h2><p>Troca de senha do painel</p></div></div>' +
        '<div class="panel-body"><div class="form-grid">' +
          '<div class="field"><label for="p_new">Nova senha</label><input class="input" type="password" id="p_new" placeholder="mínimo 6 caracteres" /></div>' +
          '<div class="field"><label for="p_conf">Confirmar senha</label><input class="input" type="password" id="p_conf" placeholder="repita a senha" /></div>' +
        "</div>" +
        '<button class="btn btn-primary btn-sm" id="savePass" style="margin-top:16px">Atualizar senha</button>' +
        '<p class="help" style="margin-top:10px">A senha é guardada como hash local. Para produção, mova a autenticação para um servidor.</p>' +
        "</div></div>";

    $("#saveSite").addEventListener("click", function () {
      var data = Store.get();
      data.site.name = $("#s_name").value.trim() || "MAGRIN CHEATS";
      data.site.short = $("#s_short").value.trim() || "MAGRIN";
      data.site.currency = $("#s_currency").value.trim() || "R$";
      data.site.email = $("#s_email").value.trim();
      data.site.tagline = $("#s_tagline").value.trim();
      data.site.announce = $("#s_announce").value.trim();
      data.site.discord = $("#s_discord").value.trim();
      data.site.accent = $("#s_accent").value;
      data.site.accent2 = $("#s_accent2").value;
      save(data);
      Store.applyTheme(data.site);
      toast("Configurações salvas.");
    });

    $("#savePass").addEventListener("click", function () {
      var a = $("#p_new").value, b = $("#p_conf").value;
      if (a.length < 6) { toast("A senha precisa ter ao menos 6 caracteres."); return; }
      if (a !== b) { toast("As senhas não coincidem."); return; }
      Store.setPassword(a);
      $("#p_new").value = ""; $("#p_conf").value = "";
      toast("Senha atualizada.");
    });
  }

  /* ---------------- backup ---------------- */
  function renderBackup(root) {
    root.innerHTML =
      '<div class="panel"><div class="panel-head"><div><h2>Exportar dados</h2><p>Copie ou baixe o JSON do site</p></div></div>' +
        '<div class="panel-body">' +
          '<textarea class="code-box" id="exportBox" readonly>' + esc(Store.exportJSON()) + "</textarea>" +
          '<div style="display:flex;gap:10px;margin-top:14px">' +
            '<button class="btn btn-primary btn-sm" id="copyJson">Copiar JSON</button>' +
            '<button class="btn btn-ghost btn-sm" id="downloadJson">Baixar arquivo</button>' +
          "</div>" +
        "</div></div>" +

      '<div class="panel"><div class="panel-head"><div><h2>Importar dados</h2><p>Cole um JSON exportado anteriormente</p></div></div>' +
        '<div class="panel-body">' +
          '<textarea class="code-box" id="importBox" placeholder="{ ... }"></textarea>' +
          '<button class="btn btn-primary btn-sm" id="importJson" style="margin-top:14px">Importar e substituir</button>' +
        "</div></div>" +

      '<div class="panel"><div class="panel-head"><div><h2>Zona de risco</h2><p>Restaura o conteúdo padrão da loja</p></div></div>' +
        '<div class="panel-body">' +
          '<p class="help" style="margin-bottom:12px">Isso apaga todas as alterações locais e volta ao catálogo de fábrica.</p>' +
          '<button class="btn btn-ghost btn-sm" id="resetAll" style="border-color:rgba(239,68,68,.5);color:#fca5a5">Resetar site</button>' +
        "</div></div>";

    $("#copyJson").addEventListener("click", function () {
      var box = $("#exportBox");
      box.select();
      try { navigator.clipboard.writeText(box.value); } catch (e) { document.execCommand("copy"); }
      toast("JSON copiado.");
    });

    $("#downloadJson").addEventListener("click", function () {
      var blob = new Blob([Store.exportJSON()], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "magrin-cheats-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      toast("Download iniciado.");
    });

    $("#importJson").addEventListener("click", function () {
      var txt = $("#importBox").value.trim();
      if (!txt) { toast("Cole um JSON primeiro."); return; }
      try {
        Store.importJSON(txt);
        render();
        toast("Dados importados.");
      } catch (e) {
        toast("JSON inválido: " + e.message);
      }
    });

    $("#resetAll").addEventListener("click", function () {
      if (!confirm("Resetar todo o site para o padrão?")) return;
      Store.reset();
      Store.clearCart();
      render();
      toast("Site resetado.");
    });
  }

  /* ---------------- modal controls ---------------- */
  function openModal() {
    $("#modal").classList.add("is-open");
    $("#modal").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    $("#modal").classList.remove("is-open");
    $("#modal").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initModal() {
    $("#modalClose").addEventListener("click", closeModal);
    $("#modalCancel").addEventListener("click", closeModal);
    $("#modalSave").addEventListener("click", saveEditor);
    $("#modal").addEventListener("click", function (e) {
      if (e.target === $("#modal")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
    $("#newBtn").addEventListener("click", function () {
      if (SCHEMAS[state.view]) openEditor(state.view, null);
    });
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    Store.applyTheme(Store.get().site);
    initNav();
    initModal();
    initAuth();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
