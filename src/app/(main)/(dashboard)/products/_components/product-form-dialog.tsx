"use client";

import * as React from "react";
import Image from "next/image";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  ImageUploadCard,
  PRODUCT_IMAGE_ASPECT_RATIO,
  PRODUCT_IMAGE_MAX_SIZE_BYTES,
} from "@/components/image-upload-card";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "@/components/rich-text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Product } from "@/data/ecommerce/types";
import type { Category } from "@/data/ecommerce/types";
import { useCurrency } from "@/contexts/currency-context";

const schema = z.object({
  name: z.string().min(1, "Required"),
  description: z.string(),
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).optional(),
  categoryId: z.string().min(1, "Required"),
  stock: z.coerce.number().min(0),
  lowStockThreshold: z.coerce.number().min(0),
  sku: z.string(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export interface ProductSavePayload {
  id?: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  stock: number;
  lowStockThreshold: number;
  sku: string;
  isActive: boolean;
  imageFiles: File[];
}

interface ProductFormDialogProps {
  product: Product | null;
  categories: Category[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: ProductSavePayload) => void;
}

export function ProductFormDialog({
  product,
  categories,
  open,
  onOpenChange,
  onSave,
}: ProductFormDialogProps) {
  const isEdit = !!product?.id;
  const [imageFiles, setImageFiles] = React.useState<File[]>([]);
  const [previews, setPreviews] = React.useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      compareAtPrice: product?.compareAtPrice ?? undefined,
      categoryId: product?.categoryId ?? "",
      stock: product?.stock ?? 0,
      lowStockThreshold: product?.lowStockThreshold ?? 10,
      sku: product?.sku ?? "",
      isActive: product?.isActive ?? true,
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        name: product?.name ?? "",
        description: product?.description ?? "",
        price: product?.price ?? 0,
        compareAtPrice: product?.compareAtPrice ?? undefined,
        categoryId: product?.categoryId ?? categories[0]?.id ?? "",
        stock: product?.stock ?? 0,
        lowStockThreshold: product?.lowStockThreshold ?? 10,
        sku: product?.sku ?? "",
        isActive: product?.isActive ?? true,
      });
      setImageFiles([]);
    }
  }, [open, product, categories, form]);

  React.useEffect(() => {
    const urls = imageFiles.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, [imageFiles]);

  const onSubmit = (values: FormValues) => {
    onSave({
      id: product?.id,
      name: values.name,
      description: values.description,
      price: values.price,
      compareAtPrice:
        values.compareAtPrice && values.compareAtPrice > 0 ? values.compareAtPrice : undefined,
      categoryId: values.categoryId,
      stock: values.stock,
      lowStockThreshold: values.lowStockThreshold,
      sku: values.sku,
      isActive: values.isActive,
      imageFiles,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Product" : "Add Product"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <RichTextEditor
                      editorKey={open ? (product?.id ?? "new") : "closed"}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Product description (features, details, etc.)"
                      minHeight="140px"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="compareAtPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Regular price</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} value={field.value ?? ""} placeholder="Original price (optional)" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount price (sale)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} placeholder="Sale price" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lowStockThreshold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Low stock alert at</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Images</FormLabel>
              <p className="text-muted-foreground text-xs">Max 2 MB per image, 1:1 aspect ratio. Multiple images allowed.</p>
              <FormControl>
                <ImageUploadCard
                  label=""
                  multiple
                  value={imageFiles}
                  onChange={(v) => setImageFiles(Array.isArray(v) ? v : v ? [v] : [])}
                  maxFileSize={PRODUCT_IMAGE_MAX_SIZE_BYTES}
                  aspectRatio={PRODUCT_IMAGE_ASPECT_RATIO}
                />
              </FormControl>
              <div className="mt-2 flex flex-wrap gap-2">
                {previews.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-md border object-cover"
                    unoptimized
                  />
                ))}
                {previews.length === 0 &&
                  (product?.images ?? []).slice(0, 4).map((src) => (
                    <Image
                      key={src}
                      src={src}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-md border object-cover"
                      unoptimized
                    />
                  ))}
              </div>
            </FormItem>
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="!mt-0">Active</FormLabel>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">{isEdit ? "Update" : "Add"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
