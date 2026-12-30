import fs from 'fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

function findLocalBrowserExecutable() {
  for (const p of BROWSER_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export class PuppeteerPdfService {
  async resolveLaunchOptions() {
    const localPath = findLocalBrowserExecutable();
    if (localPath) {
      return {
        executablePath: localPath,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      };
    }

    // Cloud/Linux fallback (Render, Railway, etc.) using bundled @sparticuz/chromium
    const execPath = await chromium.executablePath();
    if (!execPath) {
      throw new Error('No Chrome/Edge executable found for PDF generation');
    }
    return {
      executablePath: execPath,
      headless: chromium.headless,
      args: [
        ...chromium.args,
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-zygote',
        '--single-process',
      ],
    };
  }

  async renderPageToPdf(browser, html, options = {}) {
    const page = await browser.newPage();
    try {
      await page.setContent(html, { waitUntil: 'load', timeout: 25000 });
      await new Promise((r) => setTimeout(r, 200));
      const pdf = await page.pdf({
        format: options.format || 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: options.margin || { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      });
      return Buffer.from(pdf);
    } finally {
      await page.close().catch(() => {});
    }
  }

  async withPdfSession(fn) {
    const launchOptions = await this.resolveLaunchOptions();
    const browser = await puppeteer.launch(launchOptions);
    try {
      return await fn((html, options = {}) => this.renderPageToPdf(browser, html, options));
    } finally {
      await browser.close().catch(() => {});
    }
  }

  async htmlToPdfBuffer(html, options = {}) {
    return this.withPdfSession((render) => render(html, options));
  }
}
