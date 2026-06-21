import { useQuery } from "@tanstack/react-query";
import { getOrganizations, organizationKeys } from "@/entities/organization";
import { useFeatureFlag } from "@/shared/feature-flags";
import { ErrorState, Skeleton } from "@/shared/ui";
import styles from "./organizations.module.css";

export function OrganizationsPage() {
  const advancedFilters = useFeatureFlag("advancedOrganizationFilters");
  const query = useQuery({
    queryKey: organizationKeys.all,
    queryFn: ({ signal }) => getOrganizations(signal),
  });
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Organizations</h1>
          <p>Workspace health, membership, and plan adoption.</p>
        </div>
      </header>
      {advancedFilters && (
        <div className={styles.flag}>
          Advanced organization filters are enabled by the configured feature flag provider.
        </div>
      )}
      {query.isLoading && (
        <div className={styles.grid}>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} style={{ height: 190 }} />
          ))}
        </div>
      )}
      {query.isError && (
        <ErrorState
          description="Organizations could not be loaded."
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data && (
        <section className={styles.grid}>
          {query.data.map((organization) => (
            <article className={`card ${styles.organization}`} key={organization.id}>
              <div className={styles.organizationHeader}>
                <h2>{organization.name}</h2>
                <span className={styles.plan}>{organization.plan}</span>
              </div>
              <div className={styles.stats}>
                <span>{organization.members} members</span>
                <span>{organization.usage}% usage</span>
              </div>
              <div className={styles.progress} aria-label={`${organization.usage}% quota used`}>
                <span style={{ width: `${organization.usage}%` }} />
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
