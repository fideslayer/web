# Assistant browser observability

Browser receipts use the existing `fideslayer-web` OTLP exporter and `/v1/traces`
proxy to the existing collector/Tempo. They do not appear in runtime Loki logs.
No diagnostics endpoint, collector service, SDK patches, or history product changes
are introduced. Set `VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=/v1/traces` at build
time (the Dockerfile default); Next maps this public setting into the shared client.
The exporter is opt-in. Missing configuration makes the observer inert. Subscriber,
storage, timer, DOM, and telemetry failures are best effort and cannot reject chat.

## Correlation contract

Every receipt is a short, ended OTel span named `agent.browser.<event>` so an
unfinished stream can export its earlier receipts. Only validated UUID `runId`
and `threadId` and `previousThreadId`, finite nonnegative `duration_ms`, `content_count`, `message_count`,
`expected_count`, and `previous_count` are attributes. Identifiers are trace attributes, not metric
labels. No message content, prompt, response, error message, tool name/arguments,
token, account identifier, email, or URL is exported. The export boundary also
removes automatic HTTP/document span URLs, arbitrary attributes, links, and
status messages. Those spans keep the HTTP method and status, a route template
(identifiers become `:id`), the registry host (`server.address`), and fixed
registry codes. Their only events are `registry.no_workspace` with its code and
`exception` with its type; exception messages and stacks are never exported.

`initialized` is the SDK's `onRunInitialized` callback, which also fires for
connect/history requests. `submitted` additionally requires a preceding local
user-message addition (`onNewMessage` without a run input). It does not represent
all possible programmatic submissions or tool continuations. `started` uses the
actual RUN_STARTED run/thread IDs. Each server start in a replay request gets
independent, immutable correlation, counters, terminal state, and pending DOM
receipts. The request UUID remains on initialized/submitted; it is not overwritten.
`first_content` means nonempty text delta or tool-call start reached the SDK;
`content_count` counts these events, not tokens or characters. `completed`, `empty`
(no live content events), `interrupted`, `failed`, and `aborted` are finite terminal
outcomes. Abort uses the public HTTP agent signal or the fixed AbortError type;
finalization without an explicit terminal event or abort is `finalized_unknown`.
An empty live stream does not mean loaded history was empty.

Receipts capture active OTel context at SDK initialization and explicitly reuse
that context for subsequent callbacks, even across asynchronous stream delivery.
They do not install a synthetic active parent around SDK fetch. Existing HTTP
instrumentation can propagate whatever context is actually active when a request
is made; its presence does **not** prove that async stream receipts and runtime
execution share one distributed trace. Correlate browser Tempo spans with runtime
Loki `agent.run.*` events by exact `runId` and `threadId`; use runtime `traceId` to
open its trace separately when necessary. Invalid/non-UUID IDs are omitted, never
replaced with user-controlled strings. A replay's initialization ID can differ
from subsequent server run IDs.

## Rendered receipt and missing receipt

A supported `useAgent({ agentId: "default" })` subscription is mounted under
CopilotKit and replaced when the SDK replaces its provisional agent. A core
`onAgentRunStarted` subscription also observes actual runtime thread clones. The observer
never modifies the engine, request, or messages. Both production consumers use
`AgentChatView` inside CopilotChat’s configuration. Its display-contents wrapper
registers a DOM root against the concrete `useAgent()` object, including clones.
Registrations are removed on unmount and agent replacement.

`dom_received` is separate from SDK receipt. The installed SDK's
`data-testid="copilot-assistant-message"` and `data-message-id` are matched only
inside roots registered by that agent, in either `.user-facing-agent-chat` or
`.agent-assistant-chat`. Observation never searches the document. A content
container must have child nodes and must be newly mounted or changed since that
message's first content callback. Preexisting unchanged same-ID DOM and another
agent instance's DOM cannot acknowledge a pending receipt. Scoped mutation
observers also follow late root registration and replacement.

The baseline retains weak DOM identities and numeric fingerprints only. Text is
read transiently to detect character-data updates, including commits during a
stall's disconnected interval; no text, HTML, or fingerprints are exported or
persisted. Fingerprint collisions can suppress a change receipt. Message IDs are
bounded local comparisons. The baseline survives stall recovery until bounded
run cleanup; no observer remains active during a permanent stall.
This is a structural render signal, not proof of visibility, correct semantic
content, accessibility, or a human reading the response. SDK markup changes may
require updating the selector; the real SDK browser test protects that contract.
Tool renderers without a matching message content structure may lack this signal.

A run with SDK content but no matching DOM receipt within 10 seconds after finish
emits `receipt_missing`. No progress for 60 seconds emits `stalled` (a long tool
execution can legitimately trigger it). Both are harmless telemetry timers; they
do not abort or retry chat. Disconnect, replacement, unmount, and terminal paths
clean observers and timers. At most four observed SDK agent instances, 32 request routes and 32 retained
server/request receipt states per instance, and 128 message IDs
per run are retained. Eviction/unmount of an unfinished observation emits `disposed`, not a
fabricated abort or failure.

## History counts across reload

A single tab-local sessionStorage entry holds only the previous observed message
count and validated own SDK/runtime thread UUID. No account identity is safely
available to this observer, so this uses the trusted thread-identity fallback:
only the exact same UUID is eligible for comparison. It never restores a product
thread or messages. A new/different thread or fresh/blocked storage reports
`history_expected_unknown`, including a legitimate empty session. New thread
counts replace the single entry; closing the tab clears its storage lifetime.
The entry must not be used as an account identifier or to share history across
accounts.

When a validated different UUID follows a nonempty stored tab history,
`history_replaced` reports `previousThreadId`, `previous_count`, current `threadId`,
and the SDK's current `message_count` at attachment/run initialization, without
waiting for a snapshot. This detects a new empty SDK instance after reload even
when no history request runs. It reports an identity transition, **not confirmed
data loss or its cause**: deliberate new chat, account changes, and provisional
SDK replacements can produce the same receipt. Counts across different UUIDs are
not comparable; the new thread's snapshot expectation still remains unknown.
Replacement is independent of snapshot status, so it can accompany
`history_expected_unknown`. Same-thread absence remains `history_missing`.
No navigation inference or intent/account labels are stored or exported.

A MESSAGES_SNAPSHOT is the authoritative loaded-count receipt. Against an
established same-thread baseline, fewer messages emits `history_mismatch`; equal
or greater emits `history_loaded`. No snapshot within 10 seconds emits
`history_missing` only with an established baseline. A completed observed run
updates the baseline from the SDK message count. Deliberate deletion, trimming,
compaction, or partial history snapshots can cause a mismatch false positive.
A snapshot arriving after the timeout does not retroactively change the timeout
receipt. This is observation only; it does not fix or guarantee history recovery.

## Exercise real receipts

1. Build/run the web app with the OTLP setting above and the normal authenticated
   agent runtime and existing collector reachable. Next and Vite proxy `/v1/traces`
   and `/api/copilotkit`; no new service is needed.
2. Submit a normal assistant request. In Tempo search for
   `{ resource.service.name = "fideslayer-web" && name = "agent.browser.submitted" }`.
   Copy its `runId`, then search `{ span.runId = "<UUID>" }` for started,
   first_content, dom_received, and completed receipts. HTTP spans intentionally
   contain no URLs. No browser log line in Loki is expected.
3. Search existing runtime Loki JSON logs for the same exact `runId`/`threadId`.
   Open the runtime's logged `traceId` in Tempo. Do not assume identical browser
   and server trace IDs. Validate the collector actually receives spans; a local
   callback test alone does not establish deployed collector connectivity.
4. Stop a running chat to exercise aborted. A successful zero-content SSE stream
   exercises empty. Block receipt/rendering or stall a stream to exercise the
   timeouts. Reload the same product thread to compare a previously established
   count; a generated replacement UUID after nonempty history emits history_replaced
   even without a snapshot, while its snapshot expectation remains unknown.

`pnpm test:browser src/agent/browser-observability-tests/browser-observability.browser.test.tsx
src/agent/browser-observability-tests/browser-lifecycle.browser.test.ts src/agent/browser-history*.browser.test.ts
src/agent/browser-dom*.browser.test.ts src/agent/browser-replay-tests/browser-replay*.browser.test.*
src/agent/browser-observability-tests/browser-preexisting.browser.test.tsx` uses the real installed HTTP/SSE SDK,
CopilotKit provider, and CopilotChat DOM. Reload reconstruction creates a new SDK
and subscription with only sessionStorage surviving. The exporter tests verify
that secret-bearing automatic span names, attributes, events, and errors are
removed before OTLP serialization.

Client crashes, page termination, offline networks, exporter/collector failure,
and sampling can lose all receipts, including timeout receipts. Detection is not
guaranteed. External monitoring must compare expected runtime runs against missing
browser telemetry and monitor collector health, allowing for sampling and loss.
