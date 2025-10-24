// Edge DevTools MCP 基本使用示例

async function basicUsageExample() {
  // 连接到浏览器
  console.log('连接到Edge浏览器...');
  await edge_connect();

  // 导航到网页
  console.log('导航到示例网站...');
  await edge_navigate({ url: 'https://example.com' });

  // 等待页面加载
  console.log('等待页面加载完成...');
  await edge_wait_for_selector({ selector: 'body' });

  // 获取页面标题
  console.log('获取页面标题...');
  const { result: title } = await edge_evaluate({ expression: 'document.title' });
  console.log('页面标题:', title);

  // 获取页面内容
  console.log('获取页面HTML内容...');
  const { content } = await edge_get_page_content();
  console.log('页面长度:', content.length, '字符');

  // 截取页面截图
  console.log('截取页面截图...');
  const { screenshot } = await edge_screenshot({ format: 'png' });
  console.log('截图大小:', Buffer.from(screenshot, 'base64').length, '字节');

  // 查找特定元素
  console.log('查找页面元素...');
  const { element } = await edge_get_element({ selector: 'h1' });
  if (element) {
    console.log('找到H1元素:', element.textContent);
  }

  // 断开连接
  console.log('断开连接...');
  await edge_disconnect();

  console.log('示例完成!');
}

// 表单填写示例
async function formFillExample() {
  try {
    // 连接并导航到登录页面
    await edge_connect();
    await edge_navigate({ url: 'https://example.com/login' });

    // 等待表单加载
    await edge_wait_for_selector({ selector: '#username' });

    // 填写表单
    await edge_type_text({ selector: '#username', text: 'testuser' });
    await edge_type_text({ selector: '#password', text: 'testpass123' });

    // 勾选复选框（如果存在）
    try {
      await edge_click_element({ selector: '#remember-me' });
      console.log('已勾选记住我选项');
    } catch (e) {
      console.log('没有找到记住我选项');
    }

    // 点击登录按钮
    await edge_click_element({ selector: '#login-button' });

    // 等待登录结果
    await edge_wait_for_selector({ selector: '.dashboard', timeout: 10000 });
    console.log('登录成功!');

    // 获取用户信息
    const { result: userInfo } = await edge_evaluate({
      expression: `
        const userElement = document.querySelector('.user-info');
        return userElement ? userElement.textContent : '未找到用户信息';
      `
    });
    console.log('用户信息:', userInfo);

  } catch (error) {
    console.error('表单填写示例失败:', error);
  } finally {
    await edge_disconnect();
  }
}

// JavaScript执行示例
async function jsExecutionExample() {
  try {
    await edge_connect();
    await edge_navigate({ url: 'https://news.ycombinator.com' });

    // 获取所有链接
    console.log('获取页面中的前10个链接...');
    const { result: links } = await edge_evaluate({
      expression: `
        Array.from(document.querySelectorAll('.titleline > a'))
          .slice(0, 10)
          .map(link => ({
            text: link.textContent,
            href: link.href
          }))
      `
    });

    console.log('前10个链接:');
    links.forEach((link, index) => {
      console.log(\`\${index + 1}. \${link.text}\`);
      console.log(\`   URL: \${link.href}\`);
    });

    // 修改页面样式
    console.log('\\n修改页面样式...');
    await edge_evaluate({
      expression: \`
        document.body.style.backgroundColor = '#f0f8ff';
        document.body.style.fontFamily = 'Arial, sans-serif';

        const headers = document.querySelectorAll('h1, h2, h3');
        headers.forEach(h => {
          h.style.color = '#2c3e50';
          h.style.borderBottom = '2px solid #3498db';
          h.style.paddingBottom = '5px';
        });

        '页面样式已修改';
      \`
    });

    // 截取修改后的页面
    const { screenshot } = await edge_screenshot({ format: 'png' });
    console.log('已保存修改后的页面截图');

  } catch (error) {
    console.error('JavaScript执行示例失败:', error);
  } finally {
    await edge_disconnect();
  }
}

// DevTools协议示例
async function devToolsProtocolExample() {
  try {
    await edge_connect();

    // 获取所有目标
    const { targets } = await edge_get_targets();
    console.log('可用的DevTools目标:');
    targets.forEach((target, index) => {
      console.log(\`\${index + 1}. \${target.type}: \${target.title} (\${target.url})\`);
    });

    // 启用第一个目标的DevTools会话
    if (targets.length > 0) {
      console.log('\\n启用DevTools会话...');
      const { sessionId } = await edge_enable_devtools({ targetId: targets[0].id });

      // 查询DOM
      const { nodeId } = await edge_dom_query({
        sessionId,
        selector: 'body'
      });
      console.log(\`body节点ID: \${nodeId}\`);

      // 获取body属性
      const { attributes } = await edge_get_attributes({
        sessionId,
        nodeId
      });
      console.log('body属性:', attributes);

      // 执行DevTools级别的评估
      const result = await edge_evaluate({
        sessionId,
        expression: 'window.location.href'
      });
      console.log('当前URL:', result);
    }

  } catch (error) {
    console.error('DevTools协议示例失败:', error);
  } finally {
    await edge_disconnect();
  }
}

// 错误处理示例
async function errorHandlingExample() {
  try {
    await edge_connect();

    // 尝试访问不存在的元素
    try {
      await edge_get_element({ selector: '#nonexistent-element' });
    } catch (error) {
      console.log('预期的错误: 元素不存在');
    }

    // 尝试执行有错误的JavaScript
    try {
      await edge_evaluate({ expression: 'nonexistentFunction()' });
    } catch (error) {
      console.log('预期的错误: JavaScript执行失败');
    }

    // 设置超时
    try {
      await edge_wait_for_selector({
        selector: '#will-never-appear',
        timeout: 2000
      });
    } catch (error) {
      console.log('预期的错误: 等待元素超时');
    }

  } catch (error) {
    console.error('错误处理示例失败:', error);
  } finally {
    await edge_disconnect();
  }
}

// 运行所有示例
async function runAllExamples() {
  console.log('=== Edge DevTools MCP 使用示例 ===\\n');

  console.log('1. 基本使用示例:');
  console.log('-------------------');
  // await basicUsageExample();

  console.log('\\n2. 表单填写示例:');
  console.log('-------------------');
  // await formFillExample();

  console.log('\\n3. JavaScript执行示例:');
  console.log('---------------------');
  // await jsExecutionExample();

  console.log('\\n4. DevTools协议示例:');
  console.log('-------------------');
  // await devToolsProtocolExample();

  console.log('\\n5. 错误处理示例:');
  console.log('----------------');
  await errorHandlingExample();

  console.log('\\n所有示例完成!');
}

// 如果直接运行此文件
if (import.meta.url === `file://\${process.argv[1]}`) {
  runAllExamples().catch(console.error);
}

export {
  basicUsageExample,
  formFillExample,
  jsExecutionExample,
  devToolsProtocolExample,
  errorHandlingExample
};