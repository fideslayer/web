// English copy for the MCP approval screens. The lazy-loaded approval page imports it.
export const en = {
  brand: "FidesLayer",
  noWorkspaceStatus: "No workspace",
  noWorkspaceTitle: "Create a workspace first",
  noWorkspaceDescription:
    "An agent gets access to one workspace. You have none yet. Create one, then connect the agent again.",
  noWorkspaceAction: "Create a workspace",
  workspacesLoading: "Checking your workspaces…",
  workspacesError: "We could not check your workspaces. Try again.",
  workspacesRetry: "Try again",
  approveLabel: "Approve agent access",
  limitedRecommended: "Limited is recommended",
  allowTitle: "Allow this app to use FidesLayer?",
  allowTitleNamed: "Allow {client} to use FidesLayer?",
  sectionWho: "Who and where",
  sectionWhat: "What it can do",
  appLabel: "App",
  appUnnamed: "This app",
  appNameNote: "Name given by the app. FidesLayer cannot check it.",
  accessGoesTo: "Access goes to",
  accessThisComputer: "This computer · {target}",
  accessGoesToNote: "Only an app running on this computer receives the access.",
  signedInAs: "Signed in as",
  notYouSignOut: "Not you? Sign out",
  workspacesLabel: "Workspaces",
  systemsLabel: "{workspace} · Systems",
  allSystems: "All Systems",
  removeWorkspace: "Remove",
  addWorkspace: "+ Add workspace",
  addWorkspaceUnavailable: "Adding a workspace is not supported yet.",
  presetLimited: "Limited",
  presetLimitedLines: [
    "Sees Flows, Runs, reports.",
    "Starts and finishes test runs.",
    "Staging and preview only.",
  ],
  presetSameAsYou: "Same as you",
  presetSameAsYouLines: ["Everything you can do.", "Follows your access."],
  sameAsYouRisk: "Includes production and approvals",
  customize: "Customize per workspace and system",
  customizeUnavailable: "Per-workspace access is not supported yet.",
  itCannot: "It cannot",
  itCannotBody:
    "Do more than you can. If your access shrinks, its access shrinks too.",
  footerNote:
    "After Allow, you go back to the app. Remove access any time in Settings → Connected agents.",
  footerNoteNamed:
    "After Allow, you go back to {client}. Remove access any time in Settings → Connected agents.",
  deny: "Deny",
  allow: "Allow",
  invalidStatus: "Request not valid",
  invalidTitle: "This request cannot be approved",
  invalidDescription:
    "The app sent a request FidesLayer does not accept, so nothing was shared. Connect again from the app.",
  expiredStatus: "Link expired",
  expiredTitle: "This request expired",
  expiredDescription:
    "Nothing was shared. Start again from the app: in Claude Code, run /mcp.",
  expiredAction: "Open FidesLayer",
};

export type McpAuthorizationCopy = typeof en;
