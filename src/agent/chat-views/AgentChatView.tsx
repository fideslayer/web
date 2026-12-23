import { CopilotChatView, useAgent } from "@copilotkit/react-core/v2";
import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { useTranslation } from "../../i18n";
import { clientEnv } from "../../env";
import { registerBrowserSurface } from "../browser-dom-scope";
import { bestEffort } from "../browser-telemetry";

/** Runs inside CopilotChat's configuration, resolving the same concrete SDK agent. */
export const AgentChatView = Object.assign(
  function AgentChatView(props: ComponentProps<typeof CopilotChatView>) {
    const { agent } = useAgent({ updates: [] });
    const { t } = useTranslation();
    const root = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      if (!clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || !root.current)
        return;
      let dispose: (() => void) | undefined;
      bestEffort(() => {
        dispose = registerBrowserSurface(agent, root.current!);
      });
      return () => bestEffort(() => dispose?.());
    }, [agent]);
    return (
      <div ref={root} style={{ display: "contents" }}>
        <CopilotChatView
          {...props}
          input={
            props.input ?? {
              sendButton: {
                "aria-label": t(
                  props.isRunning
                    ? "agent.composer.stop"
                    : "agent.composer.send",
                ),
              },
              disclaimer: { className: "agent-chat-disclaimer" },
            }
          }
        />
      </div>
    );
  },
  {
    ScrollView: CopilotChatView.ScrollView,
    ScrollToBottomButton: CopilotChatView.ScrollToBottomButton,
    Feather: CopilotChatView.Feather,
    WelcomeMessage: CopilotChatView.WelcomeMessage,
    WelcomeScreen: CopilotChatView.WelcomeScreen,
  },
);
