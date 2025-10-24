import { EdgeConnectionConfig } from './types.js';

export const DEFAULT_CONFIG: EdgeConnectionConfig = {
  port: 9222,
  host: 'localhost',
  headless: false
};

export const EDGE_BROWSER_PATHS = {
  win32: [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ],
  darwin: [
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ],
  linux: [
    '/usr/bin/microsoft-edge',
    '/usr/bin/microsoft-edge-stable',
    '/opt/microsoft/msedge/msedge'
  ]
};

export function findEdgeBrowser(): string | undefined {
  const platform = process.platform as keyof typeof EDGE_BROWSER_PATHS;
  const paths = EDGE_BROWSER_PATHS[platform] || [];

  return paths.find(path => {
    try {
      require('fs').accessSync(path);
      return true;
    } catch {
      return false;
    }
  });
}