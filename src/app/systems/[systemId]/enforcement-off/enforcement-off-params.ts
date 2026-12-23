const REPOSITORY_PATTERN = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const PR_NUMBER_PATTERN = /^\d+$/;
const HEAD_SHA_PATTERN = /^[0-9a-fA-F]{7,40}$/;

export type EnforcementOffParams = {
  repository: string;
  pr: string;
  sha: string;
};

// ponytail: query params only shape copy and subtitle text; invalid values are dropped, not reported.
export function readEnforcementOffParams(
  search: { get(name: string): string | null } | null | undefined,
): EnforcementOffParams {
  const read = (name: string) => search?.get(name)?.trim() ?? "";
  const repository = read("repository");
  const pr = read("pr");
  const sha = read("sha");
  return {
    repository: REPOSITORY_PATTERN.test(repository) ? repository : "",
    pr: PR_NUMBER_PATTERN.test(pr) ? pr : "",
    sha: HEAD_SHA_PATTERN.test(sha) ? sha : "",
  };
}

// The PR gate pages draw their own Figma header, so they render without the app shell chrome.
const GATE_PAGE_PATH =
  /\/systems\/[^/]+\/(?:enforcement-off|no-run|not-applicable|runs\/[^/]+\/(?:verdict|report(?:\/(?:flows\/[^/]+|metadata))?))\/?$/;

export function isGatePagePath(pathname: string): boolean {
  return GATE_PAGE_PATH.test(pathname);
}
