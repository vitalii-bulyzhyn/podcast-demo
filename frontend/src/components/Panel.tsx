import styles from "./panel.module.css";

type PanelProps = {
  title: string;
  children: React.ReactNode;
};

export function Panel({ title, children }: PanelProps) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.heading}>{title}</h2>
      {children}
    </section>
  );
}
