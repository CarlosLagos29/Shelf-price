import styles from "@/front/styles/components/PagePlaceholder.module.scss";

type PagePlaceholderProps = {
  title: string;
  phase: number;
};

export function PagePlaceholder({ title, phase }: PagePlaceholderProps) {
  return (
    <section className={styles.placeholder}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.note}>Pantalla en construcción (fase {phase}).</p>
    </section>
  );
}
