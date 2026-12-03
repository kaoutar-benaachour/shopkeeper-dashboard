import { z } from "zod";

import type { Product } from "@/data/shop-data";

const quantityMessage = "Quantity must be a whole number of at least 1.";

export function createNewSaleSchema(products: Product[]) {
  return z
    .object({
      productId: z.string().min(1, "Product is required."),
      customerName: z.string().trim().max(100, "Customer name must be 100 characters or fewer."),
      quantity: z.preprocess(
        (value) =>
          value === "" || (typeof value === "number" && Number.isNaN(value)) ? 0 : Number(value),
        z.number().int(quantityMessage).min(1, quantityMessage),
      ),
    })
    .superRefine(({ productId, quantity }, context) => {
      const product = products.find((item) => item.id === productId);
      if (product && quantity > product.stock) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["quantity"],
          message: `Not enough stock, only ${product.stock} left`,
        });
      }
    });
}

export type NewSaleFormInputValues = z.input<ReturnType<typeof createNewSaleSchema>>;
export type NewSaleFormValues = z.output<ReturnType<typeof createNewSaleSchema>>;
