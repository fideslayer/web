import { usePathname, useSearchParams } from "next/navigation";

export function useRunHistoryReturnTo(): string {
  const pathname = usePathname() ?? "/";
  const routeSearch = useSearchParams()?.toString() ?? "";
  const search = routeSearch ? `?${routeSearch}` : "";
  return `${pathname}${search}`;
}
