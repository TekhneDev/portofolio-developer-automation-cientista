/* =========================================================================
   tools/tratar-fotos.mjs — tratamento automático das fotos do site
   -------------------------------------------------------------------------
   Coloque a foto ORIGINAL em src/assets/fotos/originais/ (jpg, png, webp,
   tiff ou heic). Este script gera a versão tratada em src/assets/fotos/
   com o mesmo nome e extensão .jpg — é essa que os componentes importam.

   Roda sozinho antes de `npm run dev` e `npm run build` (predev/prebuild).
   Só reprocessa o que mudou (ou quando a VERSAO do tratamento muda).
   Manual: `npm run fotos` (ou `npm run fotos -- --force` para refazer todas).

   O tratamento é conservador — a foto deve continuar parecendo foto:
   0. Recorte opcional por foto (src/assets/fotos/recortes.json), feito na
      original — ex.: deixar o retrato do início quadrado.
   1. Orientação pelo EXIF e conversão para sRGB (cor igual em todo navegador).
   2. Reduz para no máximo 2400 px no lado maior (nunca amplia: ampliar não
      cria detalhe, só borra).
   3. Níveis pelo histograma da própria foto: preto e branco nos percentis
      0,5% e 99,5%, aplicados pela metade (corrige foto "lavada" sem estourar).
   4. Exposição: clareia foto escura (até +10%); só escurece foto estourada.
   5. Vivacidade +6% e nitidez fina (só nas bordas — áreas lisas, como pele
      e parede, quase não recebem nitidez, então o ruído não aumenta).
   6. JPEG de alta qualidade (q 90, mozjpeg, cor 4:4:4) SEM metadados
      (remove GPS, modelo do celular e data).
   ========================================================================= */
import sharp from 'sharp';
import { readdir, readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { createHash } from 'node:crypto';

const VERSAO = 2; // mude quando alterar o tratamento: força reprocessar tudo
const ORIG = 'src/assets/fotos/originais';
const OUT = 'src/assets/fotos';
const MANIFEST = join(OUT, '.tratamento.json');
const RECORTES = join(OUT, 'recortes.json');
const MAX_LADO = 2400;
const EXT = /\.(jpe?g|png|webp|tiff?|heic|heif|avif)$/i;
const force = process.argv.includes('--force');

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Percentis e média de luminância (0–1), medidos numa miniatura. */
async function medirLuz(input) {
  const { data, info } = await sharp(input).rotate()
    .resize(256, 256, { fit: 'inside' })
    .toColourspace('srgb').removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const hist = new Uint32Array(256);
  let soma = 0;
  const n = info.width * info.height;
  for (let i = 0; i < data.length; i += 3) {
    const y = Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
    hist[y]++; soma += y;
  }
  const pct = (p) => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * p) return v; } return 255; };
  return { lo: pct(0.005), hi: pct(0.995), media: soma / n / 255 };
}

/** Aplica o recorte (frações da foto já orientada) e devolve um buffer. */
async function recortar(entrada, r) {
  const base = sharp(entrada, { failOn: 'none' }).rotate();
  const { data, info } = await base.toBuffer({ resolveWithObject: true });
  const left = Math.round(r.x * info.width), top = Math.round(r.y * info.height);
  const width = Math.min(Math.round(r.largura * info.width), info.width - left);
  const height = Math.min(Math.round(r.altura * info.height), info.height - top);
  return sharp(data).extract({ left, top, width, height }).toBuffer();
}

async function tratar(entrada, saida, recorte) {
  if (recorte) entrada = await recortar(entrada, recorte);
  const { lo, hi, media } = await medirLuz(entrada);

  // Níveis: estica o intervalo [lo, hi] para [0, 255] — pela metade.
  const forca = 0.5;
  // saída = (1-f)·x + f·k·(x − lo)  →  a = 1 + f·(k−1),  b = −f·k·lo
  const k = clamp(255 / Math.max(hi - lo, 1), 1, 1.35);
  const a = 1 + forca * (k - 1);
  const b = -forca * k * lo;

  // Exposição: só mexe nas pontas. Foto escura (média < 0,40) clareia até
  // +10%; foto estourada (> 0,68) escurece até −6%. No meio, fica como está —
  // parede clara ou fundo escuro são escolhas da foto, não erro.
  const brilho = media < 0.4 ? clamp(1 + (0.4 / Math.max(media, 0.05) - 1) * 0.35, 1, 1.1)
    : media > 0.68 ? clamp(1 - (media - 0.68) * 0.5, 0.94, 1)
    : 1;

  const img = sharp(entrada, { failOn: 'none' })
    .rotate()
    .resize(MAX_LADO, MAX_LADO, { fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .linear(a, b)
    .modulate({ brightness: brilho, saturation: 1.06 })
    .sharpen({ sigma: 0.8, m1: 0.4, m2: 2.0, x1: 3, y2: 12, y3: 20 })
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' });
  // sharp não copia metadados a menos que se peça (withMetadata): saem limpos.

  const info = await img.toFile(saida);
  return { lo, hi, media: +media.toFixed(3), a: +a.toFixed(3), b: +b.toFixed(1), brilho: +brilho.toFixed(3), w: info.width, h: info.height, kb: Math.round(info.size / 1024) };
}

await mkdir(ORIG, { recursive: true });
let manifest = {};
let recortes = {};
try { recortes = JSON.parse(await readFile(RECORTES, 'utf8')); } catch { /* sem recortes */ }
try { manifest = JSON.parse(await readFile(MANIFEST, 'utf8')); } catch { /* primeira vez */ }

const arquivos = (await readdir(ORIG)).filter((f) => EXT.test(f));
let feitos = 0;
for (const f of arquivos) {
  const entrada = join(ORIG, f);
  const saida = join(OUT, `${parse(f).name}.jpg`);
  // Chave pelo CONTEÚDO (não pela data do arquivo, que muda a cada checkout).
  const hash = createHash('sha1').update(await readFile(entrada)).digest('hex').slice(0, 12);
  const recorte = recortes[f];
  const chave = `${VERSAO}:${hash}:${JSON.stringify(recorte ?? null)}`;
  let existe = true;
  try { await stat(saida); } catch { existe = false; }
  if (!force && existe && manifest[f]?.chave === chave) continue;

  const r = await tratar(entrada, saida, recorte);
  manifest[f] = { chave, ...r };
  feitos++;
  console.log(`[fotos] ${f} → ${saida}${recorte ? ' [recortada]' : ''} (${r.w}×${r.h}, ${r.kb} KB · níveis ${r.lo}–${r.hi} · luz ${r.media} → ×${r.brilho})`);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`[fotos] ${feitos ? `${feitos} tratada(s)` : 'nada novo'} · ${arquivos.length} original(is) em ${ORIG}`);
