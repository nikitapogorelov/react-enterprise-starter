import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardKeys, getDashboard } from "@/entities/dashboard";
import { ErrorState, Skeleton } from "@/shared/ui";
import styles from "./dashboard.module.css";

const AdoptionChart = lazy(() => import("@/widgets/adoption-chart"));

export function DashboardPage() {
  const query = useQuery({
    queryKey: dashboardKeys.all,
    queryFn: ({ signal }) => getDashboard(signal),
  });
  if (query.isError)
    return (
      <div className="page">
        <ErrorState
          description="Dashboard data is unavailable."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Operational overview for your workspace.</p>
        </div>
      </header>
      <section className={styles.metrics} aria-label="Key metrics">
        {query.isLoading
          ? Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className={styles.loading} />
            ))
          : query.data?.metrics.map((metric) => (
              <article className={`card ${styles.metric}`} key={metric.label}>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                <small>{metric.change} this month</small>
              </article>
            ))}
      </section>
      {query.data && (
        <section className={styles.grid}>
          <article className="card">
            <h2>Feature adoption</h2>
            <Suspense fallback={<Skeleton className={styles.loading} />}>
              <AdoptionChart data={query.data.adoption} />
            </Suspense>
          </article>
          <article className="card">
            <h2>Recent activity</h2>
            <div className={styles.activity}>
              {query.data.activity.map((item) => (
                <div className={styles.activityItem} key={item.id}>
                  <span>
                    <strong>{item.actor}</strong> {item.action}
                  </span>
                  <small>{item.time}</small>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}
    </div>
  );
}
