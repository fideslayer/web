import { useLocation } from "react-router-dom";

export function useRunHistoryReturnTo(): string {
  const location = useLocation();
  return `${location.pathname}${location.search}`;
}
