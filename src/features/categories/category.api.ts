import { apiRequest } from "../../lib/api-client";

import type {
  Category,
  CategoryInput,
  CategoryListResponse,
  CategoryQuery,
  UploadedImage
} from "./category.types";

function queryString(query: CategoryQuery): string {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.set(key, String(value));
    }
  });

  const result = params.toString();

  return result ? `?${result}` : "";
}

export function getPublicCategories(
  query: Omit<CategoryQuery, "status"> = {}
) {
  return apiRequest<CategoryListResponse>(
    `/api/categories${queryString(query)}`
  );
}

export function getAdminCategories(
  query: CategoryQuery = {}
) {
  return apiRequest<CategoryListResponse>(
    `/api/categories/admin${queryString(query)}`,
    {},
    true
  );
}

export function createCategory(input: CategoryInput) {
  return apiRequest<{
    success: boolean;
    data: Category;
  }>(
    "/api/categories",
    {
      method: "POST",
      body: JSON.stringify(input)
    },
    true
  );
}

export function updateCategory(
  id: string,
  input: Partial<CategoryInput>
) {
  return apiRequest<{
    success: boolean;
    data: Category;
  }>(
    `/api/categories/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input)
    },
    true
  );
}

export function deactivateCategory(id: string) {
  return apiRequest<{ success: boolean }>(
    `/api/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    true
  );
}

export async function uploadCategoryImage(file: File) {

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Select a JPG, PNG or WebP image.");
  }

  if (file.size > 3 * 1024 * 1024) {
    throw new Error("Image must not exceed 3 MB.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const result = await apiRequest<{
    success: boolean;
    data: UploadedImage;
  }>(
    "/api/uploads/category",
    {
      method: "POST",
      body: formData
    },
    true
  );

  return result.data;
}
