"use client";

import {
  useContext,
  createContext,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
  useState,
  useEffect,
  useRef,
} from "react";
import bootstrap from "@/utils/bootstrapApp";
import { useRouter, usePathname } from "next/navigation";

const AuthContext = createContext<{
  token: string;
  setToken: Dispatch<SetStateAction<string>>;
} | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const router = useRouter();
  const path = usePathname();
  const [isAuthChecking, setIsAuthChecking] = useState(
    () => !path.includes("login") && !path.includes("register"),
  );
  const bootstrapAttempted = useRef(false);

  useEffect(() => {
    const isAuthPage = path.includes("login") || path.includes("register");

    if (!isAuthChecking && !isAuthPage && !token) {
      router.replace("/login");
    }
  }, [router, path, token, isAuthChecking]);

  useEffect(() => {
    if (bootstrapAttempted.current) return;

    bootstrapAttempted.current = true;

    if (path.includes("login") || path.includes("register")) {
      return;
    }

    let cancelled = false;

    bootstrap()
      .then((refreshedToken) => {
        if (!cancelled) {
          setToken(refreshedToken ?? "");
        }
      })
      .catch((err: Error) =>
        console.error("Error when handling promise: ", err),
      )
      .finally(() => {
        if (!cancelled) {
          setIsAuthChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

  return <AuthContext value={{ token, setToken }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
