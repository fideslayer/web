// HTTP-only fixture: native CopilotKit discovers, runs and reconnects its agent.
export async function mockThreadRuntime(page) {
  const threads = new Map();
  const requests = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await route.fulfill({
        json: request.url().includes("write-approval")
          ? { alwaysApprovedTools: ["update_system"] }
          : { threads: [] },
      });
      return;
    }
    const body = request.postDataJSON();
    requests.push(body);
    if (body.method === "info") {
      await route.fulfill({
        json: {
          agents: { default: { name: "default", description: "Fixture" } },
        },
      });
      return;
    }
    const input = body.body ?? body;
    const { threadId, runId = "connect-fixture" } = input;
    const isRun = body.method === "agent/run";
    if (isRun) threads.set(threadId, input.messages);
    const messages = threads.get(threadId) ?? [];
    const events = [
      { type: "RUN_STARTED", threadId, runId },
      { type: "MESSAGES_SNAPSHOT", messages },
      { type: "STATE_SNAPSHOT", snapshot: {} },
      {
        type: "RUN_FINISHED",
        threadId,
        runId,
        ...(messages.length
          ? {
              outcome: {
                type: "interrupt",
                interrupts: [
                  {
                    id: "reload-pending",
                    reason: "write_approval",
                    metadata: {
                      actionRequests: [
                        {
                          name: "create_system",
                          args: { name: "Reload proof" },
                        },
                      ],
                    },
                  },
                ],
              },
            }
          : {}),
      },
    ];
    await route.fulfill({
      contentType: "text/event-stream",
      body: events
        .map((event) => `data: ${JSON.stringify(event)}\n\n`)
        .join(""),
    });
  });
  return { threads, requests };
}
