export type SharedPasswordlessSession = {
  accessToken: string;
  email?: string;
  name?: string;
};

type SessionMessage =
  | { type: "request" }
  | { type: "session"; session: SharedPasswordlessSession }
  | { type: "clear" };

const CHANNEL_NAME = "fideslayer.auth.session.v1";
let channel: BroadcastChannel | null = null;
let currentSession: SharedPasswordlessSession | null = null;

function getChannel() {
  if (typeof window === "undefined" || typeof window.BroadcastChannel === "undefined") return null;
  channel ??= new window.BroadcastChannel(CHANNEL_NAME);
  return channel;
}

export function publishSharedSession(session: SharedPasswordlessSession) {
  currentSession = session;
  getChannel()?.postMessage({ type: "session", session });
}

export function clearSharedSession() {
  currentSession = null;
  getChannel()?.postMessage({ type: "clear" });
}

export function subscribeToSharedSession(
  onSession: (session: SharedPasswordlessSession) => void,
  onClear: () => void,
) {
  const sharedChannel = getChannel();
  if (!sharedChannel) return () => undefined;

  const handleMessage = (event: MessageEvent<SessionMessage>) => {
    if (event.data.type === "request") {
      if (currentSession) {
        sharedChannel.postMessage({ type: "session", session: currentSession });
      }
      return;
    }
    if (event.data.type === "session") {
      currentSession = event.data.session;
      onSession(event.data.session);
      return;
    }
    currentSession = null;
    onClear();
  };

  sharedChannel.addEventListener("message", handleMessage);
  sharedChannel.postMessage({ type: "request" });
  return () => sharedChannel.removeEventListener("message", handleMessage);
}
