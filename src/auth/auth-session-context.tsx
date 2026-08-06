import { createContext, useContext, type ReactNode } from "react";

export interface AuthSessionContextValue {
  email: string;
  onSignOut: () => void;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
  email,
  onSignOut,
}: AuthSessionContextValue & { children: ReactNode }) {
  return (
    <AuthSessionContext.Provider value={{ email, onSignOut }}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  return useContext(AuthSessionContext);
}
