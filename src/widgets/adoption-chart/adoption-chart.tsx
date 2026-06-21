import styles from "./adoption-chart.module.css";

export default function AdoptionChart({ data }: { data: Array<{ month: string; value: number }> }) {
  return (
    <div
      className={styles.chart}
      role="img"
      aria-label={`Feature adoption increased from ${data[0]?.value ?? 0}% to ${data.at(-1)?.value ?? 0}%`}
    >
      {data.map((item) => (
        <div className={styles.column} key={item.month}>
          <div
            className={styles.bar}
            style={{ height: `${item.value}%` }}
            title={`${item.value}%`}
          />
          <span className={styles.label}>{item.month}</span>
        </div>
      ))}
    </div>
  );
}
