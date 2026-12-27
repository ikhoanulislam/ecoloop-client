export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  examples: string[];
  pricePerKg: number;
  image: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CategoryInput = {
  name: string;
  slug: string;
  description: string;
  examples: string[];
  pricePerKg: number;
  image: string;
  active: boolean;
};

export type CategoryPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CategoryListResponse = {
  success: boolean;
  data: Category[];
  pagination: CategoryPagination;
};

export type CategoryQuery = {
  search?: string;
  page?: number;
  limit?: number;
  status?: "all" | "active" | "inactive";
  sort?: "newest" | "name" | "price-low" | "price-high";
};

export type UploadedImage = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
};
