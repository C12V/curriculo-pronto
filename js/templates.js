(function (root) {
  const SECTION_LABELS = {
    summary: "Resumo",
    experience: "Experiência",
    education: "Formação",
    projects: "Projetos",
    skills: "Habilidades",
    languages: "Idiomas"
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildSection(key, state) {
    if (key === "summary" && state.profile.summary.trim()) {
      const sec = el("section", "cv-section");
      sec.append(el("h2", "cv-section-title", SECTION_LABELS.summary));
      sec.append(el("p", "cv-entry-desc", state.profile.summary.trim()));
      return sec;
    }

    if (["experience", "education", "projects"].includes(key)) {
      const list = state[key] || [];
      if (list.length === 0) return null;
      const sec = el("section", "cv-section");
      sec.append(el("h2", "cv-section-title", SECTION_LABELS[key]));
      list.forEach((item) => {
        const entry = el("div", "cv-entry");
        const head = el("div", "cv-entry-head");
        head.append(el("span", "", item.title || "Sem título"));
        head.append(el("span", "", item.period || ""));
        entry.append(head);
        if (item.org) entry.append(el("div", "cv-entry-sub", item.org));
        if (item.description) entry.append(el("div", "cv-entry-desc", item.description));
        sec.append(entry);
      });
      return sec;
    }

    if (key === "skills" || key === "languages") {
      const raw = String(state[key] || "").split(",").map((s) => s.trim()).filter(Boolean);
      if (raw.length === 0) return null;
      const sec = el("section", "cv-section");
      sec.append(el("h2", "cv-section-title", SECTION_LABELS[key]));
      const tags = el("div", "cv-tags");
      raw.forEach((item) => tags.append(el("span", "cv-tag", item)));
      sec.append(tags);
      return sec;
    }

    return null;
  }

  function renderHeader(profile) {
    const header = el("header", "cv-header");
    header.append(el("div", "cv-name", profile.name || "Seu Nome"));
    if (profile.role) header.append(el("div", "cv-role", profile.role));
    const contact = el("div", "cv-contact");
    [profile.email, profile.phone, profile.location, profile.link].filter(Boolean).forEach((val) => {
      contact.append(el("span", "", val));
    });
    header.append(contact);
    return header;
  }

  function renderResume(container, state) {
    container.className = `a4-sheet template-${state.template || "classic"}`;
    const order = Array.isArray(state.sectionOrder) ? state.sectionOrder : Object.keys(SECTION_LABELS);

    if (state.template === "modern") {
      const sidebar = el("div", "cv-sidebar");
      sidebar.append(renderHeader(state.profile));
      ["skills", "languages"].forEach((k) => {
        const sec = buildSection(k, state);
        if (sec) sidebar.append(sec);
      });

      const main = el("div", "cv-main");
      order.filter((k) => k !== "skills" && k !== "languages").forEach((k) => {
        const sec = buildSection(k, state);
        if (sec) main.append(sec);
      });
      container.replaceChildren(sidebar, main);
      return;
    }

    const nodes = [renderHeader(state.profile)];
    order.forEach((k) => {
      const sec = buildSection(k, state);
      if (sec) nodes.push(sec);
    });
    container.replaceChildren(...nodes);
  }

  root.ResumeTemplates = { SECTION_LABELS, renderResume };
})(window);
