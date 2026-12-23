/* =========================================================================
   site.spec.ts — o que precisa funcionar em TODOS os tamanhos de tela
   ========================================================================= */
import { test, expect, type Page } from '@playwright/test';

/**
 * Coleta erros da página (falha o teste se houver):
 * - qualquer erro de JavaScript ou console.error;
 * - qualquer recurso DO PRÓPRIO SITE que responda 4xx/5xx.
 * Falhas de serviços externos (API e imagens do GitHub) NÃO contam: o site
 * trata isso de propósito (fica o dado do build) e o limite de taxa da API
 * do GitHub (403) é comum em IPs compartilhados, como o do CI.
 * O navegador loga "Failed to load resource" sem a URL; por isso esse tipo
 * é decidido pelo evento `response`, que tem a URL.
 */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && new URL(r.url()).origin === new URL(page.url() || r.url()).origin) {
      errors.push(`${r.status()} ${r.url()}`);
    }
  });
  return errors;
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1200) < 700;

test('home carrega sem erros e sem rolagem lateral', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Carla');
  await page.waitForTimeout(2500); // dá tempo da cena 3D carregar
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'nada pode passar da largura da tela').toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('todas as seções existem', async ({ page }) => {
  await page.goto('./');
  for (const id of ['sobre', 'projetos', 'lab', 'trajetoria', 'depoimentos', 'contratacao', 'contato']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
});

test('alvos de toque têm pelo menos 44 px no celular', async ({ page }) => {
  test.skip(!isMobile(page), 'regra de toque vale para celular');
  await page.goto('./');
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.btn, .pref, .chip-btn, .menu-btn, .faq summary, .proj, .soc__link')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ el: el.className, h: el.getBoundingClientRect().height }))
      .filter((x) => x.h < 44));
  expect(small).toEqual([]);
});

test('menu do celular abre, trava o conteúdo e fecha', async ({ page }) => {
  test.skip(!isMobile(page), 'menu em tela cheia só no celular');
  await page.goto('./');
  const btn = page.locator('.menu-btn');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.nav__list a').first()).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('main')!.inert)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
});

test('filtro da trajetória esconde e mostra itens', async ({ page }) => {
  await page.goto('./');
  const dados = page.locator('.filter [data-type="dados"]');
  await dados.scrollIntoViewIfNeeded();
  await dados.click();
  await expect(page.locator('.tl[data-type="dados"]').first()).toBeHidden();
  await dados.click();
  await expect(page.locator('.tl[data-type="dados"]').first()).toBeVisible();
});

test('abre a página de um projeto e volta', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await page.locator('.proj').first().click();
  await expect(page).toHaveURL(/projetos\/gemeo-digital-de-bombas/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Gêmeo');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByRole('link', { name: /Todos os projetos/ }).click();
  await expect(page.locator('#projetos')).toBeAttached();
  expect(errors).toEqual([]);
});

test('links de contato: logos na sidebar (numa linha) e cartões no Contato com WhatsApp', async ({ page }) => {
  await page.goto('./');
  const hrefs = await page.locator('#contato .soc__link').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
  expect(hrefs.slice(0, 3)).toEqual(['https://github.com/TekhneDev', 'https://www.linkedin.com/in/carlamabraga/', 'mailto:tekhnedev@outlook.com']);
  expect(hrefs[3], 'WhatsApp com mensagem pronta').toMatch(/^https:\/\/wa\.me\/5561999556870\?text=Ol%C3%A1/);
  await expect(page.locator('#contato .soc__ico svg')).toHaveCount(4);
  await expect(page.locator('.soc--side .soc__link')).toHaveCount(3);
  // Nenhum cartão do Contato corta o texto (nome e @ cabem inteiros).
  const cut = await page.locator('#contato .soc__name, #contato .soc__handle').evaluateAll((els) =>
    els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  expect(cut).toEqual([]);
  // Desktop: as 3 pílulas da sidebar ficam na mesma linha (não empurram a coluna para baixo).
  if ((page.viewportSize()?.width ?? 0) >= 1100) {
    const tops = await page.locator('.soc--side .soc__link').evaluateAll((els) => els.map((a) => Math.round(a.getBoundingClientRect().top)));
    expect(new Set(tops).size, 'pílulas numa linha só').toBe(1);
  }
});

test('painel de calibração abre e fecha', async ({ page }) => {
  await page.goto('./');
  await page.waitForTimeout(2500);
  if (isMobile(page)) await page.locator('.menu-btn').click();
  await page.locator('.pref[data-pref="panel"]').click();
  await expect(page.locator('.calib')).toBeVisible();
  await page.locator('.calib__close').click();
  await expect(page.locator('.calib')).toBeHidden();
});

test('hero: retrato ao lado do texto quando cabe, acima dele quando não', async ({ page }) => {
  await page.goto('./');
  const vh = page.viewportSize()!.height;
  const r = await page.evaluate(() => {
    const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const hero = box('.hero'), photo = box('.hero__photo .photo__frame'), lede = box('.hero__lede');
    return { heroW: hero.width, photo: { top: photo.top, bottom: photo.bottom, left: photo.left, w: photo.width, h: photo.height }, lede: { top: lede.top, left: lede.left, right: lede.right } };
  });
  if (r.heroW >= 640) {
    // Lado a lado: foto à direita do texto (retrato quadrado) e o texto começa na primeira tela.
    expect(r.photo.left).toBeGreaterThanOrEqual(r.lede.right);
    expect(Math.abs(r.photo.h - r.photo.w)).toBeLessThanOrEqual(2);
    expect(r.lede.top).toBeLessThan(vh);
  } else {
    // Estreito: quadrado acima do texto, sem passar de ~40% da tela.
    expect(r.photo.bottom).toBeLessThanOrEqual(r.lede.top);
    expect(Math.abs(r.photo.h - r.photo.w)).toBeLessThanOrEqual(2);
    expect(r.photo.h).toBeLessThanOrEqual(vh * 0.4);
  }
});

test('depoimentos: faixa horizontal com destaques e navegação pelo "Em destaque"', async ({ page }) => {
  await page.goto('./');
  const hs = page.locator('[data-hs]');
  // 1 abertura + 1 painel por parágrafo + 1 painel final; destaques viram <mark>.
  await expect(hs.locator('[data-hs-panel]')).toHaveCount(10);
  await expect(hs.locator('mark.hl')).toHaveCount(15);
  await expect(hs.locator('.hs__chip')).toHaveCount(15);

  // A faixa não cria rolagem lateral na página.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  // Modo: presa no desktop com mouse e espaço; nativa (deslizar) no toque.
  const pinned = await hs.evaluate((el) => el.classList.contains('hs--pinned'));
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches || !matchMedia('(hover: hover)').matches);
  if (touch) expect(pinned).toBe(false);

  // Clicar num destaque leva ao painel certo (a barra mostra o autor e a parte).
  const chip = hs.locator('.hs__chip', { hasText: 'lado humano e colaborativo' });
  if (pinned) {
    // Como um usuário: roda do mouse até o fim da faixa presa (painel final).
    // (window.scrollTo briga com a rolagem suave; a roda passa pelo mesmo
    // caminho do visitante.)
    await page.waitForFunction(() => document.querySelector('[data-hs]')!.parentElement!.classList.contains('pin-spacer'));
    await hs.scrollIntoViewIfNeeded();
    const vp = page.viewportSize()!;
    await page.mouse.move(vp.width / 2, vp.height / 2);
    const label = hs.locator('[data-hs-label]');
    for (let i = 0; i < 60 && (await label.textContent()) !== 'Em destaque'; i++) {
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(150);
    }
    await expect(label).toHaveText('Em destaque', { timeout: 4000 });
  } else {
    await hs.scrollIntoViewIfNeeded();
    await hs.locator('[data-hs-viewport]').evaluate((v) => v.scrollTo({ left: v.scrollWidth, behavior: 'instant' }));
  }
  // Pelo teclado (foco + Enter): no modo preso a faixa se move com a página,
  // então o clique do Playwright esperaria o chip "parar" para sempre.
  await chip.focus();
  await page.keyboard.press('Enter');
  await expect(hs.locator('[data-hs-label]')).toHaveText('G. J. Oliveira · 3/3', { timeout: 6000 });
  // O painel de destino fica visível dentro da faixa.
  const visible = await page.evaluate(() => {
    const v = document.querySelector('[data-hs-viewport]')!.getBoundingClientRect();
    const p = document.getElementById('hs-g-j-oliveira-3')!.getBoundingClientRect();
    const cx = p.left + p.width / 2;
    return cx > v.left && cx < v.right;
  });
  expect(visible).toBe(true);
});

/* -------------------------------------------------------------------------
   Reveals: conteúdo animado na entrada NUNCA pode ficar invisível.
   Bug real (dez/2026): a descrição da trajetória às vezes não aparecia.
   gsap.from() lia a opacidade no meio de uma animação CSS e guardava 0 como
   valor final. Repete os jeitos de chegar à seção que disparavam o bug.
   ------------------------------------------------------------------------- */
const hiddenReveals = (page: Page) => page.evaluate(() => {
  const vh = window.innerHeight;
  const els = [
    ...document.querySelectorAll<HTMLElement>('[data-reveal]'),
    ...[...document.querySelectorAll<HTMLElement>('[data-reveal-group]')].flatMap((g) => [...g.children] as HTMLElement[]),
  ];
  return els
    .filter((el) => el.offsetParent !== null)
    .map((el) => ({ el: el.className, top: Math.round(el.getBoundingClientRect().top), op: getComputedStyle(el).opacity }))
    .filter((x) => x.top < vh * 0.8 && x.top > -200 && parseFloat(x.op) < 0.99);
});

for (const how of ['salto imediato', 'link âncora', 'recarregar mais abaixo']) {
  test(`trajetória: descrições aparecem (${how})`, async ({ page }) => {
    await page.goto('./');
    if (how === 'link âncora') {
      await page.waitForTimeout(1200);
      await page.evaluate(() => document.querySelector<HTMLElement>('a[href$="#trajetoria"]')?.click());
    } else if (how === 'recarregar mais abaixo') {
      await page.evaluate(() => document.querySelector('#contato')?.scrollIntoView());
      await page.waitForTimeout(800);
      await page.reload();
      await page.evaluate(() => document.querySelector('#trajetoria')?.scrollIntoView());
    } else {
      await page.evaluate(() => document.querySelector('#trajetoria')?.scrollIntoView());
    }
    await page.waitForTimeout(3500);
    const first = page.locator('.timeline .tl').first();
    await expect(first.locator('.tl__body p')).toBeVisible();
    expect(await first.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await hiddenReveals(page)).toEqual([]);
  });
}

test('reveals: nenhuma seção fica invisível ao percorrer a página inteira', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./');
  const ids = await page.evaluate(() => [...document.querySelectorAll('main section[id]')].map((s) => s.id));
  for (const id of ids) {
    await page.evaluate((i) => document.getElementById(i)?.scrollIntoView(), id);
    await page.waitForTimeout(2200);
    expect(await hiddenReveals(page), `seção #${id}`).toEqual([]);
  }
});

test('código: animações de entrada usam fromTo (nunca gsap.from)', async ({}, info) => {
  test.skip(info.project.name !== 'notebook-1366', 'checagem de código: roda uma vez só');
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../src/scripts/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
    const code = readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code, `${f}: use fromTo com valor final explícito`).not.toMatch(/(gsap|\))\s*\.from\(/);
  }
});
