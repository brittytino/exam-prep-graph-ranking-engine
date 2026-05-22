import { request } from "../../../lib/effect/ApiClient";
import {
  AdminSuccessResponseSchema,
  ListUsersQuery,
  ListUsersResponseSchema,
  UpdateUserRoleDto,
} from "./adminUsersSchema";

export const adminUsersService = {
  listUsers: (params: ListUsersQuery) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", params.page.toString());
    if (params.limit) search.set("limit", params.limit.toString());
    if (params.search) search.set("search", params.search);
    
    const queryString = search.toString() ? `?${search.toString()}` : "";
    return request(`/api/admin/users${queryString}`, ListUsersResponseSchema, {
      method: "GET",
    });
  },

  updateUserRole: (params: UpdateUserRoleDto) => {
    return request("/api/admin/users/role", AdminSuccessResponseSchema, {
      method: "POST",
      body: JSON.stringify(params),
    });
  },
};
