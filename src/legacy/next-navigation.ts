// Vite/Storybook-only adapter for shared Next-native views. No history bridge.
import { useMemo } from "react";
import {
  useLocation,
  useNavigate,
  useParams as useLegacyParams,
} from "react-router-dom";

export function usePathname() {
  return useLocation().pathname;
}
export function useSearchParams() {
  return new URLSearchParams(useLocation().search);
}
export function useParams() {
  const params = useLegacyParams();
  const { pathname } = useLocation();
  const systemId = /\/systems\/([^/]+)/.exec(pathname)?.[1];
  return {
    ...params,
    ...(systemId ? { systemId: decodeURIComponent(systemId) } : {}),
  };
}
export function useRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string) => {
        void navigate(href);
      },
      replace: (href: string) => {
        void navigate(href, { replace: true });
      },
      back: () => {
        void navigate(-1);
      },
      forward: () => {
        void navigate(1);
      },
    }),
    [navigate],
  );
}
