import fetchHandler from "@/utils/fetchHandler";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export default async function bootstrap(
  router: AppRouterInstance,
  path: string,
) {
  try {
    const res = await fetchHandler<{ accessToken: string }>("/api/refresh", {
      method: "POST",
      credentials: "include",
    });
    return res.accessToken;
  } catch {
    if (path === "/login") {
      return "";
    } else {
      router.replace("/login");
      return "";
    }
  }
}
