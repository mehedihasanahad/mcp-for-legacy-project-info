import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
dotenv.config();
class MCPServer {
    server;
    dbConfig;
    constructor() {
        this.server = new Server({
            name: 'mcp-typescript-server',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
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
    setupTools() {
        const sayHelloTool = {
            name: 'sayHello',
            description: 'Returns a hello message to test connectivity',
            inputSchema: {
                type: 'object',
                properties: {},
                required: [],
            },
        };
        const listTablesTool = {
            name: 'listTables',
            description: 'Lists all table names in the MySQL database',
            inputSchema: {
                type: 'object',
                properties: {},
                required: [],
            },
        };
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            console.log('📋 Listing available tools...');
            return {
                tools: [sayHelloTool, listTablesTool],
            };
        });
    }
    setupRequestHandlers() {
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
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
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
                console.error(`❌ Error executing tool ${name}:`, errorMessage);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Error: ${errorMessage}`,
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    async handleSayHello() {
        console.log('👋 Executing sayHello tool...');
        const message = 'Hello from MCP server';
        return {
            content: [
                {
                    type: 'text',
                    text: message,
                },
            ],
        };
    }
    async handleListTables() {
        console.log('🗃️  Executing listTables tool...');
        let connection;
        try {
            console.log(`🔗 Connecting to MySQL database at ${this.dbConfig.host}:${this.dbConfig.port}...`);
            connection = await mysql.createConnection(this.dbConfig);
            console.log('✅ Connected to MySQL database');
            const [rows] = await connection.query('SHOW TABLES');
            const tableNames = rows.map((row) => Object.values(row)[0]);
            console.log(`📊 Found ${tableNames.length} tables:`, tableNames);
            const message = tableNames.length > 0
                ? `Tables in database '${this.dbConfig.database}': ${tableNames.join(', ')}`
                : `No tables found in database '${this.dbConfig.database}'`;
            return {
                content: [
                    {
                        type: 'text',
                        text: message,
                    },
                ],
            };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown database error';
            console.error('❌ Database error:', errorMessage);
            return {
                content: [
                    {
                        type: 'text',
                        text: `Error connecting to database: ${errorMessage}`,
                    },
                ],
                isError: true,
            };
        }
        finally {
            if (connection) {
                await connection.end();
                console.log('🔌 Database connection closed');
            }
        }
    }
    async run() {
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
export async function runServer() {
    const server = new MCPServer();
    await server.run();
}
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
if (process.argv[1] === __filename) {
    runServer().catch((error) => {
        console.error('💥 Failed to start server:', error);
        process.exit(1);
    });
}
