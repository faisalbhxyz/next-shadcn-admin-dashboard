"use client";

import * as React from "react";

type CurrencyContextValue = {
  currency: string;
  isLoading: boolean;
};

const CurrencyContext = React.createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = React.useState("BDT");
  const [isLoading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/ecommerce/settings")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed to load"))))
      .then((data) => {
        if (!cancelled && data?.currency) setCurrency(data.currency);
      })
      .catch(() => {
        if (!cancelled) setCurrency("BDT");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = React.useMemo(
    () => ({ currency, isLoading }),
    [currency, isLoading],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): string {
  const ctx = React.useContext(CurrencyContext);
  return ctx?.currency ?? "BDT";
}

export function useCurrencyContext(): CurrencyContextValue {
  const ctx = React.useContext(CurrencyContext);
  return ctx ?? { currency: "BDT", isLoading: false };
}
