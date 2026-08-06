# TODO

## Agent platform extraction

- [ ] Move the user-facing agent, runtime integration, session history, and related UI into a separate repository.
  - Preserve the current web app integration boundary.
  - Define the new repository's runtime/API ownership and deployment path.
  - Migrate visual evidence and browser smoke coverage with the agent implementation.

## Agent history

- [ ] Support browsing, opening, creating, and deleting saved agent sessions through the runtime thread API.
- [ ] Add empty, loading, unavailable, and archived-session states for history.
