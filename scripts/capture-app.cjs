// Captures user-guide screenshots from the Orqis desktop app.
//
// The app runs with its own sample data: no engine, no models, and throwaway settings,
// so no personal conversations or files can appear in a screenshot.
// For each shot it also records where the highlighted controls are, as percentages,
// so the website can draw numbered markers over the image.
//
// Usage (from this folder, after `npm run build` in the Orqis app's apps/desktop):
//   node scripts/capture-app.cjs [path-to-orqis-repo]        capture all shots
//   node scripts/capture-app.cjs [path] --probe               print each page's text and buttons
//
// Output: src/assets/guide/<name>.png and src/data/guide-shots.json

const path = require('node:path');
const fs = require('node:fs');

const webDir = path.resolve(__dirname, '..');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const probe = process.argv.includes('--probe');
const appRepo = path.resolve(args[0] || process.env.ORQIS_REPO || path.join(webDir, '..', 'Orquis'));
const desktop = path.join(appRepo, 'apps', 'desktop');

// Relaunch this file inside Electron.
if (!process.versions.electron) {
  const { spawnSync } = require('node:child_process');
  const electron = require(path.join(desktop, 'node_modules', 'electron'));
  const env = { ...process.env, ORQIS_REPO: appRepo };
  delete env.ELECTRON_RUN_AS_NODE;
  const r = spawnSync(electron, [__filename, ...process.argv.slice(2)], { env, stdio: 'inherit', windowsHide: true });
  if (r.error) console.error(r.error);
  process.exit(r.status ?? 1);
}

const { app, globalShortcut, nativeTheme } = require('electron');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');

const scratch = mkdtempSync(path.join(tmpdir(), 'orqis-guide-'));
app.setName('Orqis guide capture');
app.setPath('userData', scratch);
process.env.ORQIS_NO_BACKEND = '1';
// The app's default port, which its content security policy allows. The capture refuses to run
// if an engine is listening there, so real conversations can never end up in a screenshot.
process.env.ORQIS_BACKEND_PORT = '8765';
process.env.ORQIS_DATA_DIR = path.join(scratch, 'data');
delete process.env.ELECTRON_RENDERER_URL;
globalShortcut.register = () => false;
nativeTheme.themeSource = 'light';

const WIDTH = 1280;
const HEIGHT = 800;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Each shot: open a sidebar page, optionally run steps, then mark controls.
// A mark finds an element by its visible text or aria-label (`find`), optionally inside `within`.
const shots = require(path.join(__dirname, 'guide-shots.config.cjs'));

const timeout = setTimeout(() => {
  console.error('Capture timed out');
  app.exit(1);
}, 180000);

let started = false;
app.on('browser-window-created', (_e, win) => {
  if (started) return; // ignore the assistant overlay window
  started = true;
  win.show = () => {};
  win.showInactive = () => {};
  win.webContents.on('console-message', (e) => {
    const level = e.level ?? '';
    if (probe && /error/i.test(String(level))) console.log('  [console]', String(e.message).slice(0, 400));
  });
  win.webContents.once('did-finish-load', () => run(win).catch((err) => {
    console.error(err);
    app.exit(1);
  }));
});

async function engineRunning() {
  try {
    await fetch('http://127.0.0.1:8765/', { signal: AbortSignal.timeout(1500) });
    return true;
  } catch {
    return false;
  }
}

async function run(win) {
  if (await engineRunning()) {
    console.error('An Orqis engine is running on port 8765. Stop it first, so screenshots only show sample data.');
    app.exit(1);
    return;
  }
  win.setContentSize(WIDTH, HEIGHT);
  const js = (code) => win.webContents.executeJavaScript(code, true);

  // Wait for the sidebar.
  for (let i = 0; i < 60; i++) {
    if (await js(`document.querySelectorAll('nav button').length > 0`)) break;
    await sleep(100);
  }
  // Light theme, no animations, no "Demo data" badge (screenshots show sample content anyway).
  await js(`(() => {
    const s = document.createElement('style');
    s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
    document.head.append(s);
  })()`);

  const helpers = `
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const textOf = (el) => (el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.innerText || el.textContent || '').trim().replace(/\\s+/g, ' ');
    const findEl = (query, within) => {
      const root = within ? findEl(within) : document;
      if (!root) return null;
      if (query.startsWith('css:')) return [...root.querySelectorAll(query.slice(4))].find(visible) || null;
      const exact = query.startsWith('=');
      const q = (exact ? query.slice(1) : query).toLowerCase();
      const all = [...root.querySelectorAll('button,a,[role=button],[role=tab],[role=switch],[role=combobox],input,textarea,select,label,h1,h2,h3,h4,p,span,div,li,section')].filter(visible);
      const match = (el) => { const t = textOf(el).toLowerCase(); return exact ? t === q : t.includes(q); };
      // Prefer the smallest matching element, so "Send" finds the button, not the page.
      return all.filter(match).sort((a, b) => {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return ra.width * ra.height - rb.width * rb.height;
      })[0] || null;
    };
  `;

  // Hide the engine-offline status, which only appears because the capture runs without an engine.
  const hideDemoBadge = `(() => {
    document.querySelectorAll('body *').forEach((el) => {
      const t = (el.textContent || '').trim().replace(/\\s+/g, ' ');
      if (/^(demo data|connecting(…|\\.\\.\\.)?|engine offline · demo data)$/i.test(t)) el.style.visibility = 'hidden';
    });
  })()`;

  const scrollTop = `document.querySelectorAll('*').forEach((el) => { if (el.scrollTop) el.scrollTop = 0; })`;

  const openPage = async (label) => {
    const find = `[...document.querySelectorAll('nav button, aside button, button')].find((x) => (x.textContent.trim() === ${JSON.stringify(label)} || x.getAttribute('aria-label') === ${JSON.stringify(label)}))`;
    let ok = await js(`(() => { const b = ${find}; b?.click(); return !!b; })()`);
    if (!ok) {
      // Pages under the collapsible "Studio" group.
      await js(`(() => { const g = [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Studio'); g?.click(); })()`);
      await sleep(300);
      ok = await js(`(() => { const b = ${find}; b?.click(); return !!b; })()`);
    }
    if (!ok) throw new Error(`No sidebar item "${label}"`);
    await sleep(700);
    await js(scrollTop);
    await sleep(150);
  };

  if (probe) {
    await js(`(() => { const g = [...document.querySelectorAll('nav button')].find((x) => x.textContent.trim() === 'Studio'); g?.click(); })()`);
    await sleep(300);
    const nav = (await js(`[...document.querySelectorAll('nav button')].map((b) => b.textContent.trim())`)).filter((l) => l !== 'Studio');
    const extra = await js(`[...document.querySelectorAll('button')].filter((b) => !b.closest('nav') && !b.closest('main')).map((b) => b.getAttribute('aria-label') || b.textContent.trim()).filter(Boolean)`);
    console.log('OUTSIDE NAV:', extra.join(' | '));
    nav.push('Settings');
    for (const bad of ['Orchestration', 'Resources']) nav.splice(nav.indexOf(bad), 1); // crash without an engine
    console.log('NAV:', nav.join(' | '));
    for (const label of nav.filter(Boolean)) {
      await openPage(label);
      const info = await js(`(() => {
        const main = document.querySelector('main') || document.body;
        const btns = [...main.querySelectorAll('button,[role=tab],input,textarea,select')]
          .map((b) => (b.getAttribute('aria-label') || b.innerText || b.placeholder || b.value || '').trim().replace(/\\s+/g,' '))
          .filter(Boolean);
        return { text: main.innerText.replace(/\\n+/g, ' / ').slice(0, 900), controls: [...new Set(btns)].slice(0, 60) };
      })()`);
      console.log(`\n=== ${label}\nTEXT: ${info.text}\nCONTROLS: ${info.controls.join(' | ')}`);
    }
    clearTimeout(timeout);
    app.exit(0);
    return;
  }

  const outDir = path.join(webDir, 'src', 'assets', 'guide');
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = {};

  for (const shot of shots) {
    await openPage(shot.page);
    for (const step of shot.steps || []) {
      if (step.click) {
        // Click, then (if `expect` is given) retry until that text is visible.
        let done = false;
        for (let attempt = 0; attempt < 4 && !done; attempt++) {
          const ok = await js(`(() => { ${helpers} const el = findEl(${JSON.stringify(step.click)}, ${JSON.stringify(step.within || null)}); el?.click(); return !!el; })()`);
          if (!ok) console.warn(`  [${shot.name}] could not click "${step.click}"`);
          await sleep(step.wait ?? 500);
          done = !step.expect || (await js(`(() => { ${helpers} return !!findEl(${JSON.stringify(step.expect)}); })()`));
        }
        if (!done) console.warn(`  [${shot.name}] "${step.expect}" did not appear after clicking "${step.click}"`);
        continue;
      }
      if (step.type) {
        await js(`(() => { ${helpers}
          const el = findEl(${JSON.stringify(step.into)});
          if (!el) return false;
          const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(step.type)});
          el.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        })()`);
      }
      if (step.scroll) await js(`(() => { ${helpers} findEl(${JSON.stringify(step.scroll)})?.scrollIntoView({ block: 'center' }); })()`);
      await sleep(step.wait ?? 500);
    }
    for (const q of shot.hide || []) {
      await js(`(() => { ${helpers}
        const el = findEl(${JSON.stringify(q)});
        if (el) (el.closest('section,[class*="rounded"]') || el).style.display = 'none';
      })()`);
    }
    await js(hideDemoBadge);
    await sleep(250);

    const marks = [];
    for (const [i, m] of (shot.marks || []).entries()) {
      const rect = await js(`(() => { ${helpers}
        const el = findEl(${JSON.stringify(m.find)}, ${JSON.stringify(m.within || null)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left / innerWidth, y: r.top / innerHeight, w: r.width / innerWidth, h: r.height / innerHeight };
      })()`);
      if (!rect) {
        console.warn(`  [${shot.name}] mark ${i + 1} not found: "${m.find}"`);
        continue;
      }
      if (rect.y < 0 || rect.y + rect.h / 2 > 1 || rect.x < 0 || rect.x > 1) {
        console.warn(`  [${shot.name}] mark ${i + 1} is off-screen: "${m.find}"`);
        continue;
      }
      const round = (v) => Math.round(v * 10000) / 100; // percent, 2 decimals
      marks.push({ n: marks.length + 1, label: m.label, ...(m.side ? { side: m.side } : {}), x: round(rect.x), y: round(rect.y), w: round(rect.w), h: round(rect.h) });
    }

    const image = await win.webContents.capturePage();
    const file = path.join(outDir, `${shot.name}.png`);
    fs.writeFileSync(file, image.resize({ width: WIDTH }).toPNG());
    manifest[shot.name] = { page: shot.page, alt: shot.alt, marks };
    console.log(`  ${shot.name}.png  (${marks.length} marks)`);

    for (const step of shot.after || []) {
      if (step.key === 'Escape') win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' });
      await sleep(300);
    }
  }

  fs.writeFileSync(path.join(webDir, 'src', 'data', 'guide-shots.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Saved ${shots.length} screenshots to src/assets/guide/`);
  clearTimeout(timeout);
  app.exit(0);
}

require(path.join(desktop, 'out', 'main', 'index.js'));
