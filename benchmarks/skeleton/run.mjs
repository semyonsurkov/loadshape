import { gzipSync } from 'node:zlib';
import { buildSync, version } from 'esbuild';
import { chromium, firefox, webkit } from 'playwright';

const entries = {
  block: `import * as Skeleton from '../../packages/loadshape/dist/skeleton/index.js';import '../../packages/loadshape/dist/skeleton.css';const S = Skeleton.Block;`,
  skeleton: `import * as Skeleton from '../../packages/loadshape/dist/skeleton/index.js';import '../../packages/loadshape/dist/skeleton.css';const S = Skeleton.Root;`,
  local: `import {Skeleton} from '../../packages/loadshape/dist/index.js';import '../../packages/loadshape/dist/styles.css';const S = Skeleton.Root;`,
  published: `import {Skeleton} from 'loadshape';import 'loadshape/styles.css';const S = Skeleton.Root;`,
  auto: `import {AutoSkeleton as S} from 'auto-skeleton-react';`,
  shimmer: `import {Shimmer as S} from '@shimmer-from-structure/react';`,
  manual: `import 'react-loading-skeleton/dist/skeleton.css';import S from 'react-loading-skeleton';`,
};
const warmup = 5;
const samples = 30;
const readinessProbes = 5;
const overlayResetMs = 350;
const readinessTimeoutMs = 1500;
const motionWindowMs = 3500;
const startupGapThresholdMs = 25;
const startupFrames = Number(process.env.STARTUP_FRAMES ?? 2);
if (![2, 7].includes(startupFrames)) throw new Error('STARTUP_FRAMES must be 2 or 7');

function bundle(name, measureSize) {
  const source =
    entries[name] +
    (measureSize
      ? 'export default S'
      : `import {mount} from './mount.jsx';mount(S,${name === 'manual'})`);
  return buildSync({
    stdin: { contents: source, loader: 'jsx', resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    write: false,
    jsx: 'automatic',
    outfile: 'app.js',
    external: measureSize ? ['react', 'react-dom'] : [],
    format: measureSize ? 'esm' : 'iife',
    alias: measureSize
      ? {}
      : { react: './node_modules/react', 'react-dom': './node_modules/react-dom' },
    define: { 'process.env.NODE_ENV': '"production"' },
  }).outputFiles;
}

async function probeOnce(page, name, count, table) {
  return page.evaluate(
    async ([name, count, table, resetMs, timeoutMs]) => {
      const main = document.querySelector('main');
      const frame = () => new Promise(requestAnimationFrame);
      window.draw(false, count, table);
      const reset = performance.now() + resetMs;
      while (performance.now() < reset) await frame();
      const geometry = () =>
        Array.from(main.querySelectorAll('h3,p,td'))
          .slice(0, count * 2)
          .map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y, width, height];
          });
      const before = geometry();
      await frame();
      const start = performance.now();
      window.draw(true, count, table);
      for (let i = 0; performance.now() - start < timeoutMs; i++) {
        const field = main.querySelector('h3,td');
        const style = getComputedStyle(field);
        let hidden =
          style.webkitTextFillColor === 'rgba(0, 0, 0, 0)' ||
          !field.textContent.includes('Profile name');
        for (let el = field; el && el !== main; el = el.parentElement) {
          const s = getComputedStyle(el);
          if (s.opacity === '0' || s.visibility === 'hidden') hidden = true;
        }
        const bar =
          name === 'manual'
            ? main.querySelector('.react-loading-skeleton')
            : name === 'auto'
              ? main.querySelector(
                  '.auto-skeleton-fade + .auto-skeleton-fade [style*="background"]',
                )
              : name === 'shimmer'
                ? main.querySelector('.shimmer-measure-container + div > div')
                : style.textDecorationLine.includes('underline') &&
                  style.textDecorationColor !== 'rgba(0, 0, 0, 0)' &&
                  field;
        const box = bar && bar.getBoundingClientRect();
        if (box?.width && box.height && hidden) {
          const readyMs = Math.round(performance.now() - start);
          await frame();
          return {
            readyMs,
            readyFrame: i,
            fieldsStable: JSON.stringify(before) === JSON.stringify(geometry()),
          };
        }
        await frame();
      }
      return {
        readyMs: null,
        readyFrame: null,
        fieldsStable: JSON.stringify(before) === JSON.stringify(geometry()),
      };
    },
    [name, count, table, overlayResetMs, readinessTimeoutMs],
  );
}

async function probe(page, name, count, table) {
  const runs = [];
  for (let i = 0; i < readinessProbes; i++) runs.push(await probeOnce(page, name, count, table));
  const missing = runs.filter((run) => run.readyMs === null).length;
  const median = runs.sort((a, b) => a.readyMs - b.readyMs)[Math.floor((runs.length - 1) / 2)];
  return {
    readyMs: missing ? null : median.readyMs,
    readyFrame: missing ? null : median.readyFrame,
    missing,
    fieldsStable: runs.every((run) => run.fieldsStable),
  };
}

async function sampleMotion(page, name) {
  return page.evaluate(
    async ([duration, name]) => {
      const [selector, property, pseudo] = {
        auto: ['.auto-skeleton-fade + .auto-skeleton-fade [style*="skeleton-pulse"]', 'opacity'],
        shimmer: ['.shimmer-measure-container + div > div > div', 'transform'],
        manual: ['.react-loading-skeleton', 'transform', '::after'],
      }[name] ?? ['h3,td', 'maskPosition'];
      const style = getComputedStyle(document.querySelector(selector), pseudo);
      const frame = () => new Promise(requestAnimationFrame);
      const start = await frame();
      let last = start;
      let previous = style[property];
      const gaps = [];
      for (;;) {
        const now = await frame();
        const current = style[property];
        if (previous !== current) {
          gaps.push(now - last);
          last = now;
          previous = current;
        }
        if (now - start >= duration) {
          gaps.sort((a, b) => a - b);
          return {
            property,
            updatesPerSecond: Math.round((1000 * gaps.length) / (now - start)),
            updateGapP95Ms: gaps[Math.ceil(gaps.length * 0.95) - 1]?.toFixed(2),
            updateGapMaxMs: gaps.at(-1)?.toFixed(2),
          };
        }
      }
    },
    [motionWindowMs * 2, name],
  );
}

async function measure(page, session, count, table) {
  const render = (loading) =>
    page.evaluate(
      ([active, size, grid, frames]) =>
        new Promise((resolve, reject) => {
          requestAnimationFrame(() => {
            const start = performance.now();
            try {
              window.draw(active, size, grid);
            } catch (error) {
              reject(error);
              return;
            }
            const height = document.querySelector('main').offsetHeight;
            const sync = performance.now() - start;
            let last = start;
            let maxGap = 0;
            let remaining = active ? frames : 2;
            function frame() {
              const now = performance.now();
              maxGap = Math.max(maxGap, now - last);
              last = now;
              if (--remaining) requestAnimationFrame(frame);
              else resolve({ sync, height, maxGap });
            }
            requestAnimationFrame(frame);
          });
        }),
      [loading, count, table, startupFrames],
    );
  const metricsSnapshot = async () => {
    const { metrics } = await session.send('Performance.getMetrics');
    return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
  };
  const times = [];
  const sync = [];
  const startupGaps = [];
  for (let i = 0; i < warmup + samples; i++) {
    const ready = await render(false);
    const start = session && (await metricsSnapshot());
    const loading = await render(true);
    if (ready.height !== loading.height)
      throw new Error(`Height ${ready.height} -> ${loading.height}`);
    if (i >= warmup) {
      if (session) times.push(((await metricsSnapshot()).TaskDuration - start.TaskDuration) * 1000);
      sync.push(loading.sync);
      startupGaps.push(loading.maxGap);
    }
  }
  let motionTaskMsPerSecond;
  let frameGaps = [];
  if (count > 1) {
    const start = session && (await metricsSnapshot());
    frameGaps = await page.evaluate(
      (duration) =>
        new Promise((resolve) => {
          const end = performance.now() + duration;
          const gaps = [];
          let previous;
          function frame(now) {
            if (previous !== undefined) gaps.push(now - previous);
            previous = now;
            if (now >= end) resolve(gaps);
            else requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        }),
      motionWindowMs,
    );
    const end = session && (await metricsSnapshot());
    if (session)
      motionTaskMsPerSecond = Math.round(
        (1000 * (end.TaskDuration - start.TaskDuration)) / (end.Timestamp - start.Timestamp),
      );
  }
  times.sort((a, b) => a - b);
  sync.sort((a, b) => a - b);
  const percentile = (values, fraction) =>
    values[Math.ceil(values.length * fraction) - 1]?.toFixed(2);
  return {
    count,
    table,
    syncMs: percentile(sync, 0.5),
    syncP95Ms: percentile(sync, 0.95),
    startupFrames,
    startupOver25Ms: startupGaps.filter((gap) => gap > startupGapThresholdMs).length,
    startupMaxGapP95Ms: percentile(
      startupGaps.sort((a, b) => a - b),
      0.95,
    ),
    frameGapP95Ms: percentile(
      frameGaps.sort((a, b) => a - b),
      0.95,
    ),
    taskMs: percentile(times, 0.5),
    taskP95Ms: percentile(times, 0.95),
    motionTaskMsPerSecond,
    ...(await page.evaluate(() => {
      const el = document.querySelector('main');
      return {
        nodes: el.querySelectorAll('*').length,
        animations: el.getAnimations({ subtree: true }).length,
      };
    })),
  };
}

const selected = process.argv.slice(2);
const sizesOnly = selected[0] === '--size';
if (sizesOnly) selected.shift();
const cases = selected.length ? selected : Object.keys(entries);
for (const name of cases) {
  if (!Object.hasOwn(entries, name)) throw new Error(`Unknown benchmark case: ${name}`);
  const bytes = bundle(name, true).map((f) => gzipSync(f.contents, { level: 9 }).length);
  process.stdout.write(
    `${name} ${bytes.join(' + ')} = ${bytes.reduce((a, b) => a + b)} gzip bytes\n`,
  );
}
if (sizesOnly) process.exit(0);
if (process.env.ENGINE && !['webkit', 'chromium', 'firefox'].includes(process.env.ENGINE))
  throw new Error(`Unknown engine: ${process.env.ENGINE}`);
for (const engine of [webkit, chromium, firefox]) {
  if (process.env.ENGINE && process.env.ENGINE !== engine.name()) continue;
  const browser = await engine.launch();
  try {
    process.stdout.write(`${engine.name()} ${browser.version()} esbuild ${version}\n`);
    for (const name of cases) {
      process.stdout.write(`${name}\n`);
      const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error));
      await page.setContent(
        `<style>body{margin:0;--loadshape_delay:0ms}main{width:600px}article{padding:8px}h3,p,td{padding:0;margin:0;font:16px/24px Arial;height:24px}table{width:100%;table-layout:fixed;border-spacing:0}</style><main></main>`,
      );
      for (const file of bundle(name, false)) {
        if (file.path.endsWith('.css')) await page.addStyleTag({ content: file.text });
        else await page.addScriptTag({ content: file.text });
      }
      const session = engine === chromium && (await page.context().newCDPSession(page));
      if (session) await session.send('Performance.enable');
      for (const [count, table] of [
        [1, false],
        [100, false],
        [100, true],
      ]) {
        const onset = await probe(page, name, count, table);
        const metrics = await measure(page, session, count, table);
        const motion = count > 1 ? await sampleMotion(page, name) : {};
        process.stdout.write(`${JSON.stringify({ ...onset, ...metrics, ...motion })}\n`);
        if (errors.length) throw errors[0];
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
