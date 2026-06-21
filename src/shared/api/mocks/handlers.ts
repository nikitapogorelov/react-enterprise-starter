import { delay, http, HttpResponse } from "msw";
import { env } from "@/shared/config/env";
import {
  billing,
  dashboard,
  notifications,
  organizations,
  settings,
  updateSettings,
  users,
} from "./data";

const api = (path: string) => `${env.VITE_API_BASE_URL}${path}`;
const sessionUser = {
  id: "admin-1",
  name: "Alex Morgan",
  email: "admin@example.com",
  role: "Admin" as const,
};
const authPayload = () => ({
  user: sessionUser,
  accessToken: `access-${Date.now()}`,
  refreshToken: `refresh-${Date.now()}`,
});
const unauthorized = () =>
  HttpResponse.json({ message: "Your session has expired", code: "UNAUTHORIZED" }, { status: 401 });

export const handlers = [
  http.post(api("/auth/login"), async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as { email?: string; password?: string };
    if (body.email !== "admin@example.com" || body.password !== "Admin123!") {
      return HttpResponse.json(
        { message: "Email or password is incorrect", code: "INVALID_CREDENTIALS" },
        { status: 401 },
      );
    }
    return HttpResponse.json(authPayload());
  }),
  http.post(api("/auth/refresh"), async ({ request }) => {
    await delay(150);
    const body = (await request.json()) as { refreshToken?: string };
    if (!body.refreshToken?.startsWith("refresh-")) return unauthorized();
    const payload = authPayload();
    return HttpResponse.json({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
    });
  }),
  http.post(api("/auth/session"), async ({ request }) => {
    await delay(150);
    const body = (await request.json()) as { refreshToken?: string };
    return body.refreshToken?.startsWith("refresh-")
      ? HttpResponse.json(authPayload())
      : unauthorized();
  }),
  http.post(api("/auth/logout"), async () => {
    await delay(100);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(api("/dashboard"), async () => {
    await delay(350);
    return HttpResponse.json(dashboard);
  }),
  http.get(api("/users"), async ({ request }) => {
    await delay(300);
    const url = new URL(request.url);
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const status = url.searchParams.get("status") ?? "all";
    const organizationId = url.searchParams.get("organizationId") ?? "all";
    const sort = url.searchParams.get("sort") ?? "name";
    const order = url.searchParams.get("order") ?? "asc";
    const page = Number(url.searchParams.get("page") ?? 1);
    const pageSize = Number(url.searchParams.get("pageSize") ?? 10);
    const filtered = users.filter(
      (user) =>
        (!search || user.name.toLowerCase().includes(search) || user.email.includes(search)) &&
        (status === "all" || user.status === status) &&
        (organizationId === "all" || user.organizationId === organizationId),
    );
    filtered.sort((left, right) => {
      const a = String(left[sort as keyof typeof left]);
      const b = String(right[sort as keyof typeof right]);
      return a.localeCompare(b) * (order === "asc" ? 1 : -1);
    });
    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      items: filtered.slice(start, start + pageSize),
      pagination: {
        page,
        pageSize,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
    });
  }),
  http.get(api("/users/:id"), async ({ params }) => {
    await delay(250);
    const user = users.find((item) => item.id === params.id);
    return user
      ? HttpResponse.json(user)
      : HttpResponse.json({ message: "User not found", code: "NOT_FOUND" }, { status: 404 });
  }),
  http.patch(api("/users/:id"), async ({ params, request }) => {
    await delay(300);
    const user = users.find((item) => item.id === params.id);
    if (!user)
      return HttpResponse.json({ message: "User not found", code: "NOT_FOUND" }, { status: 404 });
    Object.assign(user, await request.json());
    return HttpResponse.json(user);
  }),
  http.get(api("/organizations"), async () => {
    await delay(300);
    return HttpResponse.json(organizations);
  }),
  http.get(api("/billing"), async () => {
    await delay(300);
    return HttpResponse.json(billing);
  }),
  http.get(api("/settings"), async () => {
    await delay(250);
    return HttpResponse.json(settings);
  }),
  http.patch(api("/settings"), async ({ request }) => {
    await delay(350);
    const next = (await request.json()) as typeof settings;
    updateSettings(next);
    return HttpResponse.json(next);
  }),
  http.get(api("/notifications"), async () => {
    await delay(200);
    return HttpResponse.json(notifications);
  }),
  http.patch(api("/notifications/:id"), async ({ params }) => {
    await delay(150);
    const notification = notifications.find((item) => item.id === params.id);
    if (!notification)
      return HttpResponse.json(
        { message: "Notification not found", code: "NOT_FOUND" },
        { status: 404 },
      );
    notification.read = true;
    return HttpResponse.json(notification);
  }),
];
