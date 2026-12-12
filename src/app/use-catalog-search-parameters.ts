import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Replace catalog filters without a scroll jump or document navigation. */
export function useCatalogSearchParameters() {
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const pathname = usePathname();
  const router = useRouter();
  const replaceSearchParameters = (
    parameters: URLSearchParams | Record<string, string>,
  ) => {
    const query = new URLSearchParams(parameters).toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  };
  return { searchParameters, replaceSearchParameters };
}
