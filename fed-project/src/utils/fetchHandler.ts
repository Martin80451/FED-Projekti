export default async function fetchHandler<T>(
  path: string,
  options: Partial<RequestInit>,
): Promise<T> {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const fullPath = new URL(path, backendUrl).toString();
  const response = await fetch(fullPath, options);
  if (!response.ok) {
    throw new Error(
      "HTTP Error: " + response.status + " " + response.statusText,
    );
  }
  if (response.status === 204) {
    return undefined as T;
  }
  const responseParsed = await response.json();
  console.log(responseParsed, typeof responseParsed);
  return responseParsed as T;
}
