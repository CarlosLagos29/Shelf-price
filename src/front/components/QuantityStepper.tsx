import styles from "@/front/styles/components/QuantityStepper.module.scss";

type QuantityStepperProps = {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  max?: number;
};

export function QuantityStepper({ quantity, onChange, label, max = 999 }: QuantityStepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={`Cantidad de ${label}`}>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(quantity - 1)}
        aria-label={quantity === 1 ? `Quitar ${label}` : `Restar uno de ${label}`}
      >
        −
      </button>
      <output className={styles.quantity} aria-live="polite">
        {quantity}
      </output>
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        aria-label={`Sumar uno de ${label}`}
      >
        +
      </button>
    </div>
  );
}
