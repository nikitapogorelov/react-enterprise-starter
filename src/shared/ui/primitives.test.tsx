import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Button,
  Drawer,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Spinner,
  Table,
  Toast,
  ToastProvider,
  useToast,
} from "./index";

describe("design system primitives", () => {
  it("associates field labels, hints, and validation errors", () => {
    render(
      <>
        <Input label="Email" hint="Work email" />
        <Input label="Name" error="Required" />
        <Select label="Role">
          <option>Admin</option>
        </Select>
      </>,
    );
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Work email");
    expect(screen.getByLabelText("Name")).toBeInvalid();
    expect(screen.getByLabelText("Role")).toBeInTheDocument();
  });

  it("supports button variants and pagination boundaries", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <Button variant="danger">Delete</Button>
        <Pagination page={1} totalPages={2} onChange={onChange} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("opens and closes modal and drawer dialogs", async () => {
    const user = userEvent.setup();
    const closeModal = vi.fn();
    const closeDrawer = vi.fn();
    render(
      <>
        <Modal open title="Confirm" onClose={closeModal}>
          Body
        </Modal>
        <Drawer open title="News" onClose={closeDrawer}>
          Drawer body
        </Drawer>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Close Confirm" }));
    await user.click(screen.getByRole("button", { name: "Close News" }));
    expect(closeModal).toHaveBeenCalled();
    expect(closeDrawer).toHaveBeenCalled();
  });

  it("renders loading, table, empty, error, and toast states", () => {
    render(
      <>
        <Spinner />
        <Skeleton data-testid="skeleton" />
        <Table>
          <tbody>
            <tr>
              <td>Row</td>
            </tr>
          </tbody>
        </Table>
        <EmptyState title="Empty" description="Nothing here" />
        <ErrorState description="Failed" />
        <Toast message="Saved" />
      </>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(screen.getByText("Row")).toBeInTheDocument();
    expect(screen.getByText("Empty")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
    expect(screen.getByText("Saved")).toBeInTheDocument();
  });

  it("publishes and expires toast notifications", () => {
    vi.useFakeTimers();
    function Trigger() {
      const { notify } = useToast();
      return <button onClick={() => notify("Updated")}>Notify</button>;
    }
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    act(() => screen.getByRole("button").click());
    expect(screen.getByText("Updated")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3500);
    });
    expect(screen.queryByText("Updated")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
