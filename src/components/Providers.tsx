"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useTransition,
  type ReactNode,
} from "react";
import { NquiProvider } from "@nowquant/nqui";

type Navigate = (href: string) => void;

const NavigateContext = createContext<Navigate>(() => {});
const PendingContext = createContext(false);

/** Client-side navigation shared by every NQUI link and the pager. */
export function useNavigate(): Navigate {
  return useContext(NavigateContext);
}

/** True while a navigation started by an NQUI link or the pager is in flight. */
export function useNavigationPending(): boolean {
  return useContext(PendingContext);
}

export default function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const navigate = useCallback<Navigate>(
    (href) => startTransition(() => router.push(href)),
    [router],
  );

  return (
    <NavigateContext.Provider value={navigate}>
      <PendingContext.Provider value={pending}>
        <NquiProvider locale="en-GB" market="us" navigate={navigate}>
          {children}
        </NquiProvider>
      </PendingContext.Provider>
    </NavigateContext.Provider>
  );
}
