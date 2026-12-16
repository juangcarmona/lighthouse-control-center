import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium, request } from '@playwright/test';

const origin = process.argv[2];
const output = process.argv[3];
if (!origin || !output) throw new Error('Usage: node capture-host-access-failure.mjs https://127.0.0.1:PORT OUTPUT_DIR');
const base = new URL(origin);
assert.equal(base.protocol, 'https:', 'Review host must use HTTPS');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'Review host must be loopback only');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const assets = [];
const screenshots = [];
const api = await request.newContext({ ignoreHTTPSErrors: true, timeout: 10000 });
const htmlResponse = await api.get(new URL('/workspace?view=board', base).href);
assert.equal(htmlResponse.status(), 401);
assert.match(htmlResponse.headers()['content-type'] ?? '', /^text\/html; charset=utf-8$/);
const html = await htmlResponse.text();
for (const expected of ['Sign in required', 'Protected workspace data requires a current owner session', 'href="/"', 'src="/lighthouse.svg"', 'href="/favicon.ico"', 'href="/apple-touch-icon.png"']) assert.ok(html.includes(expected), `Expected access-failure HTML to include ${expected}`);
assert.doesNotMatch(html, /\/api\//);
const hash = value => createHash('sha256').update(value).digest('hex');
try {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  await context.route('**/*', route => {
    const requestUrl = new URL(route.request().url());
    if (requestUrl.origin !== base.origin) return route.abort('blockedbyclient');
    return route.continue();
  });
  const page = await context.newPage();
  const response = await page.goto(new URL('/workspace?view=board', base).href);
  assert.equal(response.status(), 401);
  const policy = response.headers()['content-security-policy'] ?? '';
  assert.ok(policy.split(';').some(directive => directive.trim() === "manifest-src 'self'"), 'Supported host CSP must permit its same-origin manifest');
  const cdp = await context.newCDPSession(page);
  try {
    const manifestLoaded = page.waitForResponse(response => new URL(response.url()).pathname === '/site.webmanifest');
    const { url: manifestUrl, data: manifestData, errors: manifestErrors } = await cdp.send('Page.getAppManifest');
    const manifestResponse = await manifestLoaded;
    assert.equal(manifestUrl, new URL('/site.webmanifest', base).href);
    assert.ok(manifestData?.includes('"name"'), 'Chromium must parse the served web app manifest');
    assert.deepEqual(manifestErrors, []);
    assert.equal(manifestResponse.status(), 200);
    assert.equal(manifestResponse.headers()['content-type'], 'application/manifest+json');

    const deniedUrl = new URL('/workspace?view=manifest-csp-deny', base).href;
    await context.route(deniedUrl, route => route.fulfill({ status: 401,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" },
      body: html }));
    const deniedPage = await context.newPage();
    const deniedRequests = [];
    deniedPage.on('request', request => { if (new URL(request.url()).pathname === '/site.webmanifest') deniedRequests.push(request.url()); });
    await deniedPage.goto(deniedUrl);
    const deniedCdp = await context.newCDPSession(deniedPage);
    try {
      const deniedManifest = await deniedCdp.send('Page.getAppManifest');
      assert.equal(deniedManifest.url, '');
      assert.equal(deniedManifest.data ?? '', '');
      assert.deepEqual(deniedRequests, [], 'Without manifest-src, default-src none must block manifest retrieval');
    } finally { await deniedCdp.detach(); await deniedPage.close(); }
  } finally { await cdp.detach(); }
  await page.locator('img.brand-mark').evaluate(image => image.decode());
  assert.equal(await page.locator('h1').innerText(), 'Sign in required');
  assert.equal(await page.locator('.access-failure').count(), 1);
  for (const [path, type] of [['/favicon.ico', 'image/x-icon'], ['/apple-touch-icon.png', 'image/png']]) {
    const asset = await page.request.get(new URL(path, base).href);
    assert.equal(asset.status(), 200);
    assert.equal(asset.headers()['content-type'], type);
    const bytes = await asset.body();
    assets.push({ path, status: asset.status(), contentType: asset.headers()['content-type'], byteLength: bytes.length, sha256: hash(bytes) });
  }
  for (const theme of ['light', 'dark']) {
    for (const [label, viewport] of [['desktop', { width: 1280, height: 900 }], ['narrow', { width: 390, height: 844 }]]) {
      await page.setViewportSize(viewport);
      await page.locator('html').evaluate((element, value) => element.dataset.lhTheme = value, theme);
      await page.waitForTimeout(100);
      const layout = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
      assert.ok(layout.scrollWidth <= layout.width, `${theme}/${label} access-failure view overflows horizontally`);
      const file = `${theme}-${label}-access-failure.png`;
      await page.screenshot({ path: `${output}/${file}`, fullPage: true });
      screenshots.push({ file, theme, viewport, layout, sha256: hash(await readFile(`${output}/${file}`)) });
    }
  }
  await writeFile(`${output}/host-access-failure.json`, JSON.stringify({ status: 'passed', origin: base.origin, route: '/workspace?view=board', responseStatus: response.status(), contentType: response.headers()['content-type'], htmlSha256: hash(html), requestOrigins: [base.origin], assets, screenshots, visualAcceptance: 'pending maintainer' }, null, 2));
  console.log('Actual loopback-host access-failure page and four theme/viewport previews passed.');
} finally {
  await api.dispose();
  await browser.close();
}
