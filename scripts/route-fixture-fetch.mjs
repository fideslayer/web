// Only deterministic local fixture reads may recover from a reset connection.
// Playwright retries ECONNRESET only; exhausted retries and other errors reject.
export async function fetchFixtureRoute(route, port) {
  const request = route.request();
  const url = new URL(request.url());
  return route.fetch({
    url: `http://127.0.0.1:${port}${url.pathname}${url.search}`,
    maxRetries: request.method() === "GET" ? 1 : 0,
  });
}
