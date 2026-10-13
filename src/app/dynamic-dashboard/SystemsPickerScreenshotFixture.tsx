import { useState } from "react";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { useTranslation } from "../../i18n";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { SystemsContextBar } from "./SystemsContextBar";
import {
  filterSystemsPicker,
  normalizeSystemsPickerQuery,
} from "./systems-picker-search";
import { systemsPickerRegions } from "./systems-picker-regions";

const systems = [
  "Commerce",
  "Payments",
  "Identity",
  "Inventory",
  "Shipping",
  "Analytics",
  "Support",
  "Notifications",
  "Billing",
  "Search",
].map((name, index) => ({ id: `fixture-${String(index)}`, name }));

/** Deterministic route-only evidence; never uses a live thread or account. */
export function SystemsPickerScreenshotFixture() {
  const { t, locale } = useTranslation();
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const filteredSystems = filterSystemsPicker(systems, search, locale);
  const pages = Math.max(1, Math.ceil(filteredSystems.length / 8));
  const currentPage = Math.min(page, pages - 1);
  const updateSearch = (query: string) => {
    setSearch(query);
    setPage(0);
  };
  return (
    <div className="systems-dashboard">
      <SystemsContextBar
        name={systems.find(({ id }) => id === selectedId)?.name}
        open={open}
        canShow
        pending={false}
        failed={false}
        search={search}
        filteredCount={filteredSystems.length}
        totalCount={systems.length}
        page={currentPage}
        pages={pages}
        onSearchChange={updateSearch}
        onShow={() => setOpen(true)}
        onClose={() => setOpen(false)}
        onClear={() => setSelectedId(undefined)}
      />
      <DynamicDashboardGrid
        takeover={{
          open,
          onOpenChange: setOpen,
          regions: systemsPickerRegions({
            systems: filteredSystems,
            selectedId,
            page: currentPage,
            pages,
            searchActive: Boolean(normalizeSystemsPickerQuery(search, locale)),
            status: "success",
            t,
            onSelect: (id) => {
              setSelectedId(id);
              setOpen(false);
            },
            onPage: setPage,
            onClearSearch: () => updateSearch(""),
            onRetry: () => {},
          }),
        }}
      >
        <UserFacingAgent />
      </DynamicDashboardGrid>
    </div>
  );
}
