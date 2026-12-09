import Head from "next/head";

// Placeholder page; design comes later. Public: the GitHub check links here.
// It lives in `pages/` so it skips the signed-in app layout.
export default function NoRunPage() {
  return (
    <main>
      <Head>
        <title>FidesLayer: no run</title>
      </Head>
      <h1>No run</h1>
      <p>FidesLayer has no run for this pull request commit.</p>
    </main>
  );
}
