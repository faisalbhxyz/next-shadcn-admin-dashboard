"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type { HomepageSectionMode } from "@/data/ecommerce/types";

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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const schema = z.object({
  sectionKey: z
    .string()
    .min(1, "Section key is required")
    .regex(/^[a-z0-9_]+$/, "Use only lowercase letters, numbers, and underscores"),
  title: z.string().min(1, "Title is required"),
  icon: z.string().min(1, "Icon name is required"),
  mode: z.enum(["auto", "manual", "hybrid"]),
  maxItems: z.coerce.number().int().min(2).max(16),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export interface SectionCreatePayload {
  sectionKey: string;
  title: string;
  icon: string;
  mode: HomepageSectionMode;
  maxItems: number;
  isActive: boolean;
}

interface SectionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: SectionCreatePayload) => void;
}

export function SectionFormDialog({ open, onOpenChange, onSave }: SectionFormDialogProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      sectionKey: "",
      title: "",
      icon: "layout",
      mode: "manual",
      maxItems: 8,
      isActive: true,
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        sectionKey: "",
        title: "",
        icon: "layout",
        mode: "manual",
        maxItems: 8,
        isActive: true,
      });
    }
  }, [open, form]);

  const onSubmit = (values: FormValues) => {
    onSave({
      sectionKey: values.sectionKey,
      title: values.title,
      icon: values.icon,
      mode: values.mode as HomepageSectionMode,
      maxItems: values.maxItems,
      isActive: values.isActive,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add section</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="sectionKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Section key</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. flash_sale" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Flash Sale" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. zap, star, trending-up" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mode</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="auto">Auto</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maxItems"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max items</FormLabel>
                  <FormControl>
                    <Input type="number" min={2} max={16} {...field} />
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
              <Button type="submit">Create section</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
