import Script from "next/script";
import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" data-theme="dark">
      <Head>
        {/* Runtime settings must run before the app script reads them. */}
        <script src="/runtime-config.js" />
      </Head>
      <body>
        <Main />
        <Script src="/config.js" strategy="beforeInteractive" />
        <NextScript />
      </body>
    </Html>
  );
}
