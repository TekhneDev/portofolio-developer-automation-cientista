/* =========================================================================
   hscroll.ts — faixa horizontal dos depoimentos de colegas ("a carta em
   capítulos"). Marcação em components/sections/Testimonials.astro.
   -------------------------------------------------------------------------
   Dois modos, decididos ao carregar (e de novo ao redimensionar):

   1. PRESA (desktop com mouse, espaço e movimento liberado): a seção fica
      presa na tela e a rolagem vertical move a faixa para o lado (GSAP
      ScrollTrigger com pin + scrub). Cada painel "aparece" (escala, nitidez,
      luz) ao chegar ao centro.
   2. NATIVA (toque, tela estreita/baixa, movimento reduzido, sem JS): a
      faixa rola sozinha na horizontal com encaixe (CSS scroll-snap). Não
      sequestramos a rolagem do celular.

   Nos dois modos:
   - `--p` (0→1) no .hs acompanha o progresso: move o gradiente dos
     destaques, o fundo e a barra de progresso (tudo em CSS).
   - O painel mais perto do centro ganha .is-active; ao ser visto, .is-seen
     (o traço sob os destaques se desenha e não some mais).
   - Botões "Em destaque" levam ao trecho no contexto e fazem ele piscar.
   ========================================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { emit, EVT } from '../lib/bus';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

let teardown: (() => void) | null = null;

function setup() {
  teardown?.();
  const root = document.querySelector<HTMLElement>('[data-hs]');
  if (!root) return;
  const vp = root.querySelector<HTMLElement>('[data-hs-viewport]')!;
  const track = root.querySelector<HTMLElement>('[data-hs-track]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-hs-panel]')];
  const countEl = root.querySelector<HTMLElement>('[data-hs-count]');
  const labelEl = root.querySelector<HTMLElement>('[data-hs-label]');
  const ac = new AbortController();
  const { signal } = ac;

  /* ---- progresso e painel ativo (iguais nos dois modos) ---- */
  // Geometria medida só quando o layout muda (refresh/resize), nunca por quadro:
  // ler getBoundingClientRect a cada scroll forçava layout logo após o GSAP escrever.
  // Centro do painel na faixa = offsetLeft + largura/2; a faixa anda -p × dist.
  let active = -1, centers: number[] = [], half = 0, span = 0;
  const measure = () => {
    centers = panels.map((el) => el.offsetLeft + el.offsetWidth / 2);
    half = vp.clientWidth / 2;
    span = Math.max(0, track.scrollWidth - vp.clientWidth);
  };
  measure();
  window.addEventListener('resize', measure, { signal });
  const update = (p: number) => {
    p = Math.min(1, Math.max(0, p));
    root.style.setProperty('--p', p.toFixed(4));
    const cx = half + p * span;
    let best = 0, bestD = Infinity;
    centers.forEach((c, i) => {
      const d = Math.abs(c - cx);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best === active) return;
    active = best;
    panels.forEach((el, i) => el.classList.toggle('is-active', i === best));
    panels[best].classList.add('is-seen');
    if (countEl) countEl.textContent = String(best + 1).padStart(2, '0');
    if (labelEl) labelEl.textContent = panels[best].dataset.label ?? '';
  };

  /* ---- decide o modo ---- */
  root.classList.remove('hs--pinned');
  const fitsScreen = () => root.offsetHeight <= window.innerHeight - 32;
  root.classList.add('hs--pinned');                 // mede já no layout "preso"
  const pinned = !reduce && finePointer && root.clientWidth >= 640 && fitsScreen();
  if (!pinned) root.classList.remove('hs--pinned');

  let goTo: (panel: HTMLElement) => void;
  let ctx: gsap.Context | null = null;

  if (pinned) {
    ctx = gsap.context(() => {
      const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        // Progresso da animação (não da rolagem): com scrub a faixa anda com
        // atraso; o painel ativo, a luz e a barra seguem o que está na tela.
        onUpdate() { update(this.progress()); },
        scrollTrigger: {
          trigger: root,
          pin: true,
          scrub: 0.6,
          refreshPriority: 1,                       // antes dos gatilhos que vêm depois na página
          start: () => `top ${Math.max(0, (window.innerHeight - root.offsetHeight) / 2)}`,
          end: () => `+=${dist()}`,
          invalidateOnRefresh: true,
          onRefresh: (self) => { measure(); update(self.animation?.progress() ?? self.progress); },
        },
      });

      // "Pop": cada painel ganha escala, nitidez e luz ao chegar ao centro.
      panels.slice(1).forEach((panel) => {
        gsap.fromTo(panel.querySelector('.hs__inner'),
          { scale: 0.9, opacity: 0.35 },      // sem filter: blur animado (repintava o painel a cada quadro)
          { scale: 1, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 92%', end: 'left 45%', scrub: true } });
      });

      // A faixa nunca rola "por dentro" no modo preso (o navegador faz isso ao
      // focar um elemento escondido, ex.: Tab do teclado). Em vez disso, a
      // página rola até o painel que recebeu o foco.
      vp.addEventListener('scroll', () => { if (vp.scrollLeft) vp.scrollLeft = 0; }, { signal });
      vp.addEventListener('focusin', (e) => {
        const panel = (e.target as HTMLElement).closest<HTMLElement>('[data-hs-panel]');
        if (!panel) return;
        const r = panel.getBoundingClientRect(), v = vp.getBoundingClientRect();
        if (r.left < v.left || r.right > v.right) goTo(panel);
      }, { signal });

      goTo = (panel) => {
        const st = tween.scrollTrigger!;
        const target = panel.offsetLeft + panel.offsetWidth / 2 - vp.clientWidth / 2;
        const ratio = Math.min(1, Math.max(0, target / (dist() || 1)));
        emit(EVT.scrollTo, { y: st.start + ratio * (st.end - st.start) });
      };
    }, root);
    ScrollTrigger.refresh();
  } else {
    const onScroll = () => {
      const max = vp.scrollWidth - vp.clientWidth;
      update(max > 0 ? vp.scrollLeft / max : 0);
    };
    vp.addEventListener('scroll', onScroll, { passive: true, signal });
    onScroll();
    goTo = (panel) => {
      vp.scrollTo({ left: panel.offsetLeft - (vp.clientWidth - panel.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    };
  }

  /* ---- "Em destaque" → trecho no contexto ---- */
  root.querySelectorAll<HTMLButtonElement>('[data-hs-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.dataset.hsGoto!);
      if (!panel) return;
      goTo(panel);
      const mark = [...panel.querySelectorAll<HTMLElement>('mark.hl')].find((m) => m.textContent === btn.dataset.hsText);
      if (mark) {
        mark.classList.remove('is-flash');
        void mark.offsetWidth;                       // reinicia a animação
        window.setTimeout(() => mark.classList.add('is-flash'), reduce ? 0 : 700);
        window.setTimeout(() => mark.classList.remove('is-flash'), reduce ? 1600 : 2600);
      }
    }, { signal });
  });

  /* ---- recalcula o modo quando a janela muda bastante ---- */
  let w = window.innerWidth, h = window.innerHeight, t = 0;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - w) < 40 && Math.abs(window.innerHeight - h) < 80) return;
    w = window.innerWidth; h = window.innerHeight;
    window.clearTimeout(t);
    t = window.setTimeout(setup, 250);
  }, { signal });

  teardown = () => {
    ac.abort();
    ctx?.revert();
    gsap.set(track, { clearProps: 'transform' });
    root.classList.remove('hs--pinned');
    teardown = null;
  };
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', () => teardown?.());
