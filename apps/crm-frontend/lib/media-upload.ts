import { apiClient } from "./api-client";
import { appEnv } from "./env";

function getBackendOrigin(): string {
  return appEnv.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "");
}

export async function uploadLocalMediaDataUrl(
  dataUrl: string,
  folder: "products" | "customers" | "store"
): Promise<string | null> {
  const origin = getBackendOrigin();
  const res = await apiClient.request<{ url: string; fileName: string }>(
    `${origin}/media/upload`,
    {
      method: "POST",
      body: JSON.stringify({ folder, dataUrl }),
    },
    { loadingMessage: "Saving image to store folder...", successMessage: "Image saved locally" }
  );
  if (!res.success || !res.data?.url) return null;
  return `${origin}${res.data.url}`;
}
