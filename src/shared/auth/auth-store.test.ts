import { tokenStore } from "@/shared/api";
import { useAuthStore } from "./auth-store";

describe("auth store", () => {
  it("initializes an anonymous session when no refresh credential exists", async () => {
    tokenStore.clear();
    useAuthStore.setState({ status: "initializing", user: null });
    await useAuthStore.getState().initialize();
    expect(useAuthStore.getState()).toMatchObject({ status: "anonymous", user: null });
  });

  it("restores a valid session from the refresh credential", async () => {
    tokenStore.setSession("expired", "refresh-existing");
    useAuthStore.setState({ status: "initializing", user: null });
    await useAuthStore.getState().initialize();
    expect(useAuthStore.getState()).toMatchObject({
      status: "authenticated",
      user: { email: "admin@example.com" },
    });
    expect(tokenStore.getAccessToken()).toMatch(/^access-/);
  });

  it("clears an invalid persisted session", async () => {
    tokenStore.setSession("expired", "invalid");
    useAuthStore.setState({ status: "initializing", user: null });
    await useAuthStore.getState().initialize();
    expect(useAuthStore.getState().status).toBe("anonymous");
    expect(tokenStore.getRefreshToken()).toBeNull();
  });
});
