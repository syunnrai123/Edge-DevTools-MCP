import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError
} from '@modelcontextprotocol/sdk/types.js';
import { EdgeConnection } from './edge-connection.js';
import { DevToolsProtocol } from './devtools-protocol.js';
import { EdgeConnectionConfig } from './types.js';

export class EdgeMCPTools {
  private edgeConnection: EdgeConnection;
  private devTools: DevToolsProtocol;
  private server: Server;

  constructor(server: Server, config: EdgeConnectionConfig = {}) {
    this.server = server;
    this.edgeConnection = new EdgeConnection(config);
    this.devTools = new DevToolsProtocol(config);

    this.setupToolHandlers();
  }

  private setupToolHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'edge_connect',
            description: '连接到Edge浏览器',
            inputSchema: {
              type: 'object',
              properties: {
                browserPath: {
                  type: 'string',
                  description: 'Edge浏览器可执行文件路径'
                },
                headless: {
                  type: 'boolean',
                  description: '是否以无头模式运行',
                  default: false
                },
                port: {
                  type: 'number',
                  description: '远程调试端口',
                  default: 9222
                }
              }
            }
          },
          {
            name: 'edge_disconnect',
            description: '断开与Edge浏览器的连接',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          },
          {
            name: 'edge_get_targets',
            description: '获取所有可用的DevTools目标',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          },
          {
            name: 'edge_navigate',
            description: '导航到指定URL',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  description: '要导航的URL'
                },
                sessionId: {
                  type: 'string',
                  description: '会话ID（可选）'
                }
              },
              required: ['url']
            }
          },
          {
            name: 'edge_evaluate',
            description: '在页面中执行JavaScript表达式',
            inputSchema: {
              type: 'object',
              properties: {
                expression: {
                  type: 'string',
                  description: '要执行的JavaScript表达式'
                },
                sessionId: {
                  type: 'string',
                  description: '会话ID（可选）'
                }
              },
              required: ['expression']
            }
          },
          {
            name: 'edge_screenshot',
            description: '截取页面截图',
            inputSchema: {
              type: 'object',
              properties: {
                format: {
                  type: 'string',
                  enum: ['png', 'jpeg'],
                  description: '截图格式',
                  default: 'png'
                },
                quality: {
                  type: 'number',
                  description: 'JPEG质量（1-100）',
                  minimum: 1,
                  maximum: 100
                },
                sessionId: {
                  type: 'string',
                  description: '会话ID（可选）'
                }
              }
            }
          },
          {
            name: 'edge_get_element',
            description: '获取页面元素信息',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS选择器'
                }
              },
              required: ['selector']
            }
          },
          {
            name: 'edge_click_element',
            description: '点击页面元素',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS选择器'
                }
              },
              required: ['selector']
            }
          },
          {
            name: 'edge_type_text',
            description: '在输入框中输入文本',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS选择器'
                },
                text: {
                  type: 'string',
                  description: '要输入的文本'
                }
              },
              required: ['selector', 'text']
            }
          },
          {
            name: 'edge_wait_for_selector',
            description: '等待元素出现',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS选择器'
                },
                timeout: {
                  type: 'number',
                  description: '超时时间（毫秒）',
                  default: 30000
                }
              },
              required: ['selector']
            }
          },
          {
            name: 'edge_get_page_content',
            description: '获取页面HTML内容',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          },
          {
            name: 'edge_enable_devtools',
            description: '启用DevTools会话',
            inputSchema: {
              type: 'object',
              properties: {
                targetId: {
                  type: 'string',
                  description: '目标ID'
                }
              },
              required: ['targetId']
            }
          },
          {
            name: 'edge_dom_query',
            description: '查询DOM节点',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS选择器'
                },
                sessionId: {
                  type: 'string',
                  description: 'DevTools会话ID'
                }
              },
              required: ['selector', 'sessionId']
            }
          },
          {
            name: 'edge_get_attributes',
            description: '获取元素属性',
            inputSchema: {
              type: 'object',
              properties: {
                nodeId: {
                  type: 'number',
                  description: '节点ID'
                },
                sessionId: {
                  type: 'string',
                  description: 'DevTools会话ID'
                }
              },
              required: ['nodeId', 'sessionId']
            }
          }
        ]
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'edge_connect':
            return await this.handleConnect(args);

          case 'edge_disconnect':
            return await this.handleDisconnect();

          case 'edge_get_targets':
            return await this.handleGetTargets();

          case 'edge_navigate':
            return await this.handleNavigate(args);

          case 'edge_evaluate':
            return await this.handleEvaluate(args);

          case 'edge_screenshot':
            return await this.handleScreenshot(args);

          case 'edge_get_element':
            return await this.handleGetElement(args);

          case 'edge_click_element':
            return await this.handleClickElement(args);

          case 'edge_type_text':
            return await this.handleTypeText(args);

          case 'edge_wait_for_selector':
            return await this.handleWaitForSelector(args);

          case 'edge_get_page_content':
            return await this.handleGetPageContent();

          case 'edge_enable_devtools':
            return await this.handleEnableDevTools(args);

          case 'edge_dom_query':
            return await this.handleDOMQuery(args);

          case 'edge_get_attributes':
            return await this.handleGetAttributes(args);

          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `未知工具: ${name}`
            );
        }
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          `执行工具 ${name} 时发生错误: ${error}`
        );
      }
    });
  }

  private async handleConnect(args: any): Promise<any> {
    const config: EdgeConnectionConfig = {
      browserPath: args.browserPath,
      headless: args.headless,
      port: args.port
    };

    await this.edgeConnection.connect();
    return { success: true, message: '已连接到Edge浏览器' };
  }

  private async handleDisconnect(): Promise<any> {
    await this.edgeConnection.disconnect();
    this.devTools.disconnect();
    return { success: true, message: '已断开连接' };
  }

  private async handleGetTargets(): Promise<any> {
    const targets = await this.edgeConnection.getTargets();
    return { targets };
  }

  private async handleNavigate(args: any): Promise<any> {
    const url = await this.edgeConnection.navigateToPage({
      url: args.url
    });
    return { success: true, url };
  }

  private async handleEvaluate(args: any): Promise<any> {
    const result = await this.edgeConnection.evaluateExpression({
      expression: args.expression
    });
    return { result };
  }

  private async handleScreenshot(args: any): Promise<any> {
    const buffer = await this.edgeConnection.takeScreenshot({
      format: args.format,
      quality: args.quality
    });
    const screenshot = buffer.toString('base64');
    return {
      screenshot,
      format: args.format || 'png'
    };
  }

  private async handleGetElement(args: any): Promise<any> {
    const element = await this.edgeConnection.getElement(args.selector);
    return { element };
  }

  private async handleClickElement(args: any): Promise<any> {
    await this.edgeConnection.clickElement(args.selector);
    return { success: true, message: '已点击元素' };
  }

  private async handleTypeText(args: any): Promise<any> {
    await this.edgeConnection.typeText(args.selector, args.text);
    return { success: true, message: '已输入文本' };
  }

  private async handleWaitForSelector(args: any): Promise<any> {
    const element = await this.edgeConnection.waitForSelector(
      args.selector,
      args.timeout
    );
    return { element };
  }

  private async handleGetPageContent(): Promise<any> {
    const content = await this.edgeConnection.getPageContent();
    return { content };
  }

  private async handleEnableDevTools(args: any): Promise<any> {
    await this.devTools.connect();
    const result = await this.devTools.attachToTarget(args.targetId);
    return { success: true, sessionId: result.sessionId };
  }

  private async handleDOMQuery(args: any): Promise<any> {
    await this.devTools.getDOMDocument(args.sessionId);
    const result = await this.devTools.querySelector(args.sessionId, 1, args.selector);
    return { nodeId: result.nodeId };
  }

  private async handleGetAttributes(args: any): Promise<any> {
    const attributes = await this.devTools.getAttributes(args.sessionId, args.nodeId);
    return { attributes };
  }
}