import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthProvider";
import { CustomersProvider } from "@/components/CustomersProvider";
import { OrdersProvider } from "@/components/OrdersProvider";
import { ComicsProvider } from "@/components/ComicsProvider";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "FED Project | Comics, customers, and orders",
  description: "Manage comics, customers, and orders.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full font-sans">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="border-b border-border bg-surface"
            >
              <div className="mx-auto max-w-6xl px-6 py-3 sm:px-10">
                <div className="h-8 w-64 animate-pulse rounded-md bg-surface-muted" />
              </div>
            </div>
          }
        >
          <AuthProvider>
            <Header />

            <OrdersProvider>
              <ComicsProvider>
                <CustomersProvider>{children}</CustomersProvider>
              </ComicsProvider>
            </OrdersProvider>
          </AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
