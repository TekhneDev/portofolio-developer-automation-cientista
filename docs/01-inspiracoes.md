# Inspirações de Front-end — Portfólio Dev + Automação + Cientista

> Registro dos sites de referência para o design do portfólio.
> Criado em: 2026-11-04
>
> ⚠️ Análise feita a partir do conteúdo textual das páginas (sem CSS renderizado).
> Cores, fontes e animações exatas devem ser conferidas abrindo cada site no navegador.

---

## Sites indicados pela Carla

### 1. Van Holtz Co. — https://vanholtz.co/

**O que é:** estúdio/dev freelancer de front-end (Portland, remoto) focado em experiências digitais animadas, responsivas e interativas. Muito premiado (Awwwards, FWA, CSSDA, Webby).

**Estrutura:**
- Header com logo + navegação **numerada** (`01 about`, `02 journal`, `03–05` redes sociais)
- Intro com statement de posicionamento
- Lista de serviços: direção técnica, front-end, Craft CMS, consultoria
- Lista de trabalhos (8 case studies, cada um com página `/work/...`)
- Lista de prêmios agrupados por premiação
- Footer com e-mail de contato e crédito de design

**Ideias para pegar:**
- [ ] Navegação numerada estilo editorial (`01`, `02`, `03`…)
- [ ] Títulos de projeto com quebras de linha manuais / hifenização — tipografia grande e "empilhada"
- [ ] Seção de prêmios/certificações agrupada por instituição
- [ ] Bloco de disponibilidade ("remoto, baseado em X, disponível desde Y")

---

### 2. Barreto Lopes — https://barretolopes.com/

**O que é:** portfólio brasileiro de dev Full Stack + UX Designer + Propriedade Intelectual. Feito em Django/Python, HTML/CSS e JS, código aberto no GitHub.

**Estrutura (single page com âncoras):**
- Hero: "Oi, eu sou" + nome grande + tagline com áreas de atuação + LinkedIn/GitHub + imagem
- **Sobre:** imagem + blocos curtos com subtítulos ("Multidisciplinar"), CTA de currículo, botão "Saiba mais"
- **Competências:** cards empilhados (título + descrição de uma linha)
- **Portfolio:** grid de thumbnails → clique abre **overlay/modal** com cliente, descrição, links (GitHub, demo, case no blog), botões `×` e "Voltar"
- **Experiência:** **filtro com toggles** "Profissional" / "Acadêmica" que alterna timelines
- Prêmios, publicações, prévia do blog (imagem, título, categoria, data, "Leia mais")
- **Contato:** CTA de WhatsApp + e-mail + telefone + ícones sociais
- Rota separada `/blog`

**Ideias para pegar:**
- [ ] **Filtro Profissional / Acadêmica na experiência** — perfeito pro lado "cientista"
- [ ] Seção de **publicações** (artigos científicos, papers)
- [ ] Projetos em overlay sem sair da página, com link pro case completo
- [ ] Cards de competências curtos
- [ ] CTA direto de WhatsApp (público brasileiro)
- [ ] Hero em português com tom próximo ("Oi, eu sou…")

---

### 3. Keita Yamada (p5aholic) — https://p5aholic.me/projects/

**O que é:** designer & developer japonês, referência em creative coding / WebGL. Premiado no Awwwards.

**Estrutura:**
- Header: nome + "Designer & Developer"
- Navegação numerada com marcador de ponto: Home, Projects, Info, Contact, FAQ, Copycats
- Lista de projetos cronológica reversa: nome **bold**, data, créditos (Dev/Design + colaborador linkado)
- Página **Info** em formato Q&A (efeito de fundo, uso do código, recursos de estudo, libs)
- Página **Copycats** (sites que copiaram o código dele)
- Links para subdomínios de experimentos/playground

**Stack / efeitos:**
- **Fundo WebGL com three.js + shaders GLSL**
- **GSAP** para animações
- **Tweakpane** (painel para ajustar parâmetros do efeito em tempo real)
- **Alpine.js** para interatividade leve
- Toggles de **Light/Dark** e **fonte Monospaced**

**Ideias para pegar:**
- [ ] Fundo WebGL generativo (ex.: partículas / rede neural / campo de dados — combina com cientista)
- [ ] Painel tipo Tweakpane para o visitante "brincar" com os parâmetros (vibe laboratório/experimento)
- [ ] Toggle de fonte monoespaçada (estética terminal/código)
- [ ] Lista de projetos minimalista: título grande + data + créditos
- [ ] Página FAQ/Info em Q&A
- [ ] Seção "Lab / Experimentos" separada dos projetos principais

---

## Biblioteca de referência de componentes e design

### 4. shadcn.io — https://www.shadcn.io/

> Adicionado em: 2026-11-27, a pedido da Carla.
> Diferente dos outros: não é um portfólio para copiar a estética. É um **catálogo** para consultar **elementos** (componentes, blocos, efeitos) e **designs** prontos caso a gente queira usar.

**O que é:** registro de componentes no estilo shadcn/ui, com hooks, exemplos, blocos e templates. **Não é o shadcn/ui oficial** (o oficial é https://ui.shadcn.com). O próprio site diz: *"shadcn.io is an independent project built on shadcn/ui."* Usa a mesma CLI e os mesmos tokens de tema do shadcn/ui. Não identifica quem mantém o projeto, só os perfis `github.com/shadcnio` e `x.com/shadcnio`.

**Seções principais:**

| Seção | Link | O que tem | Acesso |
|---|---|---|---|
| Componentes | https://www.shadcn.io/ui | 175 componentes React em 17 grupos (também há versões Vue, Svelte e Solid) | Grátis com conta |
| Blocos | https://www.shadcn.io/blocks | 6.231 seções prontas em 56 categorias (Hero, Features, Pricing, FAQ, Contato, Galeria, Footer…) | Pro |
| Templates | https://www.shadcn.io/template?group=premium | 14 sites completos em **Next.js** (há opções para portfólio) | Pro |
| Charts | https://www.shadcn.io/charts | 331 gráficos de 45 tipos | Grátis com conta (o site se contradiz, ver abaixo) |
| Exemplos | ex.: https://www.shadcn.io/form-examples | 1.033 exemplos em 52 galerias | Grátis com conta |
| Hooks | https://www.shadcn.io/hooks | 35 hooks React | Grátis com conta |
| Ícones | https://www.shadcn.io/icons | Mais de 294 mil ícones de 222 bibliotecas | Grátis com conta |
| DESIGN.md | https://www.shadcn.io/design | Arquivos DESIGN.md de 500 marcas (cores, tipografia, regras) | Grátis |
| Efeitos animados | dentro de /ui e /blocks | Botões animados (35), efeitos de texto (97), fundos (100), shaders WebGPU (100) | Alguns grátis, outros Pro |
| Licença e preços | https://www.shadcn.io/license · https://www.shadcn.io/pricing | Regras de uso | — |

**Componentes que interessam para o portfólio:**
- **Efeitos:** 3D Card, 3D Marquee, 3D Pin, Animated Beam, Animated Tooltip, Motion Highlight. Servem de referência para micro-interações, na linha do Josh Comeau.
- **Texto e fundos animados:** dão ideias para o hero e para variações da luz granulada.
- **Interface:** Dialog (temos a janela de projeto), Carousel (temos o carrossel no modal do GitHub), Tabs e Toggle (filtro da trajetória), Tooltip, Command (paleta de busca), Timeline/Tree View (trajetória e publicações).
- **Charts:** sparklines e métricas de impacto dos projetos de automação (o "toque próprio" da síntese abaixo).
- **Blocos para consulta visual:** Hero, Features, Contact, Gallery, Team, Testimonials, FAQ, Footer, Navbar.

**Como se instala (para quando formos usar):**
- Os componentes são **copiados para dentro do projeto** (não viram dependência de pacote).
- Pela CLI: `npx shadcn@latest add @shadcnio/<componente>` (ex.: `@shadcnio/button`). O registro `@shadcnio` vai no `components.json` e lê o token da variável `SHADCNIO_TOKEN` no `.env.local`. **O `.env.local` não pode ir para o Git.**
- Cada componente também tem uma aba **Manual** para copiar o código direto.
- O site tem guia de instalação para **Astro**. Ainda não lemos esse guia.

**Requisitos técnicos e o que muda no nosso projeto:**
- Os componentes pedem **TypeScript + Tailwind CSS v4 + tokens de tema do shadcn** (variáveis CSS, dark mode pela classe `.dark`).
- No React, usam bibliotecas headless: **Base UI** (`@base-ui/react`, a padrão), Radix UI, React Aria ou Ark UI. Os ícones são do **Lucide** (`lucide-react`).
- Segundo o FAQ, os blocos não usam biblioteca de animação, só CSS. Não confirmamos se algum componente animado usa Framer Motion.
- ⚠️ **Nosso projeto não usa Tailwind.** O estilo fica em `src/styles/global.css`, com tokens próprios (ver [03-design-system.md](03-design-system.md)). Instalar pela CLI traria Tailwind, `components.json` e um segundo sistema de tokens. **Caminho recomendado:** usar o shadcn.io como **referência visual e de comportamento** e recriar o elemento com o nosso CSS. Se algum dia valer a pena instalar, isso vira uma decisão em [02-ideacao.md](02-ideacao.md).
- No Astro, um componente React interativo precisa de diretiva de hidratação (`client:visible`, `client:idle`…), como já fazemos com a ilha 3D. Usar com moderação para não pesar o carregamento.

**Licença (resumo de https://www.shadcn.io/license, lido em 2026-11-27):**
- **Grátis:** os 175 componentes, hooks, exemplos, ícones e DESIGN.md. O FAQ diz que são open source e podem ser usados em projetos pessoais e comerciais.
- **Pro Individual:** uso pessoal, não comercial. Permite expressamente *"Creating a personal website or portfolio by yourself"*, ou seja, cobre este portfólio. Não cobre trabalho para clientes.
- **Pro Team** (até 5 pessoas) e **Organization:** permitem uso comercial.
- **Proibido em qualquer plano:** redistribuir blocos ou componentes, publicar um repositório com eles, transformar o material em biblioteca, kit de Figma ou template, ou converter um template para outro framework e compartilhar. Como **o nosso repositório é público no GitHub**, colar código Pro aqui pode contar como publicação. Ler a licença antes.
- **Preços** (2026-11-27): Individual US$ 49/mês ou US$ 16/mês no plano anual. Havia promoção "Black November" até 30/11/2026. Os preços mudam, confirmar no site.
- Se cancelar o Pro, o que já estiver no projeto continua valendo, mas não dá para baixar novos itens.

**Pontos não confirmados:** passos do guia de Astro, uso de Framer Motion, divisão exata entre grátis e Pro nos efeitos animados, e se Charts é grátis (a home diz que sim, a tabela de preços coloca em todos os planos).

**Ideias para pegar:**
- [ ] Ver os efeitos de texto e de fundo para variações do hero e da luz granulada
- [ ] Ver os componentes de efeito (3D Card, Animated Beam, Motion Highlight) para micro-interações nos cards de projeto
- [ ] Ver Charts para as sparklines e métricas de impacto dos projetos de automação
- [ ] Ver os blocos de Hero, Contato e FAQ como comparação visual com as nossas seções
- [ ] Ver o DESIGN.md de marcas para revisar o nosso design system
- [ ] Antes de usar código Pro, conferir a licença (o repositório é público)

---

## Referências extras (pesquisadas antes)

| Site | Destaque |
|---|---|
| https://brittanychiang.com | Layout 2 colunas com sidebar sticky, nav ativa com linha, spotlight que segue o cursor, cards que esmaecem vizinhos |
| https://www.joshwcomeau.com | Micro-interações com física de mola, toggle de som, dark mode com imagens próprias, lista "Popular Content", easter eggs |
| https://leerob.com | Minimalismo extremo, só texto, notas organizadas por tema, contato direto |

---

## Síntese — o que misturar

| Elemento | Origem | Uso no portfólio |
|---|---|---|
| Navegação numerada `01 / 02 / 03` | Van Holtz + p5aholic | Menu principal |
| Fundo WebGL com shaders | p5aholic | Hero — visual de dados/rede neural |
| Painel de parâmetros (Tweakpane) | p5aholic | Easter egg "laboratório" |
| Toggle light/dark + monospace | p5aholic + Josh | Preferências do visitante |
| Tipografia grande e empilhada nos projetos | Van Holtz | Lista de projetos |
| Filtro Profissional / Acadêmica | Barreto Lopes | Experiência (dev × pesquisa) |
| Seção de publicações | Barreto Lopes | Papers / artigos científicos |
| Projeto em overlay + link para case | Barreto Lopes | Detalhe dos projetos |
| Sidebar sticky + spotlight do cursor | Brittany | Alternativa de layout |
| Contato direto (e-mail / WhatsApp) | Barreto Lopes + Lee | Footer |
| Catálogo de componentes, efeitos e blocos | shadcn.io | Consultar antes de criar um elemento novo (recriar com o nosso CSS) |

**Toque próprio:** cada projeto de automação mostra uma métrica de impacto (ex.: `−40h/mês`, `acurácia 94%`), mini sparkline e badge de status (✅ produção / 🧪 experimento).

## Stack candidata
- Next.js ou Astro + Tailwind
- three.js + GLSL (fundo), GSAP (animação), Tweakpane (painel)

## Próximos passos
- [ ] Abrir cada site no navegador e anotar cores/fontes reais
- [ ] Definir paleta e tipografia
- [ ] Escolher stack
- [ ] Wireframe da home
