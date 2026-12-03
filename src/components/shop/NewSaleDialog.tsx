import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import type { Product } from "@/data/shop-data";
import {
  createNewSaleSchema,
  type NewSaleFormInputValues,
  type NewSaleFormValues,
} from "@/lib/sales-validation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type NewSaleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
  currency: string;
  onSave: (values: NewSaleFormValues) => void | Promise<void>;
};

export function NewSaleDialog({
  open,
  onOpenChange,
  products,
  currency,
  onSave,
}: NewSaleDialogProps) {
  const schema = createNewSaleSchema(products);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<NewSaleFormInputValues, unknown, NewSaleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { productId: "", customerName: "", quantity: 1 },
  });
  const productId = useWatch({ control, name: "productId" });
  const quantity = useWatch({ control, name: "quantity" });
  const selectedProduct = products.find((product) => product.id === productId);
  const total =
    selectedProduct && Number.isFinite(Number(quantity))
      ? selectedProduct.price * Number(quantity)
      : 0;

  useEffect(() => {
    if (open) reset({ productId: "", customerName: "", quantity: 1 });
  }, [open, reset]);

  const closeDialog = (nextOpen: boolean) => {
    if (!nextOpen) reset({ productId: "", customerName: "", quantity: 1 });
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="font-display">New sale</DialogTitle>
          <DialogDescription>Record a sale and update your inventory.</DialogDescription>
        </DialogHeader>
        <form id="new-sale-form" className="space-y-4" noValidate onSubmit={handleSubmit(onSave)}>
          <div className="space-y-1.5">
            <Label htmlFor="sale-customer">
              Customer name <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="sale-customer"
              autoComplete="name"
              placeholder="Walk-in customer"
              maxLength={100}
              {...register("customerName")}
              aria-invalid={!!errors.customerName}
            />
            {errors.customerName && (
              <p className="text-xs text-destructive">{errors.customerName.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sale-product">Product</Label>
            <Select
              value={productId}
              onValueChange={(value) =>
                setValue("productId", value, { shouldValidate: true, shouldDirty: true })
              }
            >
              <SelectTrigger
                id="sale-product"
                aria-label="Product"
                aria-invalid={!!errors.productId}
              >
                <SelectValue placeholder="Choose a product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} · {product.price.toLocaleString("en-US")} {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productId && (
              <p className="text-xs text-destructive">{errors.productId.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sale-quantity">Quantity</Label>
            <Input
              id="sale-quantity"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              {...register("quantity", { valueAsNumber: true })}
              aria-invalid={!!errors.quantity}
            />
            {errors.quantity && (
              <p className="text-xs text-destructive">{errors.quantity.message}</p>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border pt-3">
            <Label htmlFor="sale-total">Total</Label>
            <div className="flex items-center gap-2">
              <Input
                id="sale-total"
                aria-label="Total"
                readOnly
                value={total.toLocaleString("en-US")}
                className="h-9 w-28 text-right font-semibold tabular-nums"
              />
              <span className="text-xs text-muted-foreground">{currency}</span>
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => closeDialog(false)}>
            Cancel
          </Button>
          <Button type="submit" form="new-sale-form" disabled={isSubmitting}>
            Save sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
