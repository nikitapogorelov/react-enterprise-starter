import { Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { billingKeys, getBilling } from "@/entities/billing";
import { useAnalytics } from "@/shared/analytics";
import { useFeatureFlag } from "@/shared/feature-flags";
import { Button, ErrorState, Skeleton, Table, useToast } from "@/shared/ui";
import styles from "./billing.module.css";

export function BillingPage() {
  const query = useQuery({
    queryKey: billingKeys.all,
    queryFn: ({ signal }) => getBilling(signal),
  });
  const canExport = useFeatureFlag("billingExport");
  const analytics = useAnalytics();
  const { notify } = useToast();
  const exportReport = () => {
    analytics.track("billing_report_exported");
    notify("Demo billing report exported");
  };
  if (query.isLoading)
    return (
      <div className="page">
        <Skeleton style={{ height: 320 }} />
      </div>
    );
  if (query.isError || !query.data)
    return (
      <div className="page">
        <ErrorState
          description="Billing data could not be loaded."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  const data = query.data;
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Billing</h1>
          <p>Subscription, utilization, and invoice history.</p>
        </div>
        {canExport && (
          <div className={styles.actions}>
            <Button variant="secondary" onClick={exportReport}>
              <Download size={16} />
              Export report
            </Button>
          </div>
        )}
      </header>
      <section className={styles.summary}>
        <article className={`card ${styles.stat}`}>
          <span>Current plan</span>
          <strong>{data.plan}</strong>
          <small className="muted">
            Renews{" "}
            {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
              new Date(data.renewalDate),
            )}
          </small>
        </article>
        <article className={`card ${styles.stat}`}>
          <span>Seat utilization</span>
          <strong>
            {data.seatsUsed} / {data.seatsTotal}
          </strong>
          <small className="muted">
            {Math.round((data.seatsUsed / data.seatsTotal) * 100)}% allocated
          </small>
        </article>
        <article className={`card ${styles.stat}`}>
          <span>Monthly spend</span>
          <strong>
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 0,
            }).format(data.monthlySpend)}
          </strong>
          <small className="muted">Current billing period</small>
        </article>
      </section>
      <section>
        <h2>Invoice history</h2>
        <Table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>
                  <strong>{invoice.id}</strong>
                </td>
                <td>
                  {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                    new Date(invoice.date),
                  )}
                </td>
                <td>
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
                    invoice.amount,
                  )}
                </td>
                <td>{invoice.status}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </div>
  );
}
