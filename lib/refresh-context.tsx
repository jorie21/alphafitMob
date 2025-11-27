// lib/refresh-context.tsx
import React, {
    createContext,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

type RefreshCtx = {
  refreshKey: number;
  triggerRefresh: () => void;
};

const RefreshContext = createContext<RefreshCtx | null>(null);

export function RefreshProvider({ children }: { children: ReactNode }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const value = useMemo(
    () => ({ refreshKey, triggerRefresh }),
    [refreshKey]
  );

  return (
    <RefreshContext.Provider value={value}>
      {children}
    </RefreshContext.Provider>
  );
}

export function useGlobalRefresh() {
  const ctx = useContext(RefreshContext);
  if (!ctx) {
    throw new Error("useGlobalRefresh must be used inside RefreshProvider");
  }
  return ctx;
}
