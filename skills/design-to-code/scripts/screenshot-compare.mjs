#!/usr/bin/env node
/**
 * screenshot-compare.mjs
 *
 * Usage: node screenshot-compare.mjs <outputDir>
 *
 * Takes a screenshot of the generated Vite app and creates a side-by-side
 * comparison image against the Figma thumbnail.
 *
 * Outputs: <outputDir>/process/comparison.png
 */

import { existsSync } from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { chromium } from 'playwright';

// ---------------------------------------------------------------------------
// Parse args
// ---------------------------------------------------------------------------
const [,, outputDirArg] = process.argv;

if (!outputDirArg) {
  console.error('Usage: node screenshot-compare.mjs <outputDir>');
  process.exit(1);
}

const outputDir = path.resolve(outputDirArg);
const processDir = path.join(outputDir, 'process');
const thumbnailPath = path.join(processDir, 'thumbnail.png');
const screenshotPath = path.join(processDir, 'generated-screenshot.png');
const comparisonPath = path.join(processDir, 'comparison.png');

const VITE_PORT = 5173;
const VITE_URL = `http://localhost:${VITE_PORT}`;
const VIEWPORT = { width: 1440, height: 900 };
const VITE_TIMEOUT_MS = 15_000;

// ---------------------------------------------------------------------------
// Validate inputs
// ---------------------------------------------------------------------------
if (!existsSync(thumbnailPath)) {
  console.error(`Error: Figma thumbnail not found at ${thumbnailPath}`);
  process.exit(1);
}

const appTsxCandidates = [
  path.join(outputDir, 'src', 'App.tsx'),
  path.join(outputDir, 'App.tsx'),
];
const appTsxPath = appTsxCandidates.find(p => existsSync(p));
if (!appTsxPath) {
  console.error(`Error: App.tsx not found. Looked in:\n  ${appTsxCandidates.join('\n  ')}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Check whether Vite is already running
// ---------------------------------------------------------------------------
async function isViteRunning() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1000);
    const res = await fetch(VITE_URL, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Start Vite dev server
// ---------------------------------------------------------------------------
async function startVite() {
  console.log(`Starting Vite dev server in ${outputDir} ...`);
  const viteProcess = spawn('npx', ['vite', '--port', String(VITE_PORT)], {
    cwd: outputDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
  });

  viteProcess.stdout.on('data', d => process.stdout.write(`[vite] ${d}`));
  viteProcess.stderr.on('data', d => process.stderr.write(`[vite] ${d}`));

  const deadline = Date.now() + VITE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 500));
    if (await isViteRunning()) {
      console.log('Vite server is ready.');
      return viteProcess;
    }
    if (viteProcess.exitCode !== null) {
      console.error(`Error: Vite process exited with code ${viteProcess.exitCode} before becoming ready.`);
      process.exit(1);
    }
  }

  viteProcess.kill();
  console.error(`Error: Vite server did not become ready within ${VITE_TIMEOUT_MS / 1000}s.`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Take screenshot via Playwright
// ---------------------------------------------------------------------------
async function takeScreenshot() {
  console.log(`Taking screenshot of ${VITE_URL} at ${VIEWPORT.width}x${VIEWPORT.height} ...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();

  await page.goto(VITE_URL, { waitUntil: 'networkidle', timeout: 30_000 });
  await page.screenshot({ path: screenshotPath, fullPage: false });

  await browser.close();
  console.log(`Screenshot saved to ${screenshotPath}`);
}

// ---------------------------------------------------------------------------
// Create side-by-side comparison via Playwright HTML screenshot
// ---------------------------------------------------------------------------
async function createComparison() {
  console.log('Creating side-by-side comparison image ...');

  // Convert file paths to data: URIs so Playwright can load them
  // without needing a file server.
  const { readFileSync } = await import('fs');

  function toDataUri(filePath) {
    const data = readFileSync(filePath);
    return `data:image/png;base64,${data.toString('base64')}`;
  }

  const thumbnailUri = toDataUri(thumbnailPath);
  const screenshotUri = toDataUri(screenshotPath);

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    display: flex;
    flex-direction: row;
    background: #1e1e1e;
    font-family: sans-serif;
  }
  .panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .label {
    color: #ffffff;
    font-size: 20px;
    font-weight: 600;
    padding: 12px 0 8px 0;
    letter-spacing: 0.04em;
  }
  .panel img {
    width: 100%;
    display: block;
    object-fit: contain;
  }
  .divider {
    width: 4px;
    background: #555555;
    flex-shrink: 0;
  }
</style>
</head>
<body>
  <div class="panel">
    <div class="label">设计稿</div>
    <img src="${thumbnailUri}" />
  </div>
  <div class="divider"></div>
  <div class="panel">
    <div class="label">生成页面</div>
    <img src="${screenshotUri}" />
  </div>
</body>
</html>`;

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: VIEWPORT.width * 2 + 4, height: VIEWPORT.height + 44 },
  });
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.screenshot({ path: comparisonPath, fullPage: true });
  await browser.close();

  console.log(`Comparison image saved to ${comparisonPath}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const alreadyRunning = await isViteRunning();
  let viteProcess = null;

  if (alreadyRunning) {
    console.log(`Vite already running at ${VITE_URL}`);
  } else {
    viteProcess = await startVite();
  }

  try {
    await takeScreenshot();
    await createComparison();
  } finally {
    if (viteProcess) {
      console.log('Stopping Vite server ...');
      viteProcess.kill();
    }
  }

  console.log(comparisonPath);
}

main().catch(err => {
  console.error('Fatal error:', err.message || err);
  process.exit(1);
});
