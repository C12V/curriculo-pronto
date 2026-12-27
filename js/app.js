(function () {
  const ACTION_VERBS = [
    "liderei", "reduzi", "aumentei", "criei", "desenvolvi", "implementei",
    "otimizei", "gerenciei", "coordenei", "lancei", "entreguei", "automatizei",
    "analisei", "negociei", "desenhei", "estruturei"
  ];

  let state = window.ResumeStorage.loadState();
  const preview = document.getElementById("resume-preview");
  const checklistEl = document.getElementById("quality-checklist");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function persistAndRender() {
    window.ResumeStorage.saveState(state);
    window.ResumeTemplates.renderResume(preview, state);
    renderChecklist();
  }

  function renderChecklist() {
    const allText = [
      state.profile.summary,
      ...(state.experience || []).map((e) => e.description),
      ...(state.projects || []).map((p) => p.description)
    ].join(" ").toLowerCase();

    const words = allText.trim().split(/\s+/).filter(Boolean).length;
    const hasLink = /https:\/\/|linkedin|github/i.test(state.profile.link || "");
    const hasVerb = ACTION_VERBS.some((v) => allText.includes(v));
    const hasContact = Boolean(state.profile.email && state.profile.phone);

    const checks = [
      { ok: hasContact, text: hasContact ? "Contato completo (e-mail e telefone)" : "Adicione e-mail e telefone" },
      { ok: hasLink, text: hasLink ? "Link profissional informado" : "Adicione LinkedIn ou portfólio" },
      { ok: hasVerb, text: hasVerb ? "Usa verbos de ação nas descrições" : "Use verbos de ação (ex.: liderei, reduzi, criei)" },
      { ok: words >= 40 && words <= 450, text: `Tamanho do texto: ${words} palavras (ideal entre 40 e 450)` }
    ];

    const nodes = checks.map((c) => {
      const li = document.createElement("li");
      li.className = c.ok ? "check-ok" : "check-warn";
      li.textContent = `${c.ok ? "[OK]" : "[!]"} ${c.text}`;
      return li;
    });
    checklistEl.replaceChildren(...nodes);
  }

  function renderSectionOrder() {
    const wrap = document.getElementById("section-order-list");
    const rows = state.sectionOrder.map((key, idx) => {
      const row = document.createElement("div");
      row.className = "order-row";

      const label = document.createElement("span");
      label.textContent = window.ResumeTemplates.SECTION_LABELS[key] || key;

      const btns = document.createElement("div");
      btns.className = "item-toolbar";

      const up = document.createElement("button");
      up.type = "button";
      up.className = "btn";
      up.textContent = "Subir";
      up.disabled = idx === 0;
      up.addEventListener("click", () => {
        [state.sectionOrder[idx - 1], state.sectionOrder[idx]] = [state.sectionOrder[idx], state.sectionOrder[idx - 1]];
        renderSectionOrder();
        persistAndRender();
      });

      const down = document.createElement("button");
      down.type = "button";
      down.className = "btn";
      down.textContent = "Descer";
      down.disabled = idx === state.sectionOrder.length - 1;
      down.addEventListener("click", () => {
        [state.sectionOrder[idx + 1], state.sectionOrder[idx]] = [state.sectionOrder[idx], state.sectionOrder[idx + 1]];
        renderSectionOrder();
        persistAndRender();
      });

      btns.append(up, down);
      row.append(label, btns);
      return row;
    });
    wrap.replaceChildren(...rows);
  }

  function renderEntryList(listKey, containerId) {
    const wrap = document.getElementById(containerId);
    const items = state[listKey] || [];

    const boxes = items.map((item, idx) => {
      const box = document.createElement("div");
      box.className = "item-box";

      const bar = document.createElement("div");
      bar.className = "item-toolbar";

      const up = document.createElement("button");
      up.type = "button";
      up.className = "btn";
      up.textContent = "↑";
      up.disabled = idx === 0;
      up.addEventListener("click", () => {
        [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]];
        renderEntryList(listKey, containerId);
        persistAndRender();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn";
      del.textContent = "Remover";
      del.addEventListener("click", () => {
        state[listKey] = items.filter((e) => e.id !== item.id);
        renderEntryList(listKey, containerId);
        persistAndRender();
      });

      bar.append(up, del);

      const mkInput = (labelText, field, multiline) => {
        const lbl = document.createElement("label");
        lbl.textContent = labelText;
        const input = document.createElement(multiline ? "textarea" : "input");
        if (multiline) input.rows = 2;
        else input.type = "text";
        input.value = item[field] || "";
        input.addEventListener("input", () => {
          item[field] = input.value;
          persistAndRender();
        });
        lbl.appendChild(input);
        return lbl;
      };

      box.append(
        bar,
        mkInput("Título / Cargo", "title", false),
        mkInput("Empresa / Instituição", "org", false),
        mkInput("Período", "period", false),
        mkInput("Descrição", "description", true)
      );
      return box;
    });

    wrap.replaceChildren(...boxes);
  }

  function syncForm() {
    document.getElementById("select-template").value = state.template || "classic";
    document.getElementById("f-name").value = state.profile.name || "";
    document.getElementById("f-role").value = state.profile.role || "";
    document.getElementById("f-email").value = state.profile.email || "";
    document.getElementById("f-phone").value = state.profile.phone || "";
    document.getElementById("f-location").value = state.profile.location || "";
    document.getElementById("f-link").value = state.profile.link || "";
    document.getElementById("f-summary").value = state.profile.summary || "";
    document.getElementById("f-skills").value = state.skills || "";
    document.getElementById("f-languages").value = state.languages || "";
    renderSectionOrder();
    renderEntryList("experience", "list-exp");
    renderEntryList("education", "list-edu");
    renderEntryList("projects", "list-proj");
  }

  const profileBindings = [
    ["f-name", "name"],
    ["f-role", "role"],
    ["f-email", "email"],
    ["f-phone", "phone"],
    ["f-location", "location"],
    ["f-link", "link"],
    ["f-summary", "summary"]
  ];
  profileBindings.forEach(([id, key]) => {
    document.getElementById(id).addEventListener("input", (e) => {
      state.profile[key] = e.target.value;
      persistAndRender();
    });
  });

  document.getElementById("f-skills").addEventListener("input", (e) => {
    state.skills = e.target.value;
    persistAndRender();
  });
  document.getElementById("f-languages").addEventListener("input", (e) => {
    state.languages = e.target.value;
    persistAndRender();
  });
  document.getElementById("select-template").addEventListener("change", (e) => {
    state.template = e.target.value;
    persistAndRender();
  });

  const addItem = (listKey, containerId) => {
    state[listKey].push({
      id: `${listKey}_${Date.now().toString(36)}`,
      title: "",
      org: "",
      period: "",
      description: ""
    });
    renderEntryList(listKey, containerId);
    persistAndRender();
  };

  document.getElementById("btn-add-exp").addEventListener("click", () => addItem("experience", "list-exp"));
  document.getElementById("btn-add-edu").addEventListener("click", () => addItem("education", "list-edu"));
  document.getElementById("btn-add-proj").addEventListener("click", () => addItem("projects", "list-proj"));
  document.getElementById("btn-print").addEventListener("click", () => window.print());

  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "curriculo-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  const fileInput = document.getElementById("file-import-json");
  document.getElementById("btn-import-json").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > window.ResumeStorage.MAX_IMPORT_BYTES) {
      showToast("Arquivo maior que 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object" || !parsed.profile) {
          throw new Error("Backup JSON inválido.");
        }
        state = { ...window.ResumeStorage.defaultState(), ...parsed };
        syncForm();
        persistAndRender();
        showToast("Backup restaurado.");
      } catch (err) {
        showToast(err.message || "Falha ao restaurar backup.");
      } finally {
        fileInput.value = "";
      }
    };
    reader.readAsText(file, "UTF-8");
  });

  syncForm();
  persistAndRender();
})();
