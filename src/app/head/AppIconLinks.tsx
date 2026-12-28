// fideslayer/assets is the single source of truth for brand media.
// The header mark comes from app-shell-styles/app-shell.css; these are the favicons.
const faviconUrl = new URL(
  "../../../assets/icons/fideslayer-favicon.svg",
  import.meta.url,
).href;
const faviconIcoUrl = new URL(
  "../../../assets/icons/fideslayer-favicon.ico",
  import.meta.url,
).href;
const appleTouchIconUrl = new URL(
  "../../../assets/icons/fideslayer-apple-touch-icon-180x180.png",
  import.meta.url,
).href;

export function AppIconLinks() {
  return (
    <>
      <link rel="icon" href={faviconIcoUrl} sizes="32x32" />
      <link rel="icon" type="image/svg+xml" href={faviconUrl} />
      <link rel="apple-touch-icon" href={appleTouchIconUrl} />
    </>
  );
}
