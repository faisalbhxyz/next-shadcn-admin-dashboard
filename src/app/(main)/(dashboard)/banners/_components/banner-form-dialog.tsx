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
import { ImageUploadCard } from "@/components/image-upload-card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { Banner } from "@/data/ecommerce/types";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  link: z.string().optional(),
  sortOrder: z.coerce.number(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export interface BannerSavePayload {
  id?: string;
  title: string;
  link: string;
  sortOrder: number;
  isActive: boolean;
  imageFile?: File | null;
}

interface BannerFormDialogProps {
  banner: Banner | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: BannerSavePayload) => void;
}

export function BannerFormDialog({ banner, open, onOpenChange, onSave }: BannerFormDialogProps) {
  const isEdit = !!banner?.id;
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: banner?.title ?? "",
      link: banner?.link ?? "",
      sortOrder: banner?.sortOrder ?? 0,
      isActive: banner?.isActive ?? true,
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        title: banner?.title ?? "",
        link: banner?.link ?? "",
        sortOrder: banner?.sortOrder ?? 0,
        isActive: banner?.isActive ?? true,
      });
      setImageFile(null);
    }
  }, [open, banner, form]);

  React.useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const onSubmit = (values: FormValues) => {
    if (!isEdit && !imageFile && !banner?.image) {
      form.setError("title", { message: "Image is required for new banner" });
      return;
    }
    onSave({
      id: banner?.id,
      title: values.title,
      link: values.link ?? "",
      sortOrder: values.sortOrder,
      isActive: values.isActive,
      imageFile: isEdit ? imageFile : imageFile ?? null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Banner" : "Add Banner"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Banner title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Image {!isEdit ? "(required)" : ""}</FormLabel>
              <FormControl>
                <ImageUploadCard
                  label=""
                  value={imageFile}
                  onChange={(v) => setImageFile(Array.isArray(v) ? v[0] ?? null : v)}
                />
              </FormControl>
              {(imagePreview || banner?.image) && (
                <div className="mt-2">
                  <Image
                    src={imagePreview ?? banner?.image ?? ""}
                    alt=""
                    width={200}
                    height={80}
                    className="h-20 w-full max-w-[200px] rounded-md border object-cover"
                    unoptimized
                  />
                </div>
              )}
            </FormItem>
            <FormField
              control={form.control}
              name="sortOrder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sort order</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
