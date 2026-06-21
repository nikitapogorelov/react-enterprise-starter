import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "@/app";
import { queryClient } from "@/shared/lib";
import { useAuthStore } from "@/shared/auth";
import { tokenStore } from "@/shared/api";

describe("enterprise console", () => {
  it("supports the authenticated administration journey", async () => {
    const user = userEvent.setup();
    tokenStore.clear();
    queryClient.clear();
    useAuthStore.setState({ status: "anonymous", user: null });
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    const password = screen.getByLabelText("Password");
    await user.clear(password);
    await user.type(password, "incorrect");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect");
    await user.clear(password);
    await user.type(password, "Admin123!");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(await screen.findByText("Monthly active users")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Users" }));
    expect(await screen.findByRole("heading", { name: "Users" })).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "Avery");
    expect(await screen.findByText("avery.chen1@example.com")).toBeInTheDocument();
    await user.click(screen.getAllByRole("link", { name: "View" })[0]!);
    expect(await screen.findByRole("heading", { name: "Avery Chen" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Account status"), "suspended");
    expect(await screen.findByText("User status updated")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Organizations" }));
    expect(await screen.findByRole("heading", { name: "Organizations" })).toBeInTheDocument();
    expect(await screen.findByText("Northstar Labs")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Billing" }));
    expect(await screen.findByRole("heading", { name: "Billing" })).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: /Export report/ }));
    expect(screen.getByText("Demo billing report exported")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open notifications" }));
    const drawer = await screen.findByRole("dialog", { name: "Notifications" });
    await user.click(within(drawer).getByRole("button", { name: /Usage threshold/ }));
    await user.click(within(drawer).getByRole("button", { name: "Close Notifications" }));

    await user.click(screen.getByRole("link", { name: "Settings" }));
    expect(await screen.findByRole("heading", { name: "Settings" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Color theme"), "dark");
    await user.click(await screen.findByRole("checkbox", { name: /Product updates/ }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Settings saved")).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  }, 20_000);
});
