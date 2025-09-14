import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  TextContent,
  Tool,
  CallToolRequest,
} from '@modelcontextprotocol/sdk/types.js';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Load environment variables
dotenv.config();

interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port?: number;
}

class MCPServer {
  private server: Server;
  private dbConfig: DatabaseConfig;

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-typescript-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'test',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    };

    this.setupTools();
    this.setupRequestHandlers();
  }

  private setupTools(): void {
    // Define the sayHello tool
    const sayHelloTool: Tool = {
      name: 'sayHello',
      description: 'Returns a hello message to test connectivity',
      inputSchema: {
        type: 'object',
        properties: {},
        required: [],
      },
    };

    // Define the listTables tool
    const listTablesTool: Tool = {
      name: 'listTables',
      description: 'Lists all table names in the MySQL database',
      inputSchema: {
        type: 'object',
        properties: {},
        required: [],
      },
    };

    // Register tools with the server
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      console.log('📋 Listing available tools...');
      return {
        tools: [sayHelloTool, listTablesTool],
      };
    });
  }

  private setupRequestHandlers(): void {
    this.server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest) => {
      const { name, arguments: args } = request.params;
      
      console.log(`🔧 Calling tool: ${name}`, args ? `with args: ${JSON.stringify(args)}` : '');

      try {
        switch (name) {
          case 'sayHello':
            return await this.handleSayHello();
          case 'listTables':
            return await this.handleListTables();
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error(`❌ Error executing tool ${name}:`, errorMessage);
        
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${errorMessage}`,
            } as TextContent,
          ],
          isError: true,
        };
      }
    });
  }

  private async handleSayHello() {
    console.log('👋 Executing sayHello tool...');
    const message = 'Hello from MCP server';
    
    return {
      content: [
        {
          type: 'text',
          text: message,
        } as TextContent,
      ],
    };
  }

  private async handleListTables() {
    console.log('🗃️  Executing listTables tool...');
    let connection: mysql.Connection | undefined;

    try {
      console.log(`🔗 Connecting to MySQL database at ${this.dbConfig.host}:${this.dbConfig.port}...`);
      connection = await mysql.createConnection(this.dbConfig);
      console.log('✅ Connected to MySQL database');

      const [rows] = await connection.query('SHOW TABLES');
      const tableNames = (rows as any[]).map((row) => Object.values(row)[0] as string);

      console.log(`📊 Found ${tableNames.length} tables:`, tableNames);
      const message = tableNames.length > 0 
        ? `Tables in database '${this.dbConfig.database}': ${tableNames.join(', ')}`
        : `No tables found in database '${this.dbConfig.database}'`;

      return {
        content: [
          {
            type: 'text',
            text: message,
          } as TextContent,
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown database error';
      console.error('❌ Database error:', errorMessage);
      
      return {
        content: [
          {
            type: 'text',
            text: `Error connecting to database: ${errorMessage}`,
          } as TextContent,
        ],
        isError: true,
      };
    } finally {
      if (connection) {
        await connection.end();
        console.log('🔌 Database connection closed');
      }
    }
  }

  public async run(): Promise<void> {
    console.log('🚀 Starting MCP TypeScript Server...');
    console.log('📡 Listening for JSON-RPC requests on stdin/stdout');
    console.log('🔧 Available tools: sayHello, listTables');
    console.log('🏗️  Database config:', {
      host: this.dbConfig.host,
      port: this.dbConfig.port,
      user: this.dbConfig.user,
      database: this.dbConfig.database,
    });

    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    console.log('✅ MCP Server connected and ready!');
  }
}

// Export the runServer function as requested
export async function runServer(): Promise<void> {
  const server = new MCPServer();
  await server.run();
}

// If this file is run directly, start the server
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (process.argv[1] === __filename) {
  runServer().catch((error) => {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  });
}