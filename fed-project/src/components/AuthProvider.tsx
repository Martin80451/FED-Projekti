"use client";

import {
  useContext,
  createContext,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
  useState,
  useEffect,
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
  useEffect(() => {
    if (!path.includes("login") && !path.includes("register")) {
      router.replace("/login");
    }
    const tokenPromise = bootstrap(token);
    if (tokenPromise) {
      tokenPromise
        .then((val?: string) => setToken(val ?? ""))
        .catch((err: Error) =>
          console.error("Error when handling promise: ", err),
        );
    }
  }, [router, path, token]);
  return <AuthContext value={{ token, setToken }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
