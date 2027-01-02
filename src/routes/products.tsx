import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Ellipsis, PackagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { AppLayout } from "@/components/shop/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { categoryOptions, type Product } from "@/data/shop-data";
import { getInventoryStatus } from "@/lib/inventory";
import { useShopData } from "@/components/shop/ShopDataProvider";
import { fetchProducts } from "@/lib/shop-api";
import { toast } from "sonner";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Products | Atelier Shop Manager" },
      {
        name: "description",
        content: "Search and manage product details, prices, and stock levels.",
      },
      { property: "og:title", content: "Products | Atelier Shop Manager" },
      {
        property: "og:description",
        content: "Search and manage product details, prices, and stock levels.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsPage,
});

const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(80, "Use 80 characters or fewer."),
  category: z.enum(categoryOptions, {
    message: "Choose a category.",
  }),
  price: z.coerce
    .number()
    .positive("Price must be greater than zero.")
    .max(999999.99, "Price cannot be more than 999,999.99.")
    .finite("Enter a valid price."),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(999999, "Stock cannot be more than 999,999."),
});
type ProductFormValues = z.infer<typeof productSchema>;

function ProductFormDialog({
  open,
  onOpenChange,
  product,
  currency,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  currency: string;
  onSave: (values: ProductFormValues) => void | Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      category: (product?.category as ProductFormValues["category"]) ?? "Home & living",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: product?.name ?? "",
        category: (product?.category as ProductFormValues["category"]) ?? "Home & living",
        price: product?.price ?? 0,
        stock: product?.stock ?? 0,
      });
    }
  }, [open, product, reset]);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) reset();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-display">
            {product ? "Edit product" : "Add a product"}
          </DialogTitle>
          <DialogDescription>
            {product
              ? "Update the details and stock level for this item."
              : "Add an item to your shop inventory."}
          </DialogDescription>
        </DialogHeader>
        <form id="product-form" className="space-y-4" noValidate onSubmit={handleSubmit(onSave)}>
          <div className="space-y-1.5">
            <Label htmlFor="product-name">Product name</Label>
            <Input
              id="product-name"
              placeholder="e.g. Atlas Ceramic Mug"
              autoComplete="off"
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-category">Category</Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="product-category" aria-label="Category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-price">Price ({currency})</Label>
              <Input
                id="product-price"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                {...register("price")}
                aria-invalid={!!errors.price}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-stock">Stock quantity</Label>
              <Input
                id="product-stock"
                type="number"
                step="1"
                min="0"
                placeholder="0"
                {...register("stock")}
                aria-invalid={!!errors.stock}
              />
              {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" disabled={isSubmitting}>
            {product ? "Save changes" : "Add product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, shopSettings } = useShopData();
  const currency = shopSettings?.currency ?? "MAD";
  const lowStockThreshold = Number(shopSettings?.low_stock_threshold ?? 5);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Product[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchRevision, setSearchRevision] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const visibleProducts = search.trim() ? (searchResults ?? []) : products;

  // Wait briefly after typing, then search on the server. Cleanup cancels stale
  // responses so a slower earlier request cannot replace the newest results.
  useEffect(() => {
    const query = search.trim();
    let cancelled = false;

    if (!query) {
      setSearchResults(null);
      setSearchLoading(false);
      setSearchError(null);
      return;
    }

    setSearchResults(null);
    setSearchLoading(false);
    setSearchError(null);
    const timeout = window.setTimeout(async () => {
      setSearchLoading(true);
      try {
        const results = await fetchProducts(query);
        if (!cancelled) setSearchResults(results);
      } catch (error) {
        if (!cancelled) {
          setSearchError(error instanceof Error ? error.message : "Could not search products.");
        }
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [search, searchRevision]);

  const openNewProduct = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEditProduct = (product: Product) => {
    setEditing(product);
    setDialogOpen(true);
  };
  const saveProduct = async (values: ProductFormValues) => {
    try {
      if (editing) {
        await updateProduct(editing.id, values);
        toast.success("Product updated");
      } else {
        await addProduct(values);
        toast.success("Product added");
      }

      if (search.trim()) setSearchRevision((revision) => revision + 1);

      setDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the product.");
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deleting) return;

    try {
      await deleteProduct(deleting.id);
      toast.success("Product deleted");
      if (search.trim()) setSearchRevision((revision) => revision + 1);
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the product.");
    }
  };

  const statusVariant = (stock: number) => {
    const status = getInventoryStatus(stock, lowStockThreshold);
    if (status === "In stock") return "bg-success-soft text-success border-transparent";
    if (status === "Low stock") return "bg-warning-soft text-warning border-transparent";
    return "bg-muted text-muted-foreground border-transparent";
  };

  return (
    <AppLayout
      title="Products"
      subtitle="Manage your inventory and stock levels"
      search={search}
      onSearchChange={setSearch}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Keep your shelves in sync.</p>
          <h2 className="mt-1 font-display text-xl font-bold">Product inventory</h2>
        </div>
        <Button onClick={openNewProduct}>
          <Plus className="size-4" /> Add product
        </Button>
      </div>
      <section className="border border-border bg-card" aria-label="Product inventory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold">All products</span>
            <Badge variant="secondary" className="rounded-sm px-1.5 font-medium">
              {visibleProducts.length}
            </Badge>
          </div>
          <div className="relative w-full sm:w-[250px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12 pr-3">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {searchLoading && (
              <TableRow>
                <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">
                  Searching products…
                </TableCell>
              </TableRow>
            )}
            {!searchLoading && searchError && (
              <TableRow>
                <TableCell colSpan={6} className="h-20 text-center text-destructive">
                  {searchError}
                </TableCell>
              </TableRow>
            )}
            {visibleProducts.map((product) => {
              const status = getInventoryStatus(product.stock, lowStockThreshold);
              return (
                <TableRow key={product.id}>
                  <TableCell className="min-w-[190px] pl-5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                        <PackagePlus className="size-4" />
                      </span>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{product.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {product.category}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-medium tabular-nums">
                    {product.price.toLocaleString("en-US")}{" "}
                    <span className="text-xs font-normal text-muted-foreground">{currency}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                  <TableCell>
                    <Badge
                      className={`rounded-sm font-medium shadow-none ${statusVariant(product.stock)}`}
                    >
                      {status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${product.name}`}
                        >
                          <Ellipsis className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => openEditProduct(product)}>
                          <Pencil /> Edit product
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onSelect={() => setDeleting(product)}
                        >
                          <Trash2 /> Delete product
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
            {!searchLoading && !searchError && visibleProducts.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-36 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Search className="size-5" />
                    <span>No products match your search.</span>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </section>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {search.trim()
            ? `${visibleProducts.length} matching products`
            : `Showing ${visibleProducts.length} of ${products.length} products`}
        </span>
        <span>All prices in {currency}</span>
      </div>

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
        currency={currency}
        onSave={saveProduct}
      />
      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `${deleting.name} will be removed from your inventory.`
                : "This product will be removed from your inventory."}{" "}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep product</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => void confirmDeleteProduct()}
            >
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
