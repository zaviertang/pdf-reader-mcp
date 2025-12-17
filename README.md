# PDF to Text MCP Server

An MCP (Model Context Protocol) server for converting PDF files to plain text.

## Features

- **pdf_to_text**: Convert PDF files to plain text
- **pdf_info**: Get PDF file metadata information

## Requirements

### Node.js
- Node.js >= 18
- @modelcontextprotocol/sdk

### Python
- Python 3
- PyMuPDF (fitz)

## Installation

```bash
# Install Node.js dependencies
cd pdf-reader-cmp
pnpm install

# Install Python dependencies
pip3 install PyMuPDF
```

## Usage

### 1. Add to Cursor MCP Configuration

Edit `~/.cursor/mcp.json`:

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

### 2. Restart Cursor

After saving the configuration, restart Cursor to use the PDF conversion tools.

## Tools

### pdf_to_text

Convert a PDF file to plain text.

**Parameters:**
- `pdf_path` (required): Absolute path to the PDF file
- `include_page_separators` (optional): Whether to include page separators in the output. Default: `true`

**Example:**
```
Please convert /path/to/document.pdf to text
```

### pdf_info

Get metadata information about a PDF file.

**Parameters:**
- `pdf_path` (required): Absolute path to the PDF file

**Returns:**
- Page count
- Title
- Author
- Subject
- Creator
- Text length

## Manual Testing

```bash
# Test Python script
python3 pdf_converter.py /path/to/test.pdf

# Start MCP server (debug)
node server.js
```

## Architecture

```
pdf-reader-cmp/
├── server.js          # MCP Server (Node.js)
├── pdf_converter.py   # PDF converter script (Python)
├── package.json       # Node.js configuration
└── README.md          # Documentation
```

## How It Works

1. MCP Server (Node.js) receives tool call requests
2. Calls Python script to perform PDF conversion
3. Python uses PyMuPDF to parse PDF and extract text
4. Returns JSON-formatted results to MCP Server
5. MCP Server returns results to the client

## License

MIT
