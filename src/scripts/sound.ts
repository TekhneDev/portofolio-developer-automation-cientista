/* =========================================================================
   sound.ts — som do site: motor de foguete + bipes (Web Audio, sem arquivos)
   -------------------------------------------------------------------------
   Ligado por padrão; o botão "Som" (ui.ts) liga/desliga e lembra a escolha
   (quem desligou continua com ele desligado nas próximas visitas).

   - Motor: ronco de ruído "marrom" (grave) + oscilador grave com tremulação
     + chiado de fogo. A intensidade `thrust` (0–1) abre o filtro, sobe o
     volume e o tom. No desktop vem da velocidade do cursor-foguete (a mesma
     que desenha a chama, ver rocket-cursor.ts); no toque, da velocidade da
     rolagem (mais baixo).
   - Ignição: "fsshh" curto quando o foguete arranca do zero.
   - Decolagem (ao ligar o som): faísca → ronco cresce → afasta e some.
   - Corte (ao desligar): "pff" curto e o motor apaga.
   - Bipes: cliques da interface (tema, filtro, copiar).

   Segurança de ouvido: volume baixo, limitador (compressor) na saída,
   rampas suaves (sem estalos), pausa com a aba escondida.
   O navegador só libera áudio depois de um gesto (clique, toque ou tecla):
   com o som ligado, ele "acorda" no primeiro gesto com a decolagem.

   As vozes são funções puras de (ctx, destino, tempo) para poderem ser
   renderizadas offline nos testes/medições.
   ========================================================================= */

type Ctx = BaseAudioContext;

/* ---------- Vozes (puras) ---------- */

/** Ruído marrom (grave, "ronco"), 2 s, para tocar em loop. */
export function brownNoise(ctx: Ctx, seconds = 2) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.5;
  }
  return buf;
}

/** Saída com limitador: nada passa de ~-6 dB. */
export function makeMaster(ctx: Ctx, volume = 0.9) {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 8;
  comp.attack.value = 0.004; comp.release.value = 0.25;
  const out = ctx.createGain(); out.gain.value = volume;
  comp.connect(out).connect(ctx.destination);
  return comp;
}

/** Motor contínuo. `set(x)` muda a intensidade com rampa suave. */
export function makeEngine(ctx: Ctx, dest: AudioNode, noise: AudioBuffer) {
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8; lp.frequency.value = 160;
  const roar = ctx.createGain(); roar.gain.value = 0;
  src.connect(lp).connect(roar).connect(dest);

  const rum = ctx.createOscillator(); rum.type = 'sawtooth'; rum.frequency.value = 42;
  const rumLp = ctx.createBiquadFilter(); rumLp.type = 'lowpass'; rumLp.frequency.value = 130;
  const rumGain = ctx.createGain(); rumGain.gain.value = 0;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 11;   // tremulação da combustão
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0;
  lfo.connect(lfoGain).connect(rumGain.gain);
  rum.connect(rumLp).connect(rumGain).connect(dest);

  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
  const hiss = ctx.createGain(); hiss.gain.value = 0;
  const src2 = ctx.createBufferSource(); src2.buffer = noise; src2.loop = true; src2.playbackRate.value = 3.1;
  src2.connect(hp).connect(hiss).connect(dest);

  const t0 = ctx.currentTime;
  src.start(t0); src2.start(t0); rum.start(t0); lfo.start(t0);

  let cur = 0;
  /** x ∈ [0,1]. Sobe rápido (0,06 s), desce devagar (0,3 s): o motor "morre" com cauda. */
  function set(x: number, at = ctx.currentTime) {
    const y = Math.pow(Math.min(1, Math.max(0, x)), 1.3);
    const tc = y > cur ? 0.06 : 0.3;
    cur = y;
    roar.gain.setTargetAtTime(0.16 * y, at, tc);
    lp.frequency.setTargetAtTime(160 + 1900 * y, at, tc);
    rumGain.gain.setTargetAtTime(0.05 * y, at, tc);
    lfoGain.gain.setTargetAtTime(0.018 * y, at, tc);
    rum.frequency.setTargetAtTime(40 + 36 * y, at, tc);
    hiss.gain.setTargetAtTime(0.022 * y * y, at, tc);
  }
  function stop(at = ctx.currentTime) {
    set(0, at);
    [src, src2, rum, lfo].forEach((n) => n.stop(at + 1.5));
  }
  return { set, stop };
}

/** "Fsshh" de ignição: ruído com filtro passa-faixa que varre para cima. */
export function ignition(ctx: Ctx, dest: AudioNode, noise: AudioBuffer, at = ctx.currentTime, level = 0.09) {
  const src = ctx.createBufferSource(); src.buffer = noise; src.playbackRate.value = 2.2;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(320, at);
  bp.frequency.exponentialRampToValueAtTime(1900, at + 0.35);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
  src.connect(bp).connect(g).connect(dest);
  src.start(at); src.stop(at + 0.55);
}

/** Decolagem (~2,2 s): faísca, ronco que cresce, foguete que se afasta. */
export function launch(ctx: Ctx, dest: AudioNode, noise: AudioBuffer, at = ctx.currentTime) {
  // faísca
  const spark = ctx.createBufferSource(); spark.buffer = noise; spark.playbackRate.value = 4;
  const shp = ctx.createBiquadFilter(); shp.type = 'highpass'; shp.frequency.value = 1500;
  const sg = ctx.createGain();
  sg.gain.setValueAtTime(0.0001, at);
  sg.gain.exponentialRampToValueAtTime(0.07, at + 0.01);
  sg.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
  spark.connect(shp).connect(sg).connect(dest);
  spark.start(at); spark.stop(at + 0.1);

  ignition(ctx, dest, noise, at + 0.08, 0.08);

  // ronco: cresce, segura, se afasta (filtro fecha + volume cai)
  const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.9;
  lp.frequency.setValueAtTime(140, at + 0.1);
  lp.frequency.exponentialRampToValueAtTime(2200, at + 1.0);
  lp.frequency.exponentialRampToValueAtTime(300, at + 2.2);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at + 0.1);
  g.gain.exponentialRampToValueAtTime(0.2, at + 0.9);
  g.gain.setValueAtTime(0.2, at + 1.15);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
  src.connect(lp).connect(g).connect(dest);
  src.start(at + 0.1); src.stop(at + 2.3);

  // subida: grave que sobe de tom, bem baixinho (sensação de "ganhar altura")
  const o = ctx.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(70, at + 0.3);
  o.frequency.exponentialRampToValueAtTime(190, at + 2.0);
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.0001, at + 0.3);
  og.gain.exponentialRampToValueAtTime(0.03, at + 0.9);
  og.gain.exponentialRampToValueAtTime(0.0001, at + 2.0);
  o.connect(og).connect(dest);
  o.start(at + 0.3); o.stop(at + 2.05);
}

/** "Pff": motor cortado. */
export function cutoff(ctx: Ctx, dest: AudioNode, noise: AudioBuffer, at = ctx.currentTime) {
  const src = ctx.createBufferSource(); src.buffer = noise; src.playbackRate.value = 1.6;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(900, at);
  lp.frequency.exponentialRampToValueAtTime(120, at + 0.4);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.09, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
  src.connect(lp).connect(g).connect(dest);
  src.start(at); src.stop(at + 0.5);
}

/** Bipe da interface (o mesmo de antes, agora passando pelo limitador). */
export function beep(ctx: Ctx, dest: AudioNode, freq = 660, at = ctx.currentTime) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(freq * 0.66, at + 0.06);
  g.gain.setValueAtTime(0.04, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
  o.connect(g).connect(dest);
  o.start(at); o.stop(at + 0.09);
}

/* ---------- Estado do site (uma instância por janela) ---------- */

interface SoundState {
  on: boolean;
  ctx?: AudioContext;
  master?: AudioNode;
  noise?: AudioBuffer;
  engine?: ReturnType<typeof makeEngine>;
  cursorThrust: number;
  lastCursorAt: number;
  idleSince: number;
  lastIgnition: number;
  launchUntil: number;
}
declare global { interface Window { __cbSound?: SoundState } }

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sem storage */ } },
};

/* Chave nova (v2) desde que o som passou a vir ligado: a escolha "off" antiga,
   feita quando o padrão era desligado, não vale mais; todo mundo entra com som. */
const SOUND_KEY = 'cb-sound-v2';
try { localStorage.removeItem('cb-sound'); } catch { /* sem storage */ }

const S: SoundState = (window.__cbSound ??= {
  on: store.get(SOUND_KEY) !== 'off',
  cursorThrust: 0, lastCursorAt: 0, idleSince: 0, lastIgnition: 0, launchUntil: 0,
});

/** Cria (ou acorda) o áudio. Só funciona dentro de um gesto do usuário. */
function wake() {
  if (!S.ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    S.ctx = new AC();
    S.master = makeMaster(S.ctx);
    S.noise = brownNoise(S.ctx);
    S.engine = makeEngine(S.ctx, S.master, S.noise);
  }
  if (S.ctx.state === 'suspended') void S.ctx.resume();
  return true;
}

export const sound = {
  isOn: () => S.on,

  /** Liga/desliga (chamar dentro do clique). Ligar toca a decolagem. */
  setOn(on: boolean) {
    S.on = on;
    store.set(SOUND_KEY, on ? 'on' : 'off');
    if (on) startScrollLoop();
    if (on) {
      if (!wake()) return;
      greeted = true;
      launch(S.ctx!, S.master!, S.noise!);
      S.launchUntil = S.ctx!.currentTime + 2.2;
    } else if (S.ctx) {
      cutoff(S.ctx, S.master!, S.noise!);
      S.engine!.set(0);
      window.setTimeout(() => { if (!S.on) void S.ctx?.suspend(); }, 700);
    }
  },

  /** Clique no botão "Som". Se for o primeiro gesto da visita (som ligado por
      padrão, mas ainda mudo pelo bloqueio do navegador), ele liga o áudio com a
      decolagem em vez de desligar. Depois disso, alterna normalmente. */
  press() {
    if (S.on && gestureOnSoundBtn) {
      gestureOnSoundBtn = false;
      if (!greeted && wake()) {
        greeted = true;
        launch(S.ctx!, S.master!, S.noise!);
        S.launchUntil = S.ctx!.currentTime + 2.2;
      }
      return;
    }
    gestureOnSoundBtn = false;
    sound.setOn(!S.on);
  },

  /** Bipe de interface. */
  blip(freq = 660) {
    if (!S.on || !wake()) return;
    beep(S.ctx!, S.master!, freq);
  },

  /** Intensidade do motor vinda do cursor-foguete (0–1), a cada quadro. */
  cursor(thrust: number) {
    S.cursorThrust = thrust;
    S.lastCursorAt = performance.now();
    drive(thrust);
  },
};

/** Aplica a intensidade ao motor, com ignição ao arrancar do zero. */
function drive(x: number) {
  if (!S.on || !S.ctx || S.ctx.state !== 'running' || !S.engine) return;
  const now = S.ctx.currentTime;
  if (now < S.launchUntil) return;                     // deixa a decolagem terminar
  if (x < 0.05) { if (!S.idleSince) S.idleSince = now; }
  else {
    if (x > 0.35 && S.idleSince && now - S.idleSince > 0.6 && now - S.lastIgnition > 1) {
      ignition(S.ctx, S.master!, S.noise!);
      S.lastIgnition = now;
    }
    if (x > 0.12) S.idleSince = 0;
  }
  S.engine.set(x);
}

/* Toque (sem cursor-foguete): o motor segue a velocidade da rolagem, mais baixo.
   O loop só roda com o som ligado: desligado, não custa nada por quadro.
   A posição vem do evento de scroll (já calculada), sem forçar layout no rAF. */
let curY = window.scrollY, lastY = curY, lastT = performance.now(), scrollThrust = 0, loopId = 0;
window.addEventListener('scroll', () => { curY = window.scrollY; }, { passive: true });
function scrollLoop(t: number) {
  if (!S.on) { loopId = 0; scrollThrust = 0; return; }
  const dt = Math.max(1, t - lastT);
  const v = Math.abs(curY - lastY) / dt;               // px/ms
  lastY = curY; lastT = t;
  scrollThrust += (Math.min(v / 3, 1) * 0.55 - scrollThrust) * 0.15;
  if (performance.now() - S.lastCursorAt > 400) drive(scrollThrust);
  loopId = requestAnimationFrame(scrollLoop);
}
function startScrollLoop() {
  if (loopId || !S.on) return;
  lastY = curY; lastT = performance.now();
  loopId = requestAnimationFrame(scrollLoop);
}
startScrollLoop();

/* Som ligado (padrão): acorda no primeiro gesto que o navegador aceita como
   ativação (mouse: pointerdown; toque: pointerup/touchend; teclado: keydown)
   e toca a decolagem uma vez. Os ouvintes saem assim que o áudio estiver rodando. */
const gestures = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
let greeted = false;
/** O gesto que acordou o áudio foi no próprio botão "Som"? Então aquele clique
    não pode desligar o som (a pessoa clicou para ouvir). Ver `sound.press`. */
let gestureOnSoundBtn = false;
const firstGesture = (e: Event) => {
  if (greeted || !S.on) return;
  gestureOnSoundBtn = !!(e.target as Element | null)?.closest?.('[data-pref="sound"]');
  if (!wake()) return;
  void S.ctx!.resume().then(() => {
    if (greeted || !S.on || S.ctx!.state !== 'running') return;
    greeted = true;
    gestures.forEach((g) => window.removeEventListener(g, firstGesture, true));
    launch(S.ctx!, S.master!, S.noise!);
    S.launchUntil = S.ctx!.currentTime + 2.2;
  }).catch(() => { /* ainda sem ativação: tenta no próximo gesto */ });
};
gestures.forEach((g) => window.addEventListener(g, firstGesture, { capture: true, passive: true }));

/* Aba escondida: silencia e pausa; voltou: retoma se estiver ligado. */
document.addEventListener('visibilitychange', () => {
  if (!S.ctx) return;
  if (document.hidden) { S.engine?.set(0); void S.ctx.suspend(); }
  else if (S.on) void S.ctx.resume();
});
