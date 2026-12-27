(function (root) {
  const STORAGE_KEY = "curriculo_pronto_v1";
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

  function defaultState() {
    return {
      template: "classic",
      sectionOrder: ["summary", "experience", "education", "projects", "skills", "languages"],
      profile: {
        name: "Ana Paula Souza",
        role: "Analista de Produto",
        email: "ana.souza@exemplo.com",
        phone: "(11) 99999-0000",
        location: "São Paulo, SP",
        link: "https://linkedin.com/in/anapaulasouza",
        summary: "Profissional com 5 anos de experiência em produto digital, conduzindo pesquisas com usuários, priorização de backlog e entregas mensuráveis em times ágeis."
      },
      experience: [
        {
          id: "exp_1",
          title: "Analista de Produto Pleno",
          org: "Norte Digital",
          period: "2022 - Atual",
          description: "Reduzi o tempo de onboarding em 28% ao simplificar o fluxo de cadastro.\nLiderei a definição de métricas semanais de retenção junto à engenharia."
        }
      ],
      education: [
        {
          id: "edu_1",
          title: "Bacharelado em Administração",
          org: "Universidade de São Paulo",
          period: "2016 - 2020",
          description: ""
        }
      ],
      projects: [
        {
          id: "proj_1",
          title: "Painel de Retenção",
          org: "Iniciativa interna",
          period: "2023",
          description: "Desenhei indicador mensal que apoiou a priorização de melhorias no suporte."
        }
      ],
      skills: "Discovery, SQL, Analytics, Scrum, Prototipação",
      languages: "Português (Nativo), Inglês (Avançado)"
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.profile) {
        return defaultState();
      }
      return {
        ...defaultState(),
        ...parsed
      };
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  root.ResumeStorage = { MAX_IMPORT_BYTES, defaultState, loadState, saveState };
})(window);
