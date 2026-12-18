import type { CoverageItem } from "../coverage/coverage-types";

const base: Pick<
  CoverageItem,
  "flow_id" | "checker" | "run_id" | "evidence_refs" | "evidence_strength"
> = {
  flow_id: null,
  checker: null,
  run_id: null,
  evidence_refs: [],
  evidence_strength: null,
};

// Real data from auth-service#263 at head 995876f (run 009e829e).
export const AUTH_SERVICE_263: CoverageItem[] = [
  {
    ...base,
    area_id: "a1",
    kind: "code",
    title: "Invite email code",
    files: ["src/invitation_email/*"],
    flow_id: "f-tests",
    checker: "cargo nextest · 257 passed",
    status: "checked",
    run_id: "009e829e",
    evidence_refs: ["note-1"],
    evidence_strength: "standard",
  },
  {
    ...base,
    area_id: "a2",
    kind: "dependencies",
    title: "Dependencies",
    files: ["Cargo.toml", "Cargo.lock"],
    flow_id: "f-lint",
    checker: "cargo clippy -D warnings, build",
    status: "checked",
    run_id: "009e829e",
    evidence_refs: ["note-2"],
    evidence_strength: "standard",
  },
  {
    ...base,
    area_id: "a3",
    kind: "email",
    title: "How the email looks to the invitee",
    files: ["email-templates/workspace-invite.html"],
    flow_id: "f-email",
    checker: "Email renders in Gmail",
    status: "not_checked",
  },
  {
    ...base,
    area_id: "a4",
    kind: "build_deploy",
    title: "Image build and deploy",
    files: ["Dockerfile", ".gitmodules", ".github/workflows/*"],
    flow_id: "f-image",
    checker: "Staging image builds",
    status: "not_checked",
  },
];
