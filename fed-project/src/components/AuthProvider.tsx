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
  const bootstrapAttempted = useRef(false);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    const isAuthPage = path.includes("login") || path.includes("register");

    if (!isAuthPage && !token) {
      router.replace("/login");
    }
  }, [router, path, token]);

  useEffect(() => {
    if (!token || bootstrapAttempted.current) return;

    bootstrapAttempted.current = true;
    const tokenPromise = bootstrap(token);
    tokenPromise
      .then((val?: string) => setToken(val ?? ""))
      .catch((err: Error) =>
        console.error("Error when handling promise: ", err),
      );
  }, [token]);

  return <AuthContext value={{ token, setToken }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
