import WebSocket from 'ws';
import { EdgeConnectionConfig } from './types.js';

export class DevToolsProtocol {
  private ws: WebSocket | null = null;
  private messageQueue: Map<number, { resolve: Function; reject: Function }> = new Map();
  private messageId = 1;

  constructor(private config: EdgeConnectionConfig) {}

  async connect(targetId?: string): Promise<void> {
    const wsUrl = targetId
      ? `ws://${this.config.host}:${this.config.port}/devtools/page/${targetId}`
      : `ws://${this.config.host}:${this.config.port}/devtools/browser`;

    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        resolve();
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());

          if (message.id && this.messageQueue.has(message.id)) {
            const { resolve, reject } = this.messageQueue.get(message.id)!;
            this.messageQueue.delete(message.id);

            if (message.error) {
              reject(new Error(`DevTools协议错误: ${message.error.message}`));
            } else {
              resolve(message.result);
            }
          }
        } catch (error) {
          console.error('解析DevTools消息失败:', error);
        }
      });

      this.ws.on('error', (error) => {
        reject(new Error(`WebSocket连接失败: ${error.message}`));
      });

      this.ws.on('close', () => {
        this.ws = null;
      });
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.messageQueue.clear();
  }

  private async send(method: string, params: any = {}, sessionId?: string): Promise<any> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket连接未建立');
    }

    const id = this.messageId++;
    const message = {
      id,
      method,
      params: sessionId ? { ...params, sessionId } : params
    };

    return new Promise((resolve, reject) => {
      this.messageQueue.set(id, { resolve, reject });

      this.ws!.send(JSON.stringify(message), (error) => {
        if (error) {
          this.messageQueue.delete(id);
          reject(error);
        }
      });

      setTimeout(() => {
        if (this.messageQueue.has(id)) {
          this.messageQueue.delete(id);
          reject(new Error('请求超时'));
        }
      }, 30000);
    });
  }

  async enable(): Promise<void> {
    await this.send('Target.setDiscoverTargets', { discover: true });
  }

  async getTargets(): Promise<any> {
    return await this.send('Target.getTargets');
  }

  async attachToTarget(targetId: string): Promise<any> {
    return await this.send('Target.attachToTarget', {
      targetId,
      flatten: true
    });
  }

  async detachFromTarget(sessionId: string): Promise<any> {
    return await this.send('Target.detachFromTarget', { sessionId });
  }

  async createTarget(url: string = 'about:blank'): Promise<any> {
    return await this.send('Target.createTarget', { url });
  }

  async closeTarget(targetId: string): Promise<any> {
    return await this.send('Target.closeTarget', { targetId });
  }

  async navigate(sessionId: string, url: string): Promise<any> {
    return await this.send('Page.navigate', { url }, sessionId);
  }

  async reload(sessionId: string, ignoreCache: boolean = false): Promise<any> {
    return await this.send('Page.reload', { ignoreCache }, sessionId);
  }

  async evaluate(sessionId: string, expression: string): Promise<any> {
    return await this.send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
  }

  async screenshot(sessionId: string, format: 'png' | 'jpeg' = 'png', quality?: number): Promise<string> {
    return await this.send('Page.captureScreenshot', {
      format,
      quality: format === 'jpeg' ? quality : undefined
    }, sessionId);
  }

  async enableRuntime(sessionId: string): Promise<void> {
    await this.send('Runtime.enable', {}, sessionId);
  }

  async enablePage(sessionId: string): Promise<void> {
    await this.send('Page.enable', {}, sessionId);
  }

  async enableNetwork(sessionId: string): Promise<void> {
    await this.send('Network.enable', {}, sessionId);
  }

  async enableConsole(sessionId: string): Promise<void> {
    await this.send('Console.enable', {}, sessionId);
  }

  async getDOMDocument(sessionId: string, depth: number = 0): Promise<any> {
    return await this.send('DOM.getDocument', { depth }, sessionId);
  }

  async describeNode(sessionId: string, nodeId: number, depth: number = 0): Promise<any> {
    return await this.send('DOM.describeNode', { nodeId, depth }, sessionId);
  }

  async querySelector(sessionId: string, nodeId: number, selector: string): Promise<any> {
    return await this.send('DOM.querySelector', { nodeId, selector }, sessionId);
  }

  async getAttributes(sessionId: string, nodeId: number): Promise<string[]> {
    return await this.send('DOM.getAttributes', { nodeId }, sessionId);
  }

  async setAttributeValue(sessionId: string, nodeId: number, name: string, value: string): Promise<any> {
    return await this.send('DOM.setAttributeValue', { nodeId, name, value }, sessionId);
  }

  async removeAttribute(sessionId: string, nodeId: number, name: string): Promise<any> {
    return await this.send('DOM.removeAttribute', { nodeId, name }, sessionId);
  }

  async performSearch(sessionId: string, query: string): Promise<any> {
    return await this.send('DOM.performSearch', { query }, sessionId);
  }

  async getSearchResults(sessionId: string, searchId: string, fromIndex: number, toIndex: number): Promise<any> {
    return await this.send('DOM.getSearchResults', { searchId, fromIndex, toIndex }, sessionId);
  }

  async getBoxModel(sessionId: string, nodeId: number): Promise<any> {
    return await this.send('DOM.getBoxModel', { nodeId }, sessionId);
  }

  async setInspectMode(sessionId: string, mode: 'none' | 'searchForNode'): Promise<any> {
    return await this.send('DOM.setInspectMode', { mode }, sessionId);
  }

  async resolveNode(sessionId: string, nodeId: number): Promise<any> {
    return await this.send('DOM.resolveNode', { nodeId }, sessionId);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}