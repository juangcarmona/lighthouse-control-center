import { chromium } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';

// Run from the repository root with its approved Node 24 toolchain.
const output = 'docs/delivery/evidence/issue-55/idea-refresh-2026-12-14/screenshots';
const assets = new Map([
  ['/workspace/ideas', ['src/web/public/ideas.html', 'text/html']],
  ['/ideas.js', ['src/web/public/ideas.js', 'text/javascript']],
  ['/ideas.css', ['src/web/public/ideas.css', 'text/css']],
  ['/workspace-ui.js', ['src/web/public/workspace-ui.js', 'text/javascript']],
  ['/read-projection-cache.js', ['src/web/public/read-projection-cache.js', 'text/javascript']],
  ['/tokens.css', ['node_modules/@juangcarmona/lighthouse-ui/tokens.css', 'text/css']],
  ['/app.css', ['src/web/public/app.css', 'text/css']],
  ['/lighthouse.svg', ['src/web/public/lighthouse.svg', 'image/svg+xml']],
]);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1280, 390]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    let ideas = [];
    await page.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (assets.has(url.pathname)) {
        const [file, contentType] = assets.get(url.pathname);
        return route.fulfill({ body: await readFile(file), contentType });
      }
      if (url.pathname === '/api/session') return route.fulfill({ json: {
        authenticated: true, displayName: 'Fixture operator', dataScope: 'idea-fixture',
        idleDeadline: new Date(Date.now() + 60_000).toISOString(),
        absoluteDeadline: new Date(Date.now() + 60_000).toISOString(),
      } });
      if (url.pathname === '/api/connections/github') return route.fulfill({ json: {
        state: 'linked', login: 'verified-user', userId: 71, dataScope: 'idea-fixture', repositories: [],
      } });
      if (url.pathname === '/api/controls/csrf') return route.fulfill({ json: { token: 'fixture-csrf' } });
      if (url.pathname === '/api/ideas' && request.method() === 'GET') return route.fulfill({ json: {
        availability: 'available', ideas, repositories: ['example/repository'],
      } });
      if (url.pathname === '/api/ideas' && request.method() === 'POST') {
        const input = request.postDataJSON();
        if (input.operation === 'save') {
          ideas = [{ ...input, id: input.id ?? 'a'.repeat(32), revision: 1, state: 'draft' }];
          return route.fulfill({ json: { availability: 'available', ideas, repositories: ['example/repository'] } });
        }
        if (input.operation === 'review') {
          ideas = ideas.map(idea => ({ ...idea, state: 'reviewed', revision: idea.revision + 1 }));
          return route.fulfill({ json: {
            availability: 'available', ideas, repositories: ['example/repository'],
            related: [{ number: 9, title: 'Related issue', equivalent: false }],
            preview: '## Intended outcome\\n\\nRetain literal text\\n\\n## Scope\\n\\nA bounded change',
            actingUser: 'verified-user',
            reason: 'Nothing has been sent. Inspect candidates and exact content before confirming creation.',
          } });
        }
      }
      return route.fulfill({ status: 404, json: { error: 'fixture route not configured' } });
    });
    await page.goto('http://127.0.0.1:5171/workspace/ideas');
    await page.getByRole('button', { name: `${theme[0].toUpperCase() + theme.slice(1)} appearance`, exact: true }).click();
    await page.getByLabel('Title', { exact: true }).fill('Useful idea');
    await page.getByLabel('Repository', { exact: true }).selectOption('example/repository');
    await page.getByLabel('Intended outcome', { exact: true }).fill('Retain <script>literal text</script>');
    await page.getByLabel('Scope', { exact: true }).fill('A bounded change');
    await page.getByRole('button', { name: 'Save draft', exact: true }).click();
    await page.getByRole('button', { name: 'Review creation', exact: true }).click();
    await page.locator('#idea-review-panel').waitFor({ state: 'visible' });
    await page.evaluate(() => new Promise(resolve => {
      window.scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    }));
    const scroll = await page.evaluate(() => ({ x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, docHeight: document.documentElement.scrollHeight }));
    const screenshot = `${output}/ideas-review-corrected-${width}-${theme}.png`;
    await page.screenshot({ path: screenshot, fullPage: true });
    console.log(JSON.stringify({ screenshot, scroll }));
    await page.close();
  }
} finally {
  await browser.close();
}
