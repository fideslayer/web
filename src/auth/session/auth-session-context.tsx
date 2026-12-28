import { createContext, useContext, type ReactNode } from "react";

export interface AuthSessionContextValue {
  email: string;
  userId: string;
  onSignOut: () => void;
  onDeleteAccount: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
  email,
  userId = email,
  onDeleteAccount,
  onSignOut,
}: Omit<AuthSessionContextValue, "userId"> & {
  children: ReactNode;
  userId?: string;
}) {
  return (
    <AuthSessionContext.Provider
      value={{ email, userId, onDeleteAccount, onSignOut }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  return useContext(AuthSessionContext);
}
