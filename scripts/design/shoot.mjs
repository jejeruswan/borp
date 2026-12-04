// Screenshots of the app in Expo web at iPhone size, for design passes (.claude/agents/design-polish.md).
// Local dev tool: needs `npx expo start --web` on :8081 and Playwright's Chromium. Not part of the app.
//
// node scripts/design/shoot.mjs <steps…>   (shots land in SHOTS_DIR, default /tmp/borp-shots)
//   name=/route[@scrollY]   go to a route (optional scroll), then screenshot as name.png
//   name=                   screenshot the current screen
//   bonnie                  switch to Bonnie (BORP admin) via Settings first
//   tab:Review              tap a dock tab          click:Text   tap the last visible text containing it
//   exact:Text              tap exact text          label:Name   tap by accessibility label
//   clickall:Text           tap every match         tapat:x,y    tap a point     type:words   type
//   wait:ms                 back                    nav:/route   change the URL without reloading
//   drag:x1,y1,x2,y2        press, move and release (a swipe)
// Query params don't survive a cold deep link on web: reach those screens by tapping through.
//
// Never hangs: each step gives up after 20 s and the whole run after SHOT_TIMEOUT seconds (default 120), exiting
// with code 2 and the step it was on. (Without these, a stuck page left design passes waiting 15–60 minutes.)
import { createRequire } from 'module';
import { existsSync, mkdirSync, readdirSync } from 'fs';
import { homedir } from 'os';

// Playwright from npx's cache unless PLAYWRIGHT_DIR points elsewhere
function findPlaywright() {
  if (process.env.PLAYWRIGHT_DIR) return process.env.PLAYWRIGHT_DIR;
  const npx = `${homedir()}/.npm/_npx`;
  for (const d of existsSync(npx) ? readdirSync(npx) : []) if (existsSync(`${npx}/${d}/node_modules/playwright`)) return `${npx}/${d}/node_modules/`;
  throw new Error('Playwright not found: run `npx playwright --version` once, or set PLAYWRIGHT_DIR');
}
// The newest headless Chromium Playwright has downloaded, unless CHROME points elsewhere
function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = `${homedir()}/Library/Caches/ms-playwright`;
  const dirs = (existsSync(cache) ? readdirSync(cache) : []).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse();
  for (const d of dirs) {
    const exe = `${cache}/${d}/chrome-headless-shell-mac-arm64/chrome-headless-shell`;
    if (existsSync(exe)) return exe;
  }
  return undefined; // let Playwright use its own
}
const RUN_LIMIT = Number(process.env.SHOT_TIMEOUT ?? 120) * 1000;
let current = 'starting the browser';
const watchdog = setTimeout(() => {
  console.log(`TIMEOUT after ${RUN_LIMIT / 1000}s while ${current}`);
  process.exit(2);
}, RUN_LIMIT);
const require = createRequire(findPlaywright());
const { chromium } = require('playwright');
const OUT = (process.env.SHOTS_DIR ?? '/tmp/borp-shots').replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const base = 'http://localhost:8081';
// A fake microphone (a steady tone), so voice notes can be recorded and shot
const browser = await chromium.launch({ executablePath: findChrome(), args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 });
await page.context().grantPermissions(['microphone'], { origin: 'http://localhost:8081' });
page.setDefaultTimeout(20_000);
page.setDefaultNavigationTimeout(30_000);
await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#error-toast{display:none!important}'; document.head.appendChild(st); }));
page.on('pageerror', e => console.log('PAGEERROR', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
const args = process.argv.slice(2);
async function asBonnie() {
  await page.goto(base + '/account/settings', { waitUntil: 'load' });
  await page.getByText('Switch to Bonnie').click();
  await page.waitForTimeout(1200);
  const deny = page.getByText('Don’t Allow');
  if (await deny.count()) { await deny.first().click(); await page.waitForTimeout(500); }
}
for (const a of args) {
  current = `step "${a}"`;
  if (a === 'bonnie') { await asBonnie(); continue; }
  if (a.startsWith('tab:')) { await page.getByRole('tab', { name: a.slice(4) }).click(); await page.waitForTimeout(900); continue; }
  if (a.startsWith('label:')) { await page.getByLabel(a.slice(6), { exact: false }).first().click(); await page.waitForTimeout(900); continue; }
  if (a.startsWith('tapat:')) { const [x, y] = a.slice(6).split(',').map(Number); await page.mouse.click(x, y); await page.waitForTimeout(600); continue; }
  if (a.startsWith('drag:')) { const [x1, y1, x2, y2] = a.slice(5).split(',').map(Number); await page.mouse.move(x1, y1); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(x1 + ((x2 - x1) * i) / 12, y1 + ((y2 - y1) * i) / 12); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); continue; }
  if (a.startsWith('type:')) { await page.keyboard.type(a.slice(5)); await page.waitForTimeout(400); continue; }
  if (a.startsWith('exact:')) { await page.getByText(a.slice(6), { exact: true }).filter({ visible: true }).last().click(); await page.waitForTimeout(500); continue; }
  if (a.startsWith('clickall:')) { const l = page.getByText(a.slice(9), { exact: true }).filter({ visible: true }); const n = await l.count(); for (let i = 0; i < n; i++) { await l.nth(i).click(); await page.waitForTimeout(300); } continue; }
  if (a.startsWith('wait:')) { await page.waitForTimeout(Number(a.slice(5))); continue; }
  if (a.startsWith('back')) { await page.goBack(); await page.waitForTimeout(900); continue; }
  if (a.startsWith('click:')) { await page.getByText(a.slice(6), { exact: false }).filter({ visible: true }).last().click(); await page.waitForTimeout(900); continue; }
  if (a.startsWith('nav:')) { await page.evaluate(u => window.history.pushState({}, '', u), a.slice(4)); continue; }
  const [name, rest] = a.split('=');
  const [url, scroll] = rest.split('@');
  if (url) await page.goto(base + url, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  if (scroll) { await page.mouse.move(200, 400); await page.mouse.wheel(0, Number(scroll)); await page.waitForTimeout(700); }
  await page.screenshot({ path: OUT + name + '.png' });
  console.log('shot', OUT + name + '.png');
}
await browser.close();
clearTimeout(watchdog);
