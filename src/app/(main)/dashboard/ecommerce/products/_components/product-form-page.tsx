"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { toast } from "sonner";
import type { Product } from "@/data/ecommerce/types";
import type { Category } from "@/data/ecommerce/types";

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

interface ProductFormPageProps {
  product: Product | null;
  categories: Category[];
}

export function ProductFormPage({ product, categories }: ProductFormPageProps) {
  const router = useRouter();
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
      categoryId: product?.categoryId ?? categories[0]?.id ?? "",
      stock: product?.stock ?? 0,
      lowStockThreshold: product?.lowStockThreshold ?? 10,
      sku: product?.sku ?? "",
      isActive: product?.isActive ?? true,
    },
  });

  React.useEffect(() => {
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
  }, [product, categories, form]);

  React.useEffect(() => {
    const urls = imageFiles.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, [imageFiles]);

  const onSubmit = async (values: FormValues) => {
    try {
      const url = isEdit
        ? `/api/ecommerce/products/${product!.id}`
        : "/api/ecommerce/products";
      const method = isEdit ? "PATCH" : "POST";
      const fd = new FormData();
      fd.append("name", values.name);
      fd.append("description", values.description ?? "");
      fd.append("price", String(values.price));
      if (values.compareAtPrice != null && values.compareAtPrice > 0) {
        fd.append("compareAtPrice", String(values.compareAtPrice));
      }
      fd.append("categoryId", values.categoryId);
      fd.append("stock", String(values.stock));
      fd.append("lowStockThreshold", String(values.lowStockThreshold));
      fd.append("sku", values.sku ?? "");
      fd.append("isActive", String(values.isActive));
      for (const f of imageFiles) {
        fd.append("images", f);
      }

      const res = await fetch(url, { method, body: fd });
      if (!res.ok) throw new Error("Failed to save");
      toast.success(isEdit ? "Product updated" : "Product added");
      router.push("/dashboard/ecommerce/products");
      router.refresh();
    } catch {
      toast.error("Failed to save product");
    }
  };

  return (
    <div className="@container/main flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <nav className="text-muted-foreground flex items-center gap-2 text-sm">
          <Link
            href="/dashboard/ecommerce/products"
            className="hover:text-foreground transition-colors"
          >
            Products
          </Link>
          <span>/</span>
          <span className="text-foreground">
            {isEdit ? "Edit product" : "Add product"}
          </span>
        </nav>
        <h1 className="font-semibold text-2xl tracking-tight">
          {isEdit ? "Edit Product" : "Add Product"}
        </h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product details</CardTitle>
                  <CardDescription>
                    Name, description, and category
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Product name" />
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
                            editorKey={isEdit ? product!.id : "new"}
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Product description (features, details, etc.)"
                            minHeight="160px"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pricing</CardTitle>
                  <CardDescription>
                    Regular price and discount price (selling price)
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="compareAtPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Regular price (BDT) — optional</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            value={field.value ?? ""}
                            placeholder="Original price"
                          />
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
                        <FormLabel>Discount price (BDT)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} placeholder="Sale price" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Inventory</CardTitle>
                  <CardDescription>
                    Stock, SKU, and low-stock alert
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SKU</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g. SKU-001" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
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
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Media</CardTitle>
                  <CardDescription>Product images. Max 2 MB each, 1:1 ratio. Multiple allowed.</CardDescription>
                </CardHeader>
                <CardContent>
                  <FormItem>
                    <FormLabel>Images</FormLabel>
                    <FormControl>
                      <ImageUploadCard
                        label=""
                        multiple
                        value={imageFiles}
                        onChange={(v) =>
                          setImageFiles(
                            Array.isArray(v) ? v : v ? [v] : []
                          )
                        }
                        maxFileSize={PRODUCT_IMAGE_MAX_SIZE_BYTES}
                        aspectRatio={PRODUCT_IMAGE_ASPECT_RATIO}
                      />
                    </FormControl>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {previews.map((src) => (
                        <Image
                          key={src}
                          src={src}
                          alt=""
                          width={80}
                          height={80}
                          className="size-20 rounded-md border object-cover"
                          unoptimized
                        />
                      ))}
                      {previews.length === 0 &&
                        (product?.images ?? []).slice(0, 4).map((src) => (
                          <Image
                            key={src}
                            src={src}
                            alt=""
                            width={80}
                            height={80}
                            className="size-20 rounded-md border object-cover"
                            unoptimized
                          />
                        ))}
                    </div>
                  </FormItem>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Status</CardTitle>
                  <CardDescription>
                    Visible on storefront when active
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between gap-2">
                        <FormLabel className="!mt-0">Active</FormLabel>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex flex-row gap-2 border-t pt-4">
            <Button type="submit">{isEdit ? "Update product" : "Add product"}</Button>
            <Button type="button" variant="outline" asChild>
              <Link href="/dashboard/ecommerce/products">Cancel</Link>
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
