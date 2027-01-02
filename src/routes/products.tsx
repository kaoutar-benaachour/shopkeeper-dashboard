import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Ellipsis, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { AppLayout } from "@/components/shop/AppLayout";
import { StockBadge } from "@/components/shop/StockBadge";
import { ProductTile } from "@/components/shop/Zellige";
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
import { Skeleton } from "@/components/ui/skeleton";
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
import { getInventoryStatus, type InventoryStatus } from "@/lib/inventory";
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

const statusFilters = ["All", "In stock", "Low stock", "Out of stock"] as const;

function ProductsPage() {
  const { products, loading, addProduct, updateProduct, deleteProduct, shopSettings } =
    useShopData();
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
  const [statusFilter, setStatusFilter] = useState<"All" | InventoryStatus>("All");
  const matchingProducts = search.trim() ? (searchResults ?? []) : products;
  const withStatus = (filter: "All" | InventoryStatus) =>
    filter === "All"
      ? matchingProducts
      : matchingProducts.filter(
          (product) => getInventoryStatus(product.stock, lowStockThreshold) === filter,
        );
  const visibleProducts = withStatus(statusFilter);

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

  return (
    <AppLayout
      title="Products"
      subtitle="Prices, stock levels and what needs reordering"
      actions={
        <Button size="lg" onClick={openNewProduct}>
          <Plus /> Add product
        </Button>
      }
    >
      <section
        className="overflow-hidden rounded-2xl border border-border bg-card"
        aria-label="Product inventory"
      >
        <div className="flex flex-col-reverse gap-3 border-b border-border p-3 md:flex-row md:items-center md:justify-between sm:p-4">
          <div
            className="-mx-1 flex gap-1 overflow-x-auto px-1"
            role="group"
            aria-label="Filter by stock status"
          >
            {statusFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={statusFilter === filter}
                onClick={() => setStatusFilter(filter)}
                className={`flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${statusFilter === filter ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {filter}
                <span className="text-xs tabular-nums opacity-75">{withStatus(filter).length}</span>
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-[280px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search products"
              placeholder="Search by name or category"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 pl-9"
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Product</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12 pr-3">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 6 }, (_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell colSpan={6} className="px-5 py-3">
                    <Skeleton className="h-10" />
                  </TableCell>
                </TableRow>
              ))}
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
              return (
                <TableRow key={product.id}>
                  <TableCell className="py-3 pl-5">
                    <div className="flex items-center gap-3">
                      <ProductTile name={product.name} />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-[13px] text-muted-foreground md:hidden">
                          {product.category}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                    {product.category}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-medium tabular-nums">
                    {product.price.toLocaleString("en-US")}{" "}
                    <span className="text-xs font-normal text-muted-foreground">{currency}</span>
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {product.stock}
                  </TableCell>
                  <TableCell>
                    <StockBadge stock={product.stock} threshold={lowStockThreshold} />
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
            {!loading && !searchLoading && !searchError && visibleProducts.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-36 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Search className="size-5" />
                    <span>No products match these filters.</span>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </section>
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
