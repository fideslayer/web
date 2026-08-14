/* eslint-disable i18next/no-literal-string */

import { Button } from "@mantine/core";
import { MessageCircle } from "lucide-react";

type MobileAgentLauncherProps = {
  onOpen: () => void;
};

export function MobileAgentLauncher({ onOpen }: MobileAgentLauncherProps) {
  return (
    <Button
      className="mobile-agent-launcher"
      fullWidth
      leftSection={<MessageCircle aria-hidden="true" size={18} />}
      onClick={onOpen}
      type="button"
      variant="light"
    >
      Open FidesLayer agent
    </Button>
  );
}
