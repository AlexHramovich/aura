// FROZEN — do not edit. Framework file managed by agntcms.
//
// Module-level singletons shared across the frozen route handlers.
//
// Why module-level and not per-request:
//
// - The runtime is stateless: it holds no request-scoped data. Rebuilding
//   it per request would pointlessly re-allocate the same closure on every
//   hit.
//
// - The AgentBridge checks liveness of the external MCP channel server.
//   Binding its lifetime to a module-level singleton is the correct choice.
//
// - The TaskStore is in-memory. Creating it per request would lose all
//   pending tasks on the next request. Module-level is required.
//
// Next.js App Router running in Node.js (not Edge Runtime) preserves
// module state across requests within a single process. This file
// correctly exploits that guarantee. Do not import this file from any
// Edge-runtime segment.
//
// In development, Next.js HMR re-evaluates server modules on every file
// change. Without globalThis caching, the bridge resets to 'stopped' and
// the task store loses all pending tasks every time Claude Code writes a
// content file. The g.__agntcms_* slots below survive re-evaluation because
// globalThis outlives any individual module evaluation in the same process.
// contentAdapter and runtime are stateless closures — they don't need this.

import { createRuntime } from '@agntcms/next/server'
import { createAgentBridge, createTaskStore, createPreviewTokenStore } from '@agntcms/next/handlers'
import config from '@/agntcms/config'

export const contentAdapter = config.contentAdapter
export const assetAdapter = config.assetAdapter

export const runtime = createRuntime({
  contentAdapter,
})

// Persist stateful singletons across Next.js HMR re-evaluations in dev mode.
const g = globalThis as unknown as {
  __agntcms_taskStore?: ReturnType<typeof createTaskStore>
  __agntcms_bridge?: ReturnType<typeof createAgentBridge>
  __agntcms_previewTokenStore?: ReturnType<typeof createPreviewTokenStore>
}

export const taskStore = g.__agntcms_taskStore ??= createTaskStore()

const channelCallbackUrl = process.env['agntcms_CALLBACK_URL']

export const bridge = g.__agntcms_bridge ??= createAgentBridge({
  taskStore,
  channelPort: Number(process.env['agntcms_CHANNEL_PORT'] ?? 4819),
  ...(channelCallbackUrl !== undefined ? { callbackUrl: channelCallbackUrl } : {}),
})

export const previewTokenStore = g.__agntcms_previewTokenStore ??= createPreviewTokenStore()
