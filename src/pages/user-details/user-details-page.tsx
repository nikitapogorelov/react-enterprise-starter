import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { getUser, userKeys } from "@/entities/user";
import { UserStatusSelect } from "@/features/user-status";
import { ErrorState, Skeleton } from "@/shared/ui";
import styles from "./user-details.module.css";

export function UserDetailsPage() {
  const { userId = "" } = useParams();
  const query = useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: ({ signal }) => getUser(userId, signal),
    enabled: Boolean(userId),
  });
  if (query.isLoading)
    return (
      <div className="page">
        <Skeleton style={{ height: 300 }} />
      </div>
    );
  if (query.isError || !query.data)
    return (
      <div className="page">
        <ErrorState
          title="User unavailable"
          description="The user could not be found or loaded."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  const user = query.data;
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <Link to="/users" className="muted">
            ← Back to users
          </Link>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
      </header>
      <section className={styles.grid}>
        <article className={`card ${styles.identity}`}>
          <h2>Profile</h2>
          <div className={styles.detail}>
            <span>Organization</span>
            <strong>{user.organizationName}</strong>
          </div>
          <div className={styles.detail}>
            <span>Role</span>
            <strong>{user.role}</strong>
          </div>
          <div className={styles.detail}>
            <span>Last active</span>
            <strong>
              {new Intl.DateTimeFormat("en", { dateStyle: "long", timeStyle: "short" }).format(
                new Date(user.lastActive),
              )}
            </strong>
          </div>
        </article>
        <aside className="card">
          <h2>Access controls</h2>
          <UserStatusSelect user={user} />
        </aside>
      </section>
    </div>
  );
}
