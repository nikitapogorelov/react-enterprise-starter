import { Link } from "react-router-dom";
import { EmptyState } from "@/shared/ui";

export function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        title="Page not found"
        description="The address does not match a page in this workspace."
        action={<Link to="/">Return to dashboard</Link>}
      />
    </div>
  );
}
