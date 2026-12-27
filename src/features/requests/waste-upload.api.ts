import { apiRequest } from "@/lib/api-client";

export interface WasteImageUpload {
  uploadId: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export async function uploadWasteImage(
  file: File
): Promise<WasteImageUpload> {

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Choose a JPG, PNG or WebP image");
  }

  if (file.size > 3 * 1024 * 1024) {
    throw new Error("Image must not exceed 3 MB");
  }

  const form = new FormData();
  form.append("image", file);

  const response = await apiRequest<{
    success: boolean;
    data: WasteImageUpload;
  }>(
    "/api/uploads/waste",
    {
      method: "POST",
      body: form
    },
    true
  );

  return response.data;
}
