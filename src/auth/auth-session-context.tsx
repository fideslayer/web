import { createContext, useContext, type ReactNode } from "react";

export interface AuthSessionContextValue {
  email: string;
  onSignOut: () => void;
  onDeleteAccount: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
  email,
  onDeleteAccount,
  onSignOut,
}: AuthSessionContextValue & { children: ReactNode }) {
  return (
    <AuthSessionContext.Provider value={{ email, onDeleteAccount, onSignOut }}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  return useContext(AuthSessionContext);
}
