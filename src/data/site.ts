/* =========================================================================
   site.ts — Conteúdo fixo do site (o que não é coleção)
   -------------------------------------------------------------------------
   Projetos, formação e trajetória ficam em src/content/ (um arquivo por item).
   Aqui ficam perfil, competências, lab, publicações, prêmios, contratação e FAQ.
   Conteúdo baseado no currículo (public/curriculo-carla-braga.pdf).
   ========================================================================= */

export const profile = {
  name: 'Carla Braga',
  role: 'Cientista de Dados',
  tagline: 'Dados auditados, automação e machine learning para problemas reais de engenharia.',
  lede:
    'Cientista de dados, fluente em inglês, com MBA em Inteligência Artificial, Data Science e Big Data pela PUC-RS. ' +
    'Trabalho no ciclo completo de dados com foco em automação: antes de qualquer análise, audito e valido os dados recebidos ' +
    '(chaves, duplicidades, lacunas e consistência entre fontes) para garantir uma base confiável; documento cada tabela em ' +
    'dicionário de dados; e automatizo a produção e a entrega de relatórios e painéis, com testes de regressão e integração contínua. ' +
    'No consórcio da CONCREMAT com a HWater, aplico machine learning e estatística ao saneamento e à engenharia, como manutenção ' +
    'preditiva de bombas e detecção de degradação, e automatizo fluxos de aprovação com SharePoint e Power Automate. ' +
    'Como diferencial, desenvolvo aplicações completas para levar as análises ao usuário final.',

  availability: [
    { label: 'Status', value: 'Disponível para novas oportunidades', live: true },
    { label: 'Atual', value: 'Cientista de Dados · CONCREMAT' },
    { label: 'Regime', value: 'CLT ou PJ' },
    { label: 'Local', value: 'Brasília, DF' },
  ] as { label: string; value: string; live?: boolean }[],

  email: 'tekhnedev@outlook.com',
  whatsapp: '5561999556870',               // DDI + DDD + número, só dígitos (vazio = botão escondido)
  whatsappMsg: 'Olá, Carla! Vi seu portfólio e gostaria de conversar sobre',
  cv: 'curriculo-carla-braga.pdf',         // arquivo em public/
  repo: 'https://github.com/TekhneDev/portofolio-developer-automation-cientista',

  socials: [
    // id escolhe o logo e a cor da marca (SocialLinks.astro); handle aparece no cartão do Contato.
    { id: 'github', label: 'GitHub', handle: '@TekhneDev', href: 'https://github.com/TekhneDev' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/carlamabraga', href: 'https://www.linkedin.com/in/carlamabraga/' },
    { id: 'email', label: 'E-mail', handle: 'tekhnedev@outlook.com', href: 'mailto:tekhnedev@outlook.com' },
  ],
};

/** Itens do menu: a ordem é a ordem real de leitura da página (por isso numerados). */
export const nav = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'lab', label: 'Lab' },
  { id: 'github', label: 'GitHub' },
  { id: 'trajetoria', label: 'Trajetória' },
  { id: 'depoimentos', label: 'Depoimentos' },
  { id: 'contratacao', label: 'Contratação' },
  { id: 'contato', label: 'Contato' },
] as const;

/** Competências — extraídas do currículo. */
export const skills = [
  { title: 'Machine learning', text: 'Regressão com gradient boosting validada sem vazamento de dados, com validação temporal e ajuste de hiperparâmetros.', tags: ['scikit-learn', 'LightGBM', 'XGBoost', 'Random Forest', 'Optuna'] },
  { title: 'Estatística', text: 'Teste de hipótese com controle de falso alarme, bootstrap e controle estatístico de processo (CUSUM).', tags: ['statsmodels', 'Bootstrap', 'CUSUM', 'Séries temporais'] },
  { title: 'Engenharia de dados', text: 'Pipelines ETL idempotentes que integram fontes heterogêneas, com linhagem, governança e qualidade auditáveis.', tags: ['Python', 'SQL', 'SQL Server', 'PostgreSQL', 'MySQL', 'SharePoint', 'SCADA'] },
  { title: 'BI e indicadores', text: 'Painéis executivos e de controle de projetos (EVM), com cada indicador conferido antes da publicação.', tags: ['Power BI', 'DAX', 'Power Query (M)', 'KPIs', 'Excel'] },
  { title: 'Grafos e geodados', text: 'Análise de redes em grafos, dados geoespaciais e modelagem hidráulica de sistemas de abastecimento.', tags: ['NetworkX', 'GeoPandas', 'EPANET', 'GIS'] },
  { title: 'Aplicações e qualidade', text: 'Aplicações completas para levar análises ao usuário final, com testes automatizados e integração contínua.', tags: ['FastAPI', 'Flask', 'Streamlit', 'Nuxt', 'Docker', 'pytest'] },
];

/** Lab — experimentos menores. `action: 'panel'` abre o painel do 3D. */
export const lab: { title: string; text: string; tags: string[]; href?: string; action?: 'panel' }[] = [
  { title: 'Nuvem de dados em 3D', text: 'O fundo deste site: partículas em GLSL que mudam de forma com o scroll.', tags: ['Three.js', 'R3F', 'GLSL'], action: 'panel' },
];

/** Rótulos do filtro da trajetória (ids iguais ao campo `type` da coleção). */
export const timelineTypes = [
  { id: 'dados', label: 'Dados' },
  { id: 'suporte', label: 'Suporte e infraestrutura' },
] as const;

/** Publicações (vazio = bloco escondido). */
export const publications: { title: string; venue: string; year: number; href?: string }[] = [];

/** Certificações, agrupadas por instituição. */
export const awards = [
  { org: 'Idiomas', items: [{ title: 'TOEFL ITP', year: '567 – 677 pontos' }] },
  { org: 'Cisco', items: [{ title: 'NDG Linux Unhatched', year: '' }, { title: 'Introdução à Internet das Coisas', year: '' }] },
];

/** Modelos de contratação. */
export const hiring = [
  {
    id: 'clt',
    title: 'CLT',
    for: 'Para empresas que querem uma cientista de dados dedicada ao time.',
    items: [
      'Dedicação integral ao produto e participação nos rituais do time',
      'Responsabilidade de ponta a ponta: da tarefa ao deploy e ao monitoramento',
      'Code review, testes automatizados e documentação técnica',
      'Comunicação clara com engenheiros, gestores e áreas não técnicas',
    ],
    format: 'Presencial, híbrido ou remoto · início a combinar',
  },
  {
    id: 'pj',
    title: 'PJ',
    for: 'Para projetos com escopo definido ou alocação por período.',
    items: [
      'Proposta com escopo, entregáveis, cronograma e valor fechado',
      'Ou alocação mensal por banco de horas, com relatório de horas',
      'Contrato de prestação de serviço, NDA e emissão de nota fiscal',
      'Entrega com código no seu repositório, documentação e handover',
    ],
    format: 'Remoto · sprints de 2 semanas · suporte pós-entrega opcional',
  },
];

/** Etapas de um projeto PJ (sequência real, por isso numerada). */
export const steps = [
  { title: 'Diagnóstico', text: 'Conversa de 30 minutos para entender objetivo, prazo e restrições técnicas.' },
  { title: 'Proposta', text: 'Escopo por escrito, estimativa, cronograma e valor. Sem custo.' },
  { title: 'Execução', text: 'Sprints de duas semanas com demonstração do que foi entregue.' },
  { title: 'Entrega', text: 'Deploy, documentação, treinamento do time e período de garantia.' },
];

/** Perguntas frequentes. */
export const faq = [
  { q: 'Você atua como CLT ou PJ?', a: 'Nos dois formatos. Em CLT, faço parte do time com dedicação integral. Em PJ, trabalho por projeto, com escopo e prazo definidos, ou por alocação mensal, sempre com contrato e nota fiscal.' },
  { q: 'Como você estima um projeto PJ?', a: 'Depois do diagnóstico, divido o escopo em entregas pequenas e estimo cada uma. A proposta traz o que está incluído, o que não está e como funcionam mudanças de escopo, que entram como aditivo.' },
  { q: 'Você assume sistemas que já existem?', a: 'Sim. Começo com uma auditoria técnica (código, dependências, testes e deploy) e entrego um relatório de riscos e prioridades antes de alterar qualquer coisa em produção.' },
  { q: 'Como é a comunicação durante o projeto?', a: 'Atualização semanal por escrito, quadro de tarefas compartilhado e uma reunião de demonstração ao fim de cada sprint.' },
  { q: 'O que é o fundo 3D do site?', a: 'Uma nuvem de partículas feita com Three.js e React Three Fiber, com shaders próprios. Ela muda de forma conforme você rola a página. Clique em “Calibrar” ou pressione C para ajustar cores, tamanho e velocidade.' },
];
