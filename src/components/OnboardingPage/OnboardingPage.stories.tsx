import type { Meta, StoryObj } from "@storybook/react-vite";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { I18nProvider } from "../../i18n";
import type { Locale } from "../../i18n/translation";
import {
  agentInitialState,
  agentReducer,
} from "../../features/agent/agent-slice";
import { authRuntimeReducer } from "../../features/auth/auth-slice";
import { systemNavigationReducer } from "../../features/system-navigation/system-navigation-slice";
import { OnboardingPage } from "../../app/onboarding/onboarding-page";

// Labeled fixture only: no live workspace or agent runtime is implied.
function OnboardingFixture({
  locale = "en",
  agentAvailable,
}: {
  locale?: Locale;
  agentAvailable: boolean;
}) {
  const store = configureStore({
    reducer: {
      agent: agentReducer,
      authRuntime: authRuntimeReducer,
      systemNavigation: systemNavigationReducer,
    },
    preloadedState: {
      agent: { ...agentInitialState, available: agentAvailable },
    },
  });
  return (
    <Provider store={store}>
      <WorkspaceContextProvider
        fallbackWorkspaces={[
          {
            id: "fixture-workspace",
            name: "Fixture · Commerce",
            created_at: "",
            updated_at: "",
            created_by: "fixture",
            archived_at: null,
          },
        ]}
      >
        <I18nProvider initialLocale={locale}>
          <div dir={locale === "he" ? "rtl" : "ltr"}>
            <OnboardingPage />
          </div>
        </I18nProvider>
      </WorkspaceContextProvider>
    </Provider>
  );
}

const meta = {
  title: "Onboarding/OnboardingPage",
  component: OnboardingFixture,
  parameters: { layout: "fullscreen", colorScheme: "light" },
  args: { agentAvailable: true },
  // Storybook aliases next/link to the react-router shim, which needs a router.
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof OnboardingFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GuidedAndManual: Story = {};
export const ManualOnly: Story = { args: { agentAvailable: false } };
export const Dark: Story = { parameters: { colorScheme: "dark" } };
export const Hebrew: Story = { args: { locale: "he" } };
