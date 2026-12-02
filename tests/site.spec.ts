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
    [...document.querySelectorAll<HTMLElement>('.btn, .pref, .chip-btn, .menu-btn, .faq summary, .proj')]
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
