"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { ROUTES } from "@/common/routes";
import { productIdSchema, productInputSchema } from "@/common/schemas/product";
import { cartProductIdsSchema } from "@/common/schemas/sale";
import type { ActionResult, CatalogItem } from "@/common/types";
import { Prisma } from "@/generated/prisma/client";
import { getAuthorizedUser, getSession } from "@/server/auth/guards";
import { prisma } from "@/server/db/prisma";
import { CATALOG_TAG, getProductCatalog } from "@/server/products/queries";

const FORBIDDEN = "No tenés permiso para hacer esto.";
const NOT_FOUND = "El producto no existe.";
const INVALID_FORM = "Revisá los datos del formulario.";

function readProductForm(formData: FormData) {
  return productInputSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    price: String(formData.get("price") ?? ""),
  });
}

function isPrismaError(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

async function nameTakenError(name: string): Promise<ActionResult<never>> {
  const [existing] = await prisma.$queryRaw<{ archived: boolean }[]>`
    SELECT archived_at IS NOT NULL AS archived
    FROM products
    WHERE lower(translate(replace(name, ' ', ''), 'áéíóúüÁÉÍÓÚÜ', 'aeiouuAEIOUU'))
        = lower(translate(replace(${name}, ' ', ''), 'áéíóúüÁÉÍÓÚÜ', 'aeiouuAEIOUU'))
    LIMIT 1`;
  const message = existing?.archived
    ? "Ya existe un producto archivado con ese nombre. Desarchivalo en lugar de crear otro."
    : "Ya existe un producto con ese nombre.";
  return { ok: false, error: message, fieldErrors: { name: [message] } };
}

function revalidateProducts() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath(ROUTES.adminProducts);
  revalidatePath(ROUTES.prices);
}

async function saveProduct(
  formData: FormData,
  productId?: string,
): Promise<ActionResult<{ id: string }>> {
  if (!(await getAuthorizedUser("OWNER"))) return { ok: false, error: FORBIDDEN };

  const id = productId === undefined ? undefined : productIdSchema.safeParse(productId);
  if (id && !id.success) return { ok: false, error: NOT_FOUND };

  const parsed = readProductForm(formData);
  if (!parsed.success) {
    return {
      ok: false,
      error: INVALID_FORM,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const product = id
      ? await prisma.product.update({
          where: { id: id.data },
          data: parsed.data,
          select: { id: true },
        })
      : await prisma.product.create({ data: parsed.data, select: { id: true } });
    revalidateProducts();
    return { ok: true, data: { id: product.id } };
  } catch (error) {
    if (isPrismaError(error, "P2002")) return nameTakenError(parsed.data.name);
    if (isPrismaError(error, "P2025")) return { ok: false, error: NOT_FOUND };
    throw error;
  }
}

export async function createProduct(
  _prev: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  return saveProduct(formData);
}

export async function updateProduct(
  productId: string,
  _prev: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  return saveProduct(formData, productId);
}

async function setArchived(productId: string, archived: boolean): Promise<ActionResult> {
  if (!(await getAuthorizedUser("OWNER"))) return { ok: false, error: FORBIDDEN };

  const id = productIdSchema.safeParse(productId);
  if (!id.success) return { ok: false, error: NOT_FOUND };

  const { count } = await prisma.product.updateMany({
    where: { id: id.data, archivedAt: archived ? null : { not: null } },
    data: { archivedAt: archived ? new Date() : null },
  });
  if (count === 0) {
    const exists = await prisma.product.count({ where: { id: id.data } });
    if (!exists) return { ok: false, error: NOT_FOUND };
  }

  revalidateProducts();
  return { ok: true, data: undefined };
}

export async function archiveProduct(productId: string): Promise<ActionResult> {
  return setArchived(productId, true);
}

export async function unarchiveProduct(productId: string): Promise<ActionResult> {
  return setArchived(productId, false);
}

export async function getCartItems(productIds: string[]): Promise<CatalogItem[]> {
  if (!(await getSession())) return [];
  const parsed = cartProductIdsSchema.safeParse(productIds);
  if (!parsed.success) return [];

  const wanted = new Set(parsed.data);
  const { items } = await getProductCatalog();
  return items
    .filter((product) => !product.archived && wanted.has(product.id))
    .map(({ id, name, price }) => ({ id, name, price }));
}
