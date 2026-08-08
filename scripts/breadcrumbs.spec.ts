import assert from "node:assert/strict";
import test from "node:test";
import { createNavbarBreadcrumbs } from "../src/app/breadcrumbs";

const paths = {
  home: "/",
  system: (systemId: string) => `/systems/${systemId}`,
};

const labels = {
  environments: "Environments",
  flows: "System Flows",
  runs: "System Runs",
  schedules: "System Scheduling",
  selectSystem: "Select a System",
  workspace: "Workspace",
};

test("creates a System-owned Environments breadcrumb trail", () => {
  assert.deepEqual(
    createNavbarBreadcrumbs({
      activeSystemId: "Checkout",
      labels,
      paths,
      pathname: "/systems/Checkout/environments",
    }),
    [
      { label: "Workspace", to: "/" },
      { label: "Checkout", to: "/systems/Checkout" },
      { current: true, label: "Environments" },
    ],
  );
});

test("marks the System as current when it has no child resource path", () => {
  assert.deepEqual(
    createNavbarBreadcrumbs({
      activeSystemId: "Checkout",
      labels,
      paths,
      pathname: "/systems/Checkout",
    }),
    [
      { label: "Workspace", to: "/" },
      { current: true, label: "Checkout" },
    ],
  );
});

test("shows the workspace selection state when no System is active", () => {
  assert.deepEqual(
    createNavbarBreadcrumbs({ labels, paths, pathname: "/" }),
    [
      { label: "Workspace", to: "/" },
      { current: true, label: "Select a System" },
    ],
  );
});
