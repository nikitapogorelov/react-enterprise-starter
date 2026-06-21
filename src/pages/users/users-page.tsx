import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { getOrganizations, organizationKeys } from "@/entities/organization";
import { getUsers, userKeys, type UserFilters } from "@/entities/user";
import { useAnalytics } from "@/shared/analytics";
import { useDebouncedValue } from "@/shared/lib";
import { EmptyState, ErrorState, Input, Pagination, Select, Skeleton, Table } from "@/shared/ui";
import styles from "./users.module.css";

export function UsersPage() {
  const [params, setParams] = useSearchParams();
  const analytics = useAnalytics();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const debouncedSearch = useDebouncedValue(search);
  const filters = useMemo<UserFilters>(
    () => ({
      search: debouncedSearch,
      status: params.get("status") ?? "all",
      organizationId: params.get("organizationId") ?? "all",
      sort: params.get("sort") ?? "name",
      order: params.get("order") === "desc" ? "desc" : "asc",
      page: Number(params.get("page") ?? 1),
      pageSize: 10,
    }),
    [debouncedSearch, params],
  );
  const query = useQuery({
    queryKey: userKeys.list(filters),
    queryFn: ({ signal }) => getUsers(filters, signal),
    placeholderData: (previous) => previous,
  });
  const organizations = useQuery({
    queryKey: organizationKeys.all,
    queryFn: ({ signal }) => getOrganizations(signal),
    staleTime: 5 * 60_000,
  });
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all" || value === "") next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    setParams(next);
    analytics.track("users_filter_changed", { filter: key });
  };
  const sortBy = (sort: string) => {
    const nextOrder = filters.sort === sort && filters.order === "asc" ? "desc" : "asc";
    const next = new URLSearchParams(params);
    next.set("sort", sort);
    next.set("order", nextOrder);
    setParams(next);
  };
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Users</h1>
          <p>Search and manage access across organizations.</p>
        </div>
      </header>
      <section className={`card ${styles.toolbar}`} aria-label="User filters">
        <Input
          label="Search"
          type="search"
          placeholder="Name or email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            updateParam("search", event.target.value);
          }}
        />
        <Select
          label="Status"
          value={filters.status}
          onChange={(event) => updateParam("status", event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="invited">Invited</option>
          <option value="suspended">Suspended</option>
        </Select>
        <Select
          label="Organization"
          value={filters.organizationId}
          onChange={(event) => updateParam("organizationId", event.target.value)}
        >
          <option value="all">All organizations</option>
          {organizations.data?.map((organization) => (
            <option key={organization.id} value={organization.id}>
              {organization.name}
            </option>
          ))}
        </Select>
      </section>
      {query.isLoading && <Skeleton style={{ height: 440 }} />}
      {query.isError && (
        <ErrorState description="Users could not be loaded." onRetry={() => void query.refetch()} />
      )}
      {query.data?.items.length === 0 && (
        <EmptyState
          title="No users found"
          description="Adjust your search or filters and try again."
        />
      )}
      {query.data && query.data.items.length > 0 && (
        <section aria-label="Users table">
          <Table>
            <thead>
              <tr>
                <th>
                  <button className={styles.sort} onClick={() => sortBy("name")}>
                    User {filters.sort === "name" ? (filters.order === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th>Organization</th>
                <th>Role</th>
                <th>
                  <button className={styles.sort} onClick={() => sortBy("status")}>
                    Status {filters.sort === "status" ? (filters.order === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
                <th>Last active</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.name}>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  </td>
                  <td>{user.organizationName}</td>
                  <td>{user.role}</td>
                  <td>
                    <span className={`${styles.status} ${styles[user.status]}`}>{user.status}</span>
                  </td>
                  <td>
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                      new Date(user.lastActive),
                    )}
                  </td>
                  <td>
                    <Link className={styles.rowLink} to={`/users/${user.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination
            page={query.data.pagination.page}
            totalPages={query.data.pagination.totalPages}
            onChange={(page) => updateParam("page", String(page))}
          />
        </section>
      )}
    </div>
  );
}
