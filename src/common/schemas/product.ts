import { z } from "zod";

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "Ingresá el nombre."),
  price: z
    .string()
    .trim()
    .min(1, { error: "Ingresá el precio.", abort: true })
    .regex(/^\d+([.,]\d+)?$/, {
      error: "El precio solo puede tener números y una coma o punto para los centavos.",
      abort: true,
    })
    .regex(/^\d+([.,]\d{1,2})?$/, {
      error:
        "El precio puede tener hasta 2 decimales. No uses punto para los miles: 1500 o 1500,50.",
      abort: true,
    })
    .regex(/^\d{1,10}([.,]|$)/, { error: "El precio es demasiado alto.", abort: true })
    .transform((price) => price.replace(",", "."))
    .refine((price) => Number(price) > 0, "El precio tiene que ser mayor a 0."),
});

export const productIdSchema = z.uuid("Producto inválido.");

export type ProductInput = z.output<typeof productInputSchema>;
export type ProductFormValues = z.input<typeof productInputSchema>;
