"use client";

import { ReactNode, Suspense } from "react";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { AuthProvider } from "@/context/auth-context";
import { ToastProvider } from "@/components/toast-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        {children}
        <Suspense fallback={null}>
          <ProgressBar
            height="3px"
            color="#ea580c"
            options={{ showSpinner: false }}
            shallowRouting
          />
        </Suspense>
      </ToastProvider>
    </AuthProvider>
  );
}
