import { useState } from "react";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { useTranslation } from "../../i18n";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { SystemsContextBar } from "./SystemsContextBar";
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
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string>();
  return (
    <div className="systems-dashboard">
      <SystemsContextBar
        name={systems.find(({ id }) => id === selectedId)?.name}
        open={open}
        canShow
        pending={false}
        failed={false}
        page={page}
        pages={2}
        onShow={() => setOpen(true)}
        onClose={() => setOpen(false)}
        onClear={() => setSelectedId(undefined)}
      />
      <DynamicDashboardGrid
        takeover={{
          open,
          onOpenChange: setOpen,
          regions: systemsPickerRegions({
            systems,
            selectedId,
            page,
            pages: 2,
            status: "success",
            t,
            onSelect: (id) => {
              setSelectedId(id);
              setOpen(false);
            },
            onPage: setPage,
            onRetry: () => {},
          }),
        }}
      >
        <UserFacingAgent />
      </DynamicDashboardGrid>
    </div>
  );
}
