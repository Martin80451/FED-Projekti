import fetchHandler from "@/utils/fetchHandler";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export default async function bootstrap(
  router: AppRouterInstance,
  path: string,
) {
  try {
    if (!path.includes("login") && !path.includes("register")) {
      router.replace("/login");
      return "";
    }
    const res = await fetchHandler<{ accessToken: string }>("/api/refresh", {
      method: "POST",
      credentials: "include",
    });
    return res.accessToken;
  } catch (err) {
    console.error("Error while bootstrapping the application: ", err);
    return "";
  }
}
