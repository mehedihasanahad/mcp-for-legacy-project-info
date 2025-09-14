# MCP TypeScript Server# Simple MCP Server



A Model Context Protocol (MCP) server implementation using the official TypeScript SDK with MySQL database integration.A simple Model Context Protocol (MCP) server implementation in Node.js with MySQL integration.



## Features## Features



- ✅ Built with official `@modelcontextprotocol/sdk`- **sayHello**: Returns "Hello from MCP server" to test connectivity

- ✅ TypeScript support with full type safety- **listTables**: Connects to MySQL database and lists all table names

- ✅ Environment variable configuration via `.env` file- JSON-RPC 2.0 protocol compliance

- ✅ MySQL database integration using `mysql2/promise`- Debug logging for incoming requests

- ✅ Two built-in tools:

  - `sayHello`: Simple connectivity test## Setup

  - `listTables`: Lists all MySQL database tables

- ✅ Comprehensive logging for debugging1. Install dependencies:

- ✅ ESNext modules with Node.js 18+ support```bash

npm install

## Requirements```



- Node.js 18+ (recommended)2. Configure MySQL connection (optional):

- MySQL database (optional, for `listTables` tool)```bash

export DB_HOST=localhost

## Installationexport DB_USER=root

export DB_PASSWORD=your_password

1. Install dependencies:export DB_NAME=your_database

   ```bash```

   npm install

   ```## Usage



2. Create your environment configuration:### Run the server:

   ```bash```bash

   cp .env.example .envnode mcp-server.js

   ``````



3. Edit `.env` with your database credentials:### Run tests:

   ```env```bash

   DB_HOST=localhostnpm test

   DB_USER=root```

   DB_PASS=your_password_here

   DB_NAME=test## MCP Protocol

   DB_PORT=3306

   ```The server implements the following MCP methods:

- `initialize`: Initialize the server

## Usage- `tools/list`: List available tools

- `tools/call`: Execute a specific tool

### Development Mode (TypeScript)

Run directly with ts-node:## Tools

```bash

npm run dev### sayHello

# or- **Description**: Returns a hello message to test connectivity

npx ts-node --esm src/server.ts- **Parameters**: None

```- **Returns**: "Hello from MCP server"



### Production Mode (Compiled JavaScript)### listTables

1. Build the TypeScript:- **Description**: Lists all table names in the MySQL database

   ```bash- **Parameters**: None

   npm run build- **Returns**: List of table names or error message if connection fails

   ```

2. Start the server:
   ```bash
   npm start
   # or
   node dist/server.js
   ```

### Using the exported runServer function
```typescript
import { runServer } from './dist/server.js';

await runServer();
```

## Project Structure

```
├── src/
│   └── server.ts          # Main MCP server implementation
├── dist/                  # Compiled JavaScript output
├── .env.example          # Environment variables template
├── .env                  # Your environment configuration
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
└── README.md             # This file
```

## Tools Available

### `sayHello`
- **Description**: Returns a hello message to test connectivity
- **Parameters**: None
- **Returns**: Simple greeting message

### `listTables`
- **Description**: Lists all table names in the configured MySQL database
- **Parameters**: None
- **Returns**: Comma-separated list of table names or error message
- **Note**: Gracefully handles database connection failures

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | MySQL server hostname |
| `DB_USER` | `root` | MySQL username |
| `DB_PASS` | `` | MySQL password |
| `DB_NAME` | `test` | MySQL database name |
| `DB_PORT` | `3306` | MySQL server port |

## Development

The server includes comprehensive logging to help with debugging:
- 🚀 Server startup messages
- 📋 Tool listing requests
- 🔧 Tool execution calls
- 🗃️ Database operations
- ❌ Error handling

All requests are logged to the console for debugging purposes.

## Error Handling

The server gracefully handles:
- Database connection failures
- Invalid tool requests
- Malformed JSON-RPC requests
- Missing environment variables

## TypeScript Configuration

The project uses strict TypeScript settings with:
- ESNext modules
- Node.js 18+ target
- Full type checking enabled
- Source maps for debugging

## Dependencies

### Runtime
- `@modelcontextprotocol/sdk`: Official MCP TypeScript SDK
- `mysql2`: MySQL client with Promise support
- `dotenv`: Environment variable loading

### Development
- `typescript`: TypeScript compiler
- `ts-node`: TypeScript execution engine
- `@types/node`: Node.js type definitions

## License

MIT License