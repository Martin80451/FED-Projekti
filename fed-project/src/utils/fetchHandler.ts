export default async function fetchHandler<T>(
  path: string,
  options: Partial<RequestInit>,
): Promise<T> {
  const backendUrl = process.env.BACKEND_URL;
  const fullPath = backendUrl + path;
  console.log(fullPath);
  const response = await fetch(fullPath, options);
  if (!response.ok) {
    throw new Error(
      "HTTP Error: " + response.status + " " + response.statusText,
    );
  }
  const responseParsed = await response.json();
  return responseParsed as T;
}
