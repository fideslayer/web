import Script from "next/script";
import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" data-theme="dark">
      <Head />
      <body>
        <Main />
        <Script src="/config.js" strategy="beforeInteractive" />
        <NextScript />
      </body>
    </Html>
  );
}
