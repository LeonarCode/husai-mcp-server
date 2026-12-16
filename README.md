# husai-mcp-server

A [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server built with **Node.js and TypeScript**. It lets AI assistants browse tourist destinations and manage content posts (drafts) stored in a local **SQLite** database through **Prisma**.

It runs over **stdio** for local AI tools (Claude Code, Gemini CLI) and also has a **Streamable HTTP** entry point for remote clients.

## Features

- 8 MCP tools for destinations and posts (see [Tools](#tools))
- Input validation with [zod](https://zod.dev), business rules in a service layer
- Prisma 7 with SQLite (`better-sqlite3` adapter), so there is no database server to install
- Layered design: `mcp-server` (tools) → `services` → `repositories` → Prisma
- Safe error handling: expected problems (for example "Post #5 not found") are returned to the AI as tool errors, while unexpected errors are logged to stderr only

## Tools

| Tool | Description | Inputs |
| --- | --- | --- |
| `ping` | Test tool that returns a greeting | `name` |
| `list_destinations` | List destinations, optionally filtered by name or location | `keyword?` |
| `get_destination` | Get one destination including its posts | `id` |
| `search_posts` | Search posts by keyword in the title or content | `keyword`, `limit?` (1-20, default 10) |
| `list_posts` | List posts, optionally by status or destination | `status?` (`draft`, `planned`, `published`), `destination_id?`, `limit?` (1-50, default 20) |
| `get_post` | Get one post including its status and destination | `id` |
| `create_draft` | Create a new draft post for a destination | `destination_id`, `title`, `content`, `plannedDate?` (ISO 8601) |
| `update_draft` | Update the title or content of a draft (only drafts can be edited) | `id`, `title?`, `content?` |

Read-only tools are annotated as such, so AI clients can run them without extra confirmation. `create_draft` and `update_draft` change data.

## Requirements

- Node.js 20 or newer (22 recommended)
- npm

## Quick start

```bash
git clone https://github.com/LeonarCode/husai-mcp-server.git
cd husai-mcp-server

npm install

# Prisma CLI reads the database location from .env
echo 'DATABASE_URL="file:./database.db"' > .env

npx prisma generate        # generate the Prisma client into src/generated
npx prisma migrate deploy  # create database.db with the tables

npm run build              # compile TypeScript to dist/
```

<!-- TODO: add the seed command here if the project has a seed script. -->

Check that it works with the [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

Open the link it prints, go to the **Tools** tab, and run `ping` or `list_destinations`.

## Connect to AI tools

Run `npm run build` first. Rebuild after every code change, because the clients run the compiled `dist/` files.

### Claude Code

From the project root:

```bash
claude mcp add husai -- node "$(pwd)/dist/index.js"
```

Open `claude` and type `/mcp` to confirm that `husai` is connected and shows 8 tools. Then try a prompt such as "list the destinations".

### Gemini CLI

This repo includes a `gemini-extension.json` manifest. From the project root:

```bash
gemini extensions link .
```

Start `gemini` and type `/mcp` to check the connection. Gemini CLI loads extensions on startup, so restart it after rebuilding.

### Remote clients (HTTP)

For clients that connect over the internet, the server has a stateless Streamable HTTP endpoint:

```bash
node dist/http.js
```

- MCP endpoint: `http://localhost:3000/mcp`
- Health check: `http://localhost:3000/health`
- Port can be changed with the `PORT` environment variable

Claude.ai, the Gemini app and ChatGPT reach servers from their own cloud, so a local server needs a public HTTPS URL (for example through a tunnel) before they can use it. See the [roadmap](#roadmap).

> **Security:** the HTTP endpoint has no authentication yet and exposes tools that write data (`create_draft`, `update_draft`). Do not expose it publicly until authentication is added.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | `database.db` in the project root | Used by the Prisma CLI. The server only uses it when it is an absolute path (`file:/...`). A relative path depends on where the process is launched, so the server falls back to the project root instead. |
| `PORT` | `3000` | Port of the HTTP entry point |

The stdio entry point does not load `.env`: stdout is reserved for the MCP protocol, so it writes logs to stderr only.

## Project structure

```
husai-mcp-server/
├── prisma/                  # schema.prisma and migrations
├── prisma7.config.ts        # Prisma CLI configuration
├── gemini-extension.json    # Gemini CLI extension manifest
├── src/
│   ├── index.ts             # stdio entry point
│   ├── http.ts              # Streamable HTTP entry point (Express)
│   ├── mcp-server/          # tool registration
│   ├── models/              # zod input schemas
│   ├── services/            # business rules
│   ├── repositories/        # Prisma queries
│   ├── lib/                 # Prisma client, errors, tool-result helper
│   └── generated/           # Prisma client (generated, git-ignored)
└── database.db              # SQLite file (git-ignored)
```

## Development

Run the server without building:

```bash
npx tsx src/index.ts   # stdio
npx tsx src/http.ts    # HTTP
```

After changing `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name describe_your_change
```

## Roadmap

- [x] stdio server (Claude Code)
- [x] Gemini CLI extension manifest
- [x] Streamable HTTP endpoint
- [ ] Authentication for remote use (API key or OAuth)
- [ ] Claude Code plugin packaging
- [ ] Public endpoint for Claude.ai, the Gemini app and ChatGPT

## Tech stack

Node.js, TypeScript, [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk), Prisma 7, SQLite (`better-sqlite3`), zod, Express.

## Author

[LeonarCode](https://github.com/LeonarCode)