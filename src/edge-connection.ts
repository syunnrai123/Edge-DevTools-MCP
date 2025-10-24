import { Browser, BrowserContext, Page } from 'puppeteer-core';
import { EdgeConnectionConfig, DevToolsTarget, RuntimeEvaluateParams, PageNavigateParams, ElementInfo, NetworkRequest } from './types.js';
import { findEdgeBrowser } from './config.js';

export class EdgeConnection {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private config: EdgeConnectionConfig;

  constructor(config: EdgeConnectionConfig = {}) {
    this.config = {
      browserPath: this.findEdgeExecutable(),
      headless: false,
      port: 9222,
      host: 'localhost',
      ...config
    };
  }

  private findEdgeExecutable(): string | undefined {
    return findEdgeBrowser();
  }

  async connect(): Promise<void> {
    try {
      const puppeteer = await import('puppeteer-core');

      const executablePath = this.config.browserPath || this.findEdgeExecutable();

      if (!executablePath) {
        throw new Error('找不到Edge浏览器可执行文件，请手动指定browserPath参数');
      }

      this.browser = await puppeteer.launch({
        executablePath,
        headless: this.config.headless,
        userDataDir: this.config.userDataDir,
        args: [
          '--remote-debugging-port=' + this.config.port,
          '--remote-debugging-address=' + this.config.host,
          '--no-sandbox',
          '--disable-web-security'
        ]
      });

      this.context = await this.browser.createBrowserContext();
      this.page = await this.context.newPage();
    } catch (error) {
      throw new Error(`连接Edge浏览器失败: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    if (this.page) {
      await this.page.close();
      this.page = null;
    }
    if (this.context) {
      await this.context.close();
      this.context = null;
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async getTargets(): Promise<DevToolsTarget[]> {
    if (!this.browser) {
      throw new Error('浏览器未连接');
    }

    const pages = await this.browser.pages();
    const contexts = await this.browser.browserContexts();

    const targets = [];

    for (const [index, page] of pages.entries()) {
      const targetId = `page_${index}_${Date.now()}`;
      targets.push({
        id: targetId,
        type: 'page',
        title: await page.title(),
        url: page.url(),
        webSocketDebuggerUrl: `ws://${this.config.host}:${this.config.port}/devtools/page/${targetId}`
      });
    }

    return targets;
  }

  async navigateToPage(params: PageNavigateParams): Promise<string> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    const response = await this.page.goto(params.url, {
      waitUntil: 'networkidle0'
    });
    return response?.url() || params.url;
  }

  async evaluateExpression(params: RuntimeEvaluateParams): Promise<any> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    return await this.page.evaluate((expression) => {
      return eval(expression);
    }, params.expression);
  }

  async getPageContent(): Promise<string> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    return await this.page.content();
  }

  async takeScreenshot(options: { fullPage?: boolean; format?: 'png' | 'jpeg'; quality?: number } = {}): Promise<Buffer> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    const buffer = await this.page.screenshot(options);
    return Buffer.from(buffer);
  }

  async getElement(selector: string): Promise<ElementInfo | null> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    const elementHandle = await this.page.$(selector);
    if (!elementHandle) {
      return null;
    }

    const nodeId = await this.page.evaluate((el) => {
      return Array.from(document.querySelectorAll('*')).indexOf(el);
    }, elementHandle);

    const tagName = await elementHandle.evaluate((el) => el.tagName);
    const textContent = await elementHandle.evaluate((el) => el.textContent);
    const attributes = await elementHandle.evaluate((el) => {
      const attrs: Record<string, string> = {};
      for (let i = 0; i < el.attributes.length; i++) {
        const attr = el.attributes[i];
        attrs[attr.name] = attr.value;
      }
      return attrs;
    });

    return {
      nodeId,
      tagName,
      textContent: textContent || undefined,
      attributes
    };
  }

  async waitForSelector(selector: string, timeout: number = 30000): Promise<ElementInfo> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    const elementHandle = await this.page.waitForSelector(selector, { timeout });
    const elementInfo = await this.getElement(selector);
    if (!elementInfo) {
      throw new Error(`等待元素失败: ${selector}`);
    }
    return elementInfo;
  }

  async clickElement(selector: string): Promise<void> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    await this.page.click(selector);
  }

  async typeText(selector: string, text: string): Promise<void> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    await this.page.type(selector, text);
  }

  async getNetworkRequests(): Promise<NetworkRequest[]> {
    if (!this.page) {
      throw new Error('页面未初始化');
    }

    const requests: NetworkRequest[] = [];

    this.page.on('response', (response) => {
      requests.push({
        requestId: Math.random().toString(36).substr(2, 9),
        url: response.url(),
        method: response.request().method(),
        status: response.status(),
        statusText: response.statusText(),
        requestHeaders: response.request().headers(),
        responseHeaders: response.headers()
      });
    });

    return requests;
  }

  isConnected(): boolean {
    return this.browser?.isConnected() || false;
  }
}