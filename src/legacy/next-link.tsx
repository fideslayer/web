// Vite/Storybook-only adapter. Never included in the Next build.
import { forwardRef, type ComponentProps } from "react";
import { Link } from "react-router-dom";
import type NextLink from "next/link";
const LegacyNextLink = forwardRef<
  HTMLAnchorElement,
  ComponentProps<typeof NextLink>
>(function LegacyNextLink(
  { href, prefetch: _prefetch, scroll: _scroll, ...props },
  ref,
) {
  return (
    <Link
      {...props}
      ref={ref}
      to={
        typeof href === "string"
          ? href
          : {
              pathname: href.pathname ?? undefined,
              search: href.search ?? undefined,
              hash: href.hash ?? undefined,
            }
      }
    />
  );
});
export default LegacyNextLink;
