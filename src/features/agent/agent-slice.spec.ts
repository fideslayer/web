import { describe, expect, it } from "vitest";
import {
  agentConnectionStarted,
  agentDisconnected,
  agentRuntimeAvailable,
  agentRuntimeUnavailable,
  agentReconnectRequested,
  agentTokenAcquisitionFailed,
  agentInitialState,
  agentReducer,
} from "./agent-slice";

describe("agent connection state", () => {
  it("models a successful runtime connection", () => {
    const state = agentReducer(agentInitialState, agentRuntimeAvailable());

    expect(state).toEqual({
      available: true,
      reconnectRequestId: 0,
      status: "connected",
    });
  });

  it("models consent as a recoverable user action", () => {
    const state = agentReducer(
      agentInitialState,
      agentTokenAcquisitionFailed({ failure: "consent_required" }),
    );

    expect(state).toEqual({
      available: false,
      reconnectRequestId: 0,
      status: "consent-required",
    });
  });

  it("maps session and network failures to distinct states", () => {
    expect(
      agentReducer(
        agentInitialState,
        agentTokenAcquisitionFailed({ failure: "login_required" }),
      ).status,
    ).toBe("session-expired");
    expect(
      agentReducer(
        agentInitialState,
        agentTokenAcquisitionFailed({ failure: "network_error" }),
      ).status,
    ).toBe("network-error");
  });

  it("records reconnect requests and exposes an in-progress state", () => {
    const state = agentReducer(
      { available: false, reconnectRequestId: 0, status: "network-error" },
      agentReconnectRequested(),
    );

    expect(state.reconnectRequestId).toBe(1);
    expect(state.status).toBe("connecting");
    expect(state).not.toHaveProperty("onReconnect");
  });

  it("resets state when reconnecting, disconnecting, or losing runtime", () => {
    expect(
      agentReducer(
        { available: false, reconnectRequestId: 0, status: "consent-required" },
        agentConnectionStarted(),
      ),
    ).toEqual({
      available: false,
      reconnectRequestId: 0,
      status: "connecting",
    });
    expect(
      agentReducer(
        { available: true, reconnectRequestId: 0, status: "connected" },
        agentDisconnected(),
      ),
    ).toEqual({
      available: false,
      reconnectRequestId: 0,
      status: "disconnected",
    });
    expect(
      agentReducer(
        { available: true, reconnectRequestId: 0, status: "connected" },
        agentRuntimeUnavailable(),
      ),
    ).toEqual({
      available: false,
      reconnectRequestId: 0,
      status: "unavailable",
    });
  });
});
