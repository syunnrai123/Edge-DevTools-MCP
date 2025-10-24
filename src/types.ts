export interface EdgeConnectionConfig {
  browserPath?: string;
  userDataDir?: string;
  headless?: boolean;
  port?: number;
  host?: string;
}

export interface DevToolsTarget {
  id: string;
  type: string;
  title: string;
  url: string;
  webSocketDebuggerUrl?: string;
}

export interface RuntimeEvaluateParams {
  expression: string;
  contextId?: number;
  returnByValue?: boolean;
  awaitPromise?: boolean;
}

export interface PageNavigateParams {
  url: string;
  referrer?: string;
  transitionType?: string;
}

export interface ElementInfo {
  nodeId: number;
  tagName: string;
  textContent?: string;
  attributes: Record<string, string>;
  children?: ElementInfo[];
}

export interface NetworkRequest {
  requestId: string;
  url: string;
  method: string;
  status: number;
  statusText: string;
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  timing?: Record<string, number>;
}