#!/usr/bin/env node
/**
 * PDF to Text MCP Server
 * 
 * This MCP server provides tools to convert PDF files to text.
 * It uses Python's PyMuPDF library for the actual conversion.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { spawn } from "child_process";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Execute Python script to convert PDF
 */
async function convertPdf(pdfPath, options = {}) {
  return new Promise((resolve, reject) => {
    const scriptPath = join(__dirname, "pdf_converter.py");
    const args = [scriptPath, pdfPath];
    
    if (options.noSeparator) {
      args.push("--no-separator");
    }

    const python = spawn("python3", args, {
      cwd: __dirname,
    });

    let stdout = "";
    let stderr = "";

    python.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    python.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed: ${stderr}`));
        return;
      }

      try {
        const result = JSON.parse(stdout);
        resolve(result);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${stdout}`));
      }
    });

    python.on("error", (err) => {
      reject(new Error(`Failed to start Python: ${err.message}`));
    });
  });
}

/**
 * Create the MCP server
 */
const server = new Server(
  {
    name: "pdf2text-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * List available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "pdf_to_text",
        description: "Convert a PDF file to plain text. Extracts all text content from the PDF with optional page separators.",
        inputSchema: {
          type: "object",
          properties: {
            pdf_path: {
              type: "string",
              description: "The absolute path to the PDF file to convert",
            },
            include_page_separators: {
              type: "boolean",
              description: "Whether to include page separators (e.g., '--- Page 1 ---') in the output. Default: true",
              default: true,
            },
          },
          required: ["pdf_path"],
        },
      },
      {
        name: "pdf_info",
        description: "Get metadata information about a PDF file (page count, title, author, etc.)",
        inputSchema: {
          type: "object",
          properties: {
            pdf_path: {
              type: "string",
              description: "The absolute path to the PDF file",
            },
          },
          required: ["pdf_path"],
        },
      },
    ],
  };
});

/**
 * Handle tool calls
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "pdf_to_text": {
      const pdfPath = args.pdf_path;
      const includeSeparators = args.include_page_separators !== false;

      // Validate file exists
      const resolvedPath = resolve(pdfPath);
      if (!existsSync(resolvedPath)) {
        return {
          content: [
            {
              type: "text",
              text: `Error: File not found: ${resolvedPath}`,
            },
          ],
          isError: true,
        };
      }

      try {
        const result = await convertPdf(resolvedPath, {
          noSeparator: !includeSeparators,
        });

        if (!result.success) {
          return {
            content: [
              {
                type: "text",
                text: `Error converting PDF: ${result.error}`,
              },
            ],
            isError: true,
          };
        }

        return {
          content: [
            {
              type: "text",
              text: result.text,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "pdf_info": {
      const pdfPath = args.pdf_path;
      const resolvedPath = resolve(pdfPath);

      if (!existsSync(resolvedPath)) {
        return {
          content: [
            {
              type: "text",
              text: `Error: File not found: ${resolvedPath}`,
            },
          ],
          isError: true,
        };
      }

      try {
        const result = await convertPdf(resolvedPath);

        if (!result.success) {
          return {
            content: [
              {
                type: "text",
                text: `Error: ${result.error}`,
              },
            ],
            isError: true,
          };
        }

        const info = {
          file: resolvedPath,
          pages: result.metadata.pages,
          title: result.metadata.title || "(none)",
          author: result.metadata.author || "(none)",
          subject: result.metadata.subject || "(none)",
          creator: result.metadata.creator || "(none)",
          text_length: result.text.length,
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(info, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    }

    default:
      return {
        content: [
          {
            type: "text",
            text: `Unknown tool: ${name}`,
          },
        ],
        isError: true,
      };
  }
});

/**
 * Start the server
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("PDF to Text MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});

