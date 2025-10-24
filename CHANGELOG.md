# 更新日志

## [1.0.0] - 2024-10-24

### 新增功能
- ✨ 初始版本发布
- 🌐 完整的Microsoft Edge浏览器支持
- 🔧 DevTools协议集成
- 📸 页面截图功能（PNG/JPEG格式）
- 🎯 DOM元素操作和查询
- ⚡ JavaScript代码执行
- 🌍 网络请求监控
- 🔍 页面元素自动化操作
- 📝 完整的TypeScript类型定义
- 🛠️ 跨平台支持（Windows/macOS/Linux）

### 核心工具
- `edge_connect` - 连接到Edge浏览器
- `edge_disconnect` - 断开连接
- `edge_get_targets` - 获取所有可用目标
- `edge_navigate` - 导航到指定URL
- `edge_evaluate` - 执行JavaScript表达式
- `edge_screenshot` - 截取页面截图
- `edge_get_element` - 获取元素信息
- `edge_click_element` - 点击元素
- `edge_type_text` - 在输入框中输入文本
- `edge_wait_for_selector` - 等待元素出现
- `edge_get_page_content` - 获取页面HTML内容
- `edge_enable_devtools` - 启用DevTools会话
- `edge_dom_query` - 查询DOM节点
- `edge_get_attributes` - 获取元素属性

### 技术特性
- 📦 基于MCP (Model Context Protocol) SDK
- 🤖 使用Puppeteer-core进行浏览器自动化
- 🔌 WebSocket连接支持DevTools协议
- 🏷️ 完整的TypeScript支持
- 📚 详细的文档和示例代码
- 🧪 测试框架配置
- 📖 ESLint代码检查

### 配置选项
- 环境变量配置支持
- 可自定义Edge浏览器路径
- 调试端口和主机配置
- 无头模式支持
- 用户数据目录自定义

### 文档和示例
- 📖 完整的README文档
- 💡 使用示例和最佳实践
- 🎯 Claude Desktop配置指南
- 🚀 启动脚本（Windows/macOS/Linux）

## [待发布]

### 计划功能
- 📊 性能监控工具
- 🎨 CSS样式操作
- 📱 响应式测试
- 🔒 安全扫描功能
- 📈 页面性能分析
- 🔄 批量操作支持
- 📝 测试录制和回放

### 改进计划
- 🏎️ 性能优化
- 🐛 错误处理增强
- 📐 更多浏览器支持
- 🌐 国际化支持
- 🎯 更多自动化测试

---

## 版本说明

本版本为Edge DevTools MCP的第一个正式版本，提供了与Microsoft Edge浏览器DevTools协议的完整集成。

### 支持的Edge版本
- Microsoft Edge 88+
- 基于Chromium的最新版本

### 系统要求
- Node.js 18+
- Windows 10+/macOS 10.15+/Linux
- Microsoft Edge浏览器

如有问题或建议，请提交Issue或Pull Request。