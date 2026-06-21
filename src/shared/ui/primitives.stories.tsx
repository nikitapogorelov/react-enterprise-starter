import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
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
} from "./index";

const meta = {
  title: "Design System/Primitives",
  component: Button,
  tags: ["autodocs"],
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};
export const Inputs: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
      <Input label="Email" placeholder="name@example.com" hint="Use your work address." />
      <Input label="Invalid field" value="invalid" error="Enter a valid value." readOnly />
      <Select label="Role" defaultValue="member">
        <option value="admin">Admin</option>
        <option value="member">Member</option>
      </Select>
    </div>
  ),
};
export const ModalState: Story = {
  render: function ModalStory() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} title="Confirm action" onClose={() => setOpen(false)}>
          <p>Modal content with native focus containment and Escape handling.</p>
        </Modal>
      </>
    );
  },
};
export const DrawerState: Story = {
  render: function DrawerStory() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer open={open} title="Notifications" onClose={() => setOpen(false)}>
          <p>Drawer content</p>
        </Drawer>
      </>
    );
  },
};
export const ToastStates: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12 }}>
      <Toast message="Changes saved" />
      <Toast message="Changes could not be saved" tone="error" />
    </div>
  ),
};
export const TableState: Story = {
  render: () => (
    <Table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Northstar Labs</td>
          <td>Active</td>
        </tr>
        <tr>
          <td>Atlas Systems</td>
          <td>Invited</td>
        </tr>
      </tbody>
    </Table>
  ),
};
export const PaginationState: Story = {
  render: () => <Pagination page={2} totalPages={5} onChange={() => undefined} />,
};
export const LoadingStates: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <Spinner />
      <Skeleton style={{ height: 80, width: 320 }} />
    </div>
  ),
};
export const Empty: Story = {
  render: () => (
    <EmptyState
      title="No results"
      description="Try changing the current filters."
      action={<Button>Clear filters</Button>}
    />
  ),
};
export const Error: Story = {
  render: () => <ErrorState description="Data could not be loaded." onRetry={() => undefined} />,
};
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: "dark" } },
  render: () => (
    <div data-theme="dark" style={{ background: "var(--background)", padding: 24 }}>
      <Button>Dark theme button</Button>
    </div>
  ),
};
