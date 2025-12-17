# PDF to Text MCP Server

一个将 PDF 文件转换为纯文本的 MCP (Model Context Protocol) 服务器。

## 功能

- **pdf_to_text**: 将 PDF 文件转换为纯文本
- **pdf_info**: 获取 PDF 文件的元数据信息

## 依赖

### Node.js
- Node.js >= 18
- @modelcontextprotocol/sdk

### Python
- Python 3
- PyMuPDF (fitz)

## 安装

```bash
# 安装 Node.js 依赖
cd pdf-reader-cmp
pnpm install

# 安装 Python 依赖
pip3 install PyMuPDF
```

## 使用方式

### 1. 添加到 Cursor MCP 配置

编辑 `~/.cursor/mcp.json`：

```json
{
  "mcpServers": {
    "pdf2text": {
      "command": "node",
      "args": ["/path/to/pdf-reader-cmp/server.js"]
    }
  }
}
```

### 2. 重启 Cursor

配置完成后重启 Cursor，即可在对话中使用 PDF 转换工具。

## 工具说明

### pdf_to_text

将 PDF 文件转换为纯文本。

**参数：**
- `pdf_path` (必需): PDF 文件的绝对路径
- `include_page_separators` (可选): 是否在输出中包含页面分隔符，默认为 `true`

**示例：**
```
请将 /path/to/document.pdf 转换为文本
```

### pdf_info

获取 PDF 文件的元数据信息。

**参数：**
- `pdf_path` (必需): PDF 文件的绝对路径

**返回信息：**
- 页数
- 标题
- 作者
- 主题
- 创建工具
- 文本长度

## 手动测试

```bash
# 测试 Python 脚本
python3 pdf_converter.py /path/to/test.pdf

# 启动 MCP 服务器（调试）
node server.js
```

## 架构

```
pdf-reader-cmp/
├── server.js          # MCP Server (Node.js)
├── pdf_converter.py   # PDF 转换脚本 (Python)
├── package.json       # Node.js 配置
└── README.md          # 说明文档
```

## 工作原理

1. MCP Server (Node.js) 接收工具调用请求
2. 调用 Python 脚本执行 PDF 转换
3. Python 使用 PyMuPDF 解析 PDF 并提取文本
4. 返回 JSON 格式的结果给 MCP Server
5. MCP Server 将结果返回给客户端

## License

MIT

