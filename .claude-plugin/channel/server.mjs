// server.ts
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from "@modelcontextprotocol/sdk/types.js";
import * as http from "http";
var CHANNEL_PORT = Number(process.env["agntcms_CHANNEL_PORT"] ?? 4819);
var DEFAULT_CALLBACK_URL = process.env["agntcms_CALLBACK_URL"] ?? "http://localhost:3000/api/agntcms/mcp";
var taskCallbacks = /* @__PURE__ */ new Map();
var INSTRUCTIONS = [
  "Tasks from the agntcms runtime arrive as channel messages.",
  'Each message starts with "task_assigned" followed by task_id, type, and payload fields.',
  "",
  "For every task_assigned message:",
  "1. Parse the task_id, type, and payload.",
  "2. Check your loaded skills for one that covers this task type",
  "   (e.g. agntcms-section-replace for type=section_replace).",
  "   If a skill matches, follow its workflow.",
  "3. Carry out the work using your file tools.",
  "4. Report completion by calling the report_task_done tool with the",
  "   exact task_id and a short human-readable result.",
  "5. For long-running tasks, call report_task_progress one or more times",
  "   before report_task_done.",
  "",
  "Always call report_task_done, even on error \u2014 use a result starting",
  'with "Error: " and a short reason. Never leave a task without a',
  "report_task_done call.",
  "",
  "IMPORTANT: Never read image files (png, jpg, jpeg, gif, webp, svg, ico).",
  "Image paths in content JSON are opaque strings \u2014 copy them as-is.",
  "You only edit text: JSON content files, TypeScript config, Markdown."
].join("\n");
var mcp = new Server(
  { name: "agntcms", version: "0.1.6" },
  {
    capabilities: {
      tools: {},
      experimental: {
        "claude/channel": {}
      }
    },
    instructions: INSTRUCTIONS
  }
);
mcp.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "report_task_done",
      description: "Report that an assigned task has been completed. Pass the task_id from the task_assigned message and a short human-readable result.",
      inputSchema: {
        type: "object",
        properties: {
          task_id: {
            type: "string",
            description: "The task_id from the task_assigned message"
          },
          result: {
            type: "string",
            description: "Short human-readable description of what was done"
          }
        },
        required: ["task_id", "result"]
      }
    },
    {
      name: "report_task_progress",
      description: "Report incremental progress on a long-running task. Optional \u2014 only use for tasks that take more than a few seconds.",
      inputSchema: {
        type: "object",
        properties: {
          task_id: {
            type: "string",
            description: "The task_id from the task_assigned message"
          },
          message: {
            type: "string",
            description: "Short progress update"
          }
        },
        required: ["task_id", "message"]
      }
    }
  ]
}));
var postCallback = async (callbackUrl, body) => {
  const res = await fetch(callbackUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`callback returned ${String(res.status)}`);
  }
};
mcp.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name } = request.params;
  const args = request.params.arguments ?? {};
  switch (name) {
    case "report_task_done": {
      const taskId = String(args["task_id"] ?? "");
      const result = String(args["result"] ?? "");
      const callbackUrl = taskCallbacks.get(taskId) ?? DEFAULT_CALLBACK_URL;
      try {
        await postCallback(callbackUrl, {
          action: "task_callback",
          event: "completed",
          task_id: taskId,
          result
        });
        taskCallbacks.delete(taskId);
        return { content: [{ type: "text", text: `acknowledged: ${taskId}` }] };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text", text: `callback failed: ${msg}` }],
          isError: true
        };
      }
    }
    case "report_task_progress": {
      const taskId = String(args["task_id"] ?? "");
      const message = String(args["message"] ?? "");
      const callbackUrl = taskCallbacks.get(taskId) ?? DEFAULT_CALLBACK_URL;
      try {
        await postCallback(callbackUrl, {
          action: "task_callback",
          event: "progress",
          task_id: taskId,
          message
        });
        return { content: [{ type: "text", text: `progress recorded for ${taskId}` }] };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text", text: `callback failed: ${msg}` }],
          isError: true
        };
      }
    }
    default:
      return {
        content: [{ type: "text", text: `unknown tool: ${name}` }],
        isError: true
      };
  }
});
var buildTaskAssignedText = (taskId, type, payload) => {
  const payloadJson = (() => {
    try {
      return JSON.stringify(payload);
    } catch {
      return '"<unserializable payload>"';
    }
  })();
  return [
    "task_assigned",
    `task_id=${taskId}`,
    `type=${type}`,
    `payload=${payloadJson}`,
    "",
    "Carry out the task and then call report_task_done with the task_id above."
  ].join("\n");
};
var readBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
};
var jsonResponse = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};
var httpServer = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    jsonResponse(res, 200, { status: "ok" });
    return;
  }
  if (req.method === "POST" && req.url === "/task") {
    readBody(req).then((raw) => {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        jsonResponse(res, 400, { error: "invalid_json" });
        return;
      }
      const taskId = parsed["task_id"];
      const type = parsed["type"];
      const payload = parsed["payload"];
      const callbackUrl = parsed["callback_url"];
      if (typeof taskId !== "string" || taskId === "") {
        jsonResponse(res, 400, {
          error: "missing_field",
          message: "task_id is required"
        });
        return;
      }
      if (typeof type !== "string" || type === "") {
        jsonResponse(res, 400, {
          error: "missing_field",
          message: "type is required"
        });
        return;
      }
      const resolvedCallback = typeof callbackUrl === "string" && callbackUrl !== "" ? callbackUrl : DEFAULT_CALLBACK_URL;
      taskCallbacks.set(taskId, resolvedCallback);
      const content = buildTaskAssignedText(taskId, type, payload);
      mcp.notification({
        method: "notifications/claude/channel",
        params: { content, meta: { task_id: taskId, type } }
      }).then(() => {
        jsonResponse(res, 200, { ok: true, task_id: taskId });
      }).catch((err) => {
        taskCallbacks.delete(taskId);
        const msg = err instanceof Error ? err.message : String(err);
        jsonResponse(res, 502, {
          error: "notification_failed",
          message: msg
        });
      });
    }).catch(() => {
      jsonResponse(res, 500, { error: "internal" });
    });
    return;
  }
  jsonResponse(res, 404, { error: "not_found" });
});
var isDirectRun = process.argv[1] !== void 0 && (process.argv[1].endsWith("/server.mjs") || process.argv[1].endsWith("/server.js") || process.argv[1].endsWith("/server.ts"));
if (isDirectRun) {
  const transport = new StdioServerTransport();
  mcp.connect(transport).then(() => {
    httpServer.listen(CHANNEL_PORT, "127.0.0.1", () => {
      process.stderr.write(
        `agntcms channel server listening on 127.0.0.1:${String(CHANNEL_PORT)}
`
      );
    });
  }).catch((err) => {
    process.stderr.write(`agntcms channel server fatal: ${String(err)}
`);
    process.exit(1);
  });
}
export {
  INSTRUCTIONS,
  buildTaskAssignedText,
  httpServer,
  mcp,
  taskCallbacks
};
