"use client";

import { useActionState, useState } from "react";
import type { ActionResult, ProductListItem } from "@/common/types";
import { Alert } from "@/front/components/Alert";
import { Button } from "@/front/components/Button";
import { Dialog } from "@/front/components/Dialog";
import { Field, fieldDescriptionId } from "@/front/components/Field";
import { Input } from "@/front/components/Input";
import { createProduct, updateProduct } from "@/server/products/actions";
import styles from "@/front/styles/components/ProductFormDialog.module.scss";

type ProductFormDialogProps = {
  product?: ProductListItem;
  onClose: () => void;
  onSaved: (message: string) => void;
};

type SaveResult = ActionResult<{ id: string }> | null;

export function ProductFormDialog({ product, onClose, onSaved }: ProductFormDialogProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price.replace(".", ",") ?? "");

  const [state, formAction, isPending] = useActionState(
    async (prev: SaveResult, formData: FormData) => {
      const result = product
        ? await updateProduct(product.id, prev, formData)
        : await createProduct(prev, formData);
      if (result.ok) onSaved(product ? "Producto actualizado." : "Producto creado.");
      return result;
    },
    null,
  );

  const errors = state && !state.ok ? state.fieldErrors : undefined;
  const generalError = state && !state.ok && !state.fieldErrors ? state.error : null;

  return (
    <Dialog open onClose={onClose} title={product ? "Editar producto" : "Nuevo producto"}>
      <form action={formAction} className={styles.form}>
        <Field label="Nombre" htmlFor="product-name" errors={errors?.name}>
          <Input
            id="product-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            aria-invalid={Boolean(errors?.name)}
            aria-describedby={fieldDescriptionId("product-name")}
            required
          />
        </Field>

        <Field
          label="Precio"
          htmlFor="product-price"
          errors={errors?.price}
          hint="Con coma o punto para los centavos: 1500 o 1500,50."
        >
          <Input
            id="product-price"
            name="price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={Boolean(errors?.price)}
            aria-describedby={fieldDescriptionId("product-price")}
            required
          />
        </Field>

        {generalError && <Alert>{generalError}</Alert>}

        <div className={styles.actions}>
          <Button onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" isLoading={isPending}>
            {isPending ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
