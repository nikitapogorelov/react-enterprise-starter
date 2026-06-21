import { apiClient } from "@/shared/api";
import { userSchema, usersResponseSchema, type UserStatus } from "@/shared/types";

export interface UserFilters {
  search: string;
  status: string;
  organizationId: string;
  sort: string;
  order: "asc" | "desc";
  page: number;
  pageSize: number;
}
export const userKeys = {
  all: ["users"] as const,
  list: (filters: UserFilters) => ["users", "list", filters] as const,
  detail: (id: string) => ["users", "detail", id] as const,
};
export const getUsers = (filters: UserFilters, signal?: AbortSignal) =>
  apiClient.request(
    {
      path: "/users",
      params: {
        search: filters.search,
        status: filters.status,
        organizationId: filters.organizationId,
        sort: filters.sort,
        order: filters.order,
        page: filters.page,
        pageSize: filters.pageSize,
      },
      signal,
    },
    usersResponseSchema,
  );
export const getUser = (id: string, signal?: AbortSignal) =>
  apiClient.request({ path: `/users/${id}`, signal }, userSchema);
export const updateUserStatus = (id: string, status: UserStatus) =>
  apiClient.request({ path: `/users/${id}`, method: "PATCH", body: { status } }, userSchema);
