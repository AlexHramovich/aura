// agntcms channel server.
//
// Shipped as part of the template's Claude Code plugin
// (`.claude-plugin/channel/server.ts` + `.claude-plugin/plugin.json`),
// not as a separate npm package. The wire protocol is identical to the
// previous standalone `@agntcms/mcp-channel` package — only the
// packaging changed (ARCHITECTURE.md §7, §11).
//
// Build/run model:
//   - `server.ts` is the source of truth.
//   - `server.mjs` (alongside this file) is the pre-built artefact and
//     IS checked in. We pre-build to avoid an extra runtime dependency
//     like `tsx`: the template ships `@modelcontextprotocol/sdk` as a
//     regular dep, so `node .claude-plugin/channel/server.mjs` Just
//     Works without additional installs.
//   - Regenerate `server.mjs` with the build command in this directory.
//
// Two transports:
//
//   1. MCP over stdio (talking to Claude Code)
//      - Declares `experimental: { 'claude/channel': {} }` so Claude Code
//        delivers channel notifications as user turns in the agent loop.
//      - Exposes `report_task_done` and `report_task_progress` tools the
//        agent calls to report results back.
//
//   2. HTTP server on agntcms_CHANNEL_PORT (default 4819)
//      - POST /task — Next.js dispatches tasks here; the server formats them
//        as `notifications/claude/channel` and delivers to Claude Code.
//      - GET /health — liveness check used by the AgentBridge's `start()`.
//
// Result flow: tool call → HTTP POST to callback URL → Next.js handler
// applies the result to the task store.

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import * as http from 'node:http'

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const CHANNEL_PORT = Number(process.env['agntcms_CHANNEL_PORT'] ?? 4819)
const DEFAULT_CALLBACK_URL =
  process.env['agntcms_CALLBACK_URL'] ?? 'http://localhost:3000/api/agntcms/mcp'

// ---------------------------------------------------------------------------
// State: task_id → callback_url for routing tool results back
// ---------------------------------------------------------------------------

const taskCallbacks = new Map<string, string>()

// ---------------------------------------------------------------------------
// Instructions injected into Claude Code context
// ---------------------------------------------------------------------------

const INSTRUCTIONS = [
  'Tasks from the agntcms runtime arrive as channel messages.',
  'Each message starts with "task_assigned" followed by task_id, type, and payload fields.',
  '',
  'For every task_assigned message:',
  '1. Parse the task_id, type, and payload.',
  '2. Check your loaded skills for one that covers this task type',
  '   (e.g. agntcms-section-replace for type=section_replace).',
  '   If a skill matches, follow its workflow.',
  '3. Carry out the work using your file tools.',
  '4. Report completion by calling the report_task_done tool with the',
  '   exact task_id and a short human-readable result.',
  '5. For long-running tasks, call report_task_progress one or more times',
  '   before report_task_done.',
  '',
  'Always call report_task_done, even on error — use a result starting',
  'with "Error: " and a short reason. Never leave a task without a',
  'report_task_done call.',
  '',
  'IMPORTANT: Never read image files (png, jpg, jpeg, gif, webp, svg, ico).',
  'Image paths in content JSON are opaque strings — copy them as-is.',
  'You only edit text: JSON content files, TypeScript config, Markdown.',
].join('\n')

// ---------------------------------------------------------------------------
// MCP Server
// ---------------------------------------------------------------------------

const mcp = new Server(
  { name: 'agntcms', version: '0.1.6' },
  {
    capabilities: {
      tools: {},
      experimental: {
        'claude/channel': {},
      },
    },
    instructions: INSTRUCTIONS,
  },
)

// ---------------------------------------------------------------------------
// MCP Tools
// ---------------------------------------------------------------------------

mcp.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'report_task_done',
      description:
        'Report that an assigned task has been completed. Pass the task_id from the task_assigned message and a short human-readable result.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          task_id: {
            type: 'string',
            description: 'The task_id from the task_assigned message',
          },
          result: {
            type: 'string',
            description: 'Short human-readable description of what was done',
          },
        },
        required: ['task_id', 'result'],
      },
    },
    {
      name: 'report_task_progress',
      description:
        'Report incremental progress on a long-running task. Optional — only use for tasks that take more than a few seconds.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          task_id: {
            type: 'string',
            description: 'The task_id from the task_assigned message',
          },
          message: {
            type: 'string',
            description: 'Short progress update',
          },
        },
        required: ['task_id', 'message'],
      },
    },
  ],
}))

const postCallback = async (
  callbackUrl: string,
  body: Record<string, unknown>,
): Promise<void> => {
  const res = await fetch(callbackUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(`callback returned ${String(res.status)}`)
  }
}

mcp.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name } = request.params
  const args = (request.params.arguments ?? {}) as Record<string, unknown>

  switch (name) {
    case 'report_task_done': {
      const taskId = String(args['task_id'] ?? '')
      const result = String(args['result'] ?? '')
      const callbackUrl = taskCallbacks.get(taskId) ?? DEFAULT_CALLBACK_URL

      try {
        await postCallback(callbackUrl, {
          action: 'task_callback',
          event: 'completed',
          task_id: taskId,
          result,
        })
        taskCallbacks.delete(taskId)
        return { content: [{ type: 'text' as const, text: `acknowledged: ${taskId}` }] }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        return {
          content: [{ type: 'text' as const, text: `callback failed: ${msg}` }],
          isError: true,
        }
      }
    }

    case 'report_task_progress': {
      const taskId = String(args['task_id'] ?? '')
      const message = String(args['message'] ?? '')
      const callbackUrl = taskCallbacks.get(taskId) ?? DEFAULT_CALLBACK_URL

      try {
        await postCallback(callbackUrl, {
          action: 'task_callback',
          event: 'progress',
          task_id: taskId,
          message,
        })
        return { content: [{ type: 'text' as const, text: `progress recorded for ${taskId}` }] }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        return {
          content: [{ type: 'text' as const, text: `callback failed: ${msg}` }],
          isError: true,
        }
      }
    }

    default:
      return {
        content: [{ type: 'text' as const, text: `unknown tool: ${name}` }],
        isError: true,
      }
  }
})

// ---------------------------------------------------------------------------
// Task text formatting (mirrors the contract in section-replace SKILL.md)
// ---------------------------------------------------------------------------

const buildTaskAssignedText = (
  taskId: string,
  type: string,
  payload: unknown,
): string => {
  const payloadJson = (() => {
    try {
      return JSON.stringify(payload)
    } catch {
      return '"<unserializable payload>"'
    }
  })()
  return [
    'task_assigned',
    `task_id=${taskId}`,
    `type=${type}`,
    `payload=${payloadJson}`,
    '',
    'Carry out the task and then call report_task_done with the task_id above.',
  ].join('\n')
}

// ---------------------------------------------------------------------------
// HTTP Server
// ---------------------------------------------------------------------------

const readBody = async (req: http.IncomingMessage): Promise<string> => {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(chunk as Buffer)
  }
  return Buffer.concat(chunks).toString('utf-8')
}

const jsonResponse = (
  res: http.ServerResponse,
  status: number,
  body: unknown,
): void => {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

const httpServer = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    jsonResponse(res, 200, { status: 'ok' })
    return
  }

  if (req.method === 'POST' && req.url === '/task') {
    readBody(req)
      .then((raw) => {
        let parsed: Record<string, unknown>
        try {
          parsed = JSON.parse(raw) as Record<string, unknown>
        } catch {
          jsonResponse(res, 400, { error: 'invalid_json' })
          return
        }

        const taskId = parsed['task_id']
        const type = parsed['type']
        const payload = parsed['payload']
        const callbackUrl = parsed['callback_url']

        if (typeof taskId !== 'string' || taskId === '') {
          jsonResponse(res, 400, {
            error: 'missing_field',
            message: 'task_id is required',
          })
          return
        }
        if (typeof type !== 'string' || type === '') {
          jsonResponse(res, 400, {
            error: 'missing_field',
            message: 'type is required',
          })
          return
        }

        const resolvedCallback =
          typeof callbackUrl === 'string' && callbackUrl !== ''
            ? callbackUrl
            : DEFAULT_CALLBACK_URL

        taskCallbacks.set(taskId, resolvedCallback)

        const content = buildTaskAssignedText(taskId, type, payload)

        mcp
          .notification({
            method: 'notifications/claude/channel',
            params: { content, meta: { task_id: taskId, type } },
          })
          .then(() => {
            jsonResponse(res, 200, { ok: true, task_id: taskId })
          })
          .catch((err: unknown) => {
            taskCallbacks.delete(taskId)
            const msg = err instanceof Error ? err.message : String(err)
            jsonResponse(res, 502, {
              error: 'notification_failed',
              message: msg,
            })
          })
      })
      .catch(() => {
        jsonResponse(res, 500, { error: 'internal' })
      })
    return
  }

  jsonResponse(res, 404, { error: 'not_found' })
})

// ---------------------------------------------------------------------------
// Exports for testing (the module is also runnable as a script)
// ---------------------------------------------------------------------------

export { mcp, httpServer, taskCallbacks, buildTaskAssignedText, INSTRUCTIONS }

// ---------------------------------------------------------------------------
// Main — only runs when executed directly, not when imported by tests
// ---------------------------------------------------------------------------

const isDirectRun =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith('/server.mjs') ||
    process.argv[1].endsWith('/server.js') ||
    process.argv[1].endsWith('/server.ts'))

if (isDirectRun) {
  const transport = new StdioServerTransport()
  mcp.connect(transport)
    .then(() => {
      httpServer.listen(CHANNEL_PORT, '127.0.0.1', () => {
        process.stderr.write(
          `agntcms channel server listening on 127.0.0.1:${String(CHANNEL_PORT)}\n`,
        )
      })
    })
    .catch((err: unknown) => {
      process.stderr.write(`agntcms channel server fatal: ${String(err)}\n`)
      process.exit(1)
    })
}
