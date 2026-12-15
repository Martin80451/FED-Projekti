import fetchHandler from "@/utils/fetchHandler";

export default async function bootstrap() {
  try {
    const res = await fetchHandler<{ accessToken: string }>("/api/refresh", {
      method: "POST",
      credentials: "include",
    });
    return res.accessToken;
  } catch (err) {
    console.error("Error while bootstrapping the application: ", err);
    return;
  }
}
