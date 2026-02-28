"use client";

import * as React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { toast } from "sonner";

import type {
  HomepageSection,
  HomepageSectionMode,
  Product,
  ResolvedSectionProduct,
  SectionPinnedProduct,
} from "@/data/ecommerce/types";
import type { Category } from "@/data/ecommerce/types";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";

// Preserve last opened tab per section
const tabStateByKey: Record<string, string> = {};

interface SectionEditorModalProps {
  sectionKey: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

async function fetchSection(sectionKey: string) {
  const res = await fetch(`/api/admin/homepage-sections/${sectionKey}`, { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch section");
  return res.json() as Promise<{ section: HomepageSection; products: ResolvedSectionProduct[] }>;
}

async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("/api/ecommerce/products?activeOnly=false&limit=200", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/ecommerce/categories", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

async function fetchProductStats(days: number): Promise<Record<string, number>> {
  const res = await fetch(`/api/admin/homepage-sections/product-stats?days=${days}`, { credentials: "include" });
  if (!res.ok) return {};
  return res.json();
}

export function SectionEditorModal({ sectionKey, open, onOpenChange }: SectionEditorModalProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState("settings");
  const effectiveKey = sectionKey ?? "";

  React.useEffect(() => {
    if (open && effectiveKey) {
      const saved = tabStateByKey[effectiveKey];
      if (saved) setActiveTab(saved);
    }
  }, [open, effectiveKey]);

  const handleTabChange = (v: string) => {
    setActiveTab(v);
    if (effectiveKey) tabStateByKey[effectiveKey] = v;
  };

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "homepage-sections", effectiveKey],
    queryFn: () => fetchSection(effectiveKey),
    enabled: open && !!effectiveKey,
  });

  const section = data?.section;

  if (!sectionKey) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{section?.title ?? effectiveKey} — Section editor</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-muted-foreground">Loading…</div>
        ) : section ? (
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="settings" className="mt-4">
              <SettingsTab section={section} sectionKey={effectiveKey} onOpenChange={onOpenChange} />
            </TabsContent>
            <TabsContent value="products" className="mt-4">
              <ProductsTab section={section} sectionKey={effectiveKey} />
            </TabsContent>
            <TabsContent value="preview" className="mt-4">
              <PreviewTab sectionKey={effectiveKey} />
            </TabsContent>
          </Tabs>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

// —— Settings tab ——
function SettingsTab({
  section,
  sectionKey,
  onOpenChange,
}: {
  section: HomepageSection;
  sectionKey: string;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [mode, setMode] = React.useState<HomepageSectionMode>(section.mode);
  const [maxItems, setMaxItems] = React.useState(section.maxItems);
  const [autoDays, setAutoDays] = React.useState(section.autoDays);
  const [autoCategory, setAutoCategory] = React.useState(section.autoCategory);
  const [isActive, setIsActive] = React.useState(section.isActive);

  const { data: categories } = useQuery({
    queryKey: ["ecommerce", "categories"],
    queryFn: fetchCategories,
  });

  React.useEffect(() => {
    setMode(section.mode);
    setMaxItems(section.maxItems);
    setAutoDays(section.autoDays);
    setAutoCategory(section.autoCategory);
    setIsActive(section.isActive);
  }, [section]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/homepage-sections/${sectionKey}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mode,
          maxItems,
          autoDays,
          autoCategory,
          isActive,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Failed to save");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections", sectionKey] });
      toast.success("Settings saved");
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const showAuto = mode === "auto" || mode === "hybrid";

  return (
    <div className="space-y-6">
      <div>
        <Label className="mb-2 block">Mode</Label>
        <div className="grid grid-cols-3 gap-2">
          {(["auto", "manual", "hybrid"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "rounded-lg border p-3 text-left text-sm transition-colors",
                mode === m
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted/50",
              )}
            >
              <span className="font-medium capitalize">{m}</span>
              <p className="mt-1 text-muted-foreground text-xs">
                {m === "auto" && "Products chosen automatically by date or sales."}
                {m === "manual" && "Only pinned products are shown."}
                {m === "hybrid" && "Pinned first, then auto-fill remaining slots."}
              </p>
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Max items ({maxItems})</Label>
        <Slider
          value={[maxItems]}
          onValueChange={([v]) => setMaxItems(v ?? 8)}
          min={2}
          max={16}
          step={1}
          className="mt-2"
        />
      </div>
      {showAuto && (
        <>
          <div>
            <Label>Auto period (days) — {autoDays}</Label>
            <Slider
              value={[autoDays]}
              onValueChange={([v]) => setAutoDays(v ?? 30)}
              min={7}
              max={90}
              step={1}
              className="mt-2"
            />
          </div>
          <div>
            <Label>Category filter</Label>
            <Select value={autoCategory} onValueChange={setAutoCategory}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories?.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}
      <div className="flex items-center gap-2">
        <Switch checked={isActive} onCheckedChange={setIsActive} />
        <Label>Section is active</Label>
      </div>
      <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
        {saveMutation.isPending ? "Saving…" : "Save settings"}
      </Button>
    </div>
  );
}

// —— Products tab ——
function ProductsTab({ section, sectionKey }: { section: HomepageSection; sectionKey: string }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [unpinProductId, setUnpinProductId] = React.useState<string | null>(null);

  const { data: sectionData } = useQuery({
    queryKey: ["admin", "homepage-sections", sectionKey],
    queryFn: () => fetchSection(sectionKey),
  });
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["ecommerce", "products", "all"],
    queryFn: fetchProducts,
  });
  const { data: salesCounts = {} } = useQuery({
    queryKey: ["admin", "product-stats", section.autoDays],
    queryFn: () => fetchProductStats(section.autoDays),
  });

  const pinned = sectionData?.section?.pinnedProducts ?? [];
  const pinnedIds = new Set(pinned.map((p) => p.productId));
  const filteredProducts = search.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.categoryName?.toLowerCase().includes(search.toLowerCase()),
      )
    : products;

  const pinMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await fetch(`/api/admin/homepage-sections/${sectionKey}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ product_id: productId, sort_order: pinned.length }),
      });
      if (!res.ok) throw new Error("Failed to pin");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections", sectionKey] });
      toast.success("Product pinned");
    },
    onError: () => toast.error("Failed to pin product"),
  });

  const unpinMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await fetch(
        `/api/admin/homepage-sections/${sectionKey}/pin?productId=${encodeURIComponent(productId)}`,
        { method: "DELETE", credentials: "include" },
      );
      if (!res.ok) throw new Error("Failed to unpin");
    },
    onSuccess: () => {
      setUnpinProductId(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections", sectionKey] });
      toast.success("Product unpinned");
    },
    onError: () => toast.error("Failed to unpin"),
  });

  const reorderMutation = useMutation({
    mutationFn: async (orderedProductIds: string[]) => {
      const res = await fetch(`/api/admin/homepage-sections/${sectionKey}/pin/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderedProductIds }),
      });
      if (!res.ok) throw new Error("Failed to reorder");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "homepage-sections", sectionKey] });
      toast.success("Order updated");
    },
    onError: () => toast.error("Failed to reorder"),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const currentOrder = pinned.map((p) => p.productId);
    const oldIndex = currentOrder.indexOf(active.id as string);
    const newIndex = currentOrder.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    const next = arrayMove(currentOrder, oldIndex, newIndex);
    reorderMutation.mutate(next);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <Label className="mb-2 block">All products</Label>
        {section.mode === "auto" && (
          <p className="mb-2 text-amber-600 text-sm dark:text-amber-400">
            Pinning has no effect in Auto mode. Switch to Manual or Hybrid to pin products.
          </p>
        )}
        <Input
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-2"
        />
        <div className="max-h-80 space-y-1 overflow-y-auto rounded-md border p-2">
          {productsLoading ? (
            <p className="text-muted-foreground text-sm">Loading products…</p>
          ) : (
            filteredProducts.slice(0, 50).map((product) => {
              const isPinned = pinnedIds.has(product.id);
              return (
                <ProductRow
                  key={product.id}
                  product={product}
                  sectionKey={sectionKey}
                  isPinned={isPinned}
                  salesCount={salesCounts[product.id]}
                  onPin={() => pinMutation.mutate(product.id)}
                  onUnpin={() => setUnpinProductId(product.id)}
                  canPin={section.mode !== "auto"}
                />
              );
            })
          )}
        </div>
      </div>
      <div>
        <Label className="mb-2 block">Pinned products (drag to reorder)</Label>
        <div className="max-h-80 overflow-y-auto rounded-md border p-2">
          {pinned.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pinned products.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={pinned.map((p) => p.productId)} strategy={verticalListSortingStrategy}>
                {pinned.map((pp) => (
                  <PinnedSortableItem
                    key={pp.id}
                    pinned={pp}
                    onUnpin={() => setUnpinProductId(pp.productId)}
                    canReorder={section.mode !== "auto"}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
      <AlertDialog open={!!unpinProductId} onOpenChange={(o) => !o && setUnpinProductId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unpin product?</AlertDialogTitle>
            <AlertDialogDescription>
              This product will be removed from the pinned list for this section.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => unpinProductId && unpinMutation.mutate(unpinProductId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Unpin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ProductRow({
  product,
  isPinned,
  salesCount,
  onPin,
  onUnpin,
  canPin,
}: {
  product: Product;
  sectionKey: string;
  isPinned: boolean;
  salesCount?: number;
  onPin: () => void;
  onUnpin: () => void;
  canPin: boolean;
}) {
  const daysAgo = product.createdAt
    ? Math.floor((Date.now() - new Date(product.createdAt).getTime()) / (24 * 60 * 60 * 1000))
    : null;
  return (
    <div className="flex items-center gap-2 rounded border p-2 text-sm">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
        {product.images?.[0] && (
          <Image src={product.images[0]} alt="" fill className="object-cover" unoptimized />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{product.name}</p>
        <p className="text-muted-foreground text-xs">
          {product.categoryName}
          {salesCount != null && ` · ${salesCount} sold`}
          {daysAgo != null && ` · ${daysAgo} days ago`}
        </p>
      </div>
      <span className="text-muted-foreground shrink-0">{product.price}</span>
      {canPin && (
        <Button
          size="sm"
          variant={isPinned ? "secondary" : "outline"}
          onClick={isPinned ? onUnpin : onPin}
        >
          {isPinned ? "Unpin" : "Pin"}
        </Button>
      )}
    </div>
  );
}

function PinnedSortableItem({
  pinned,
  onUnpin,
  canReorder,
}: {
  pinned: SectionPinnedProduct;
  onUnpin: () => void;
  canReorder: boolean;
}) {
  const product = pinned.product;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: pinned.productId,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };
  if (!product) return null;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 rounded border bg-background p-2 text-sm",
        isDragging && "opacity-80 shadow",
      )}
    >
      {canReorder && (
        <button type="button" className="cursor-grab touch-none" {...attributes} {...listeners}>
          ⋮⋮
        </button>
      )}
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded bg-muted">
        {product.images?.[0] && (
          <Image src={product.images[0]} alt="" fill className="object-cover" unoptimized />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{product.name}</p>
        <p className="text-muted-foreground text-xs">{product.categoryName}</p>
      </div>
      <Button size="sm" variant="ghost" onClick={onUnpin}>
        Unpin
      </Button>
    </div>
  );
}

// —— Preview tab ——
function PreviewTab({ sectionKey }: { sectionKey: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "homepage-sections", sectionKey, "resolved"],
    queryFn: () => fetchSection(sectionKey),
  });
  const products = data?.products ?? [];
  const pinnedCount = products.filter((p) => p.source === "pinned").length;
  const autoCount = products.filter((p) => p.source === "auto").length;

  if (isLoading) return <p className="text-muted-foreground">Loading preview…</p>;
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        {pinnedCount} pinned + {autoCount} auto-filled = {products.length} total
      </p>
      <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
        {products.map((item) => (
          <div
            key={item.product.id}
            className="rounded-lg border p-3 text-sm"
          >
            <div className="mb-2 flex items-center gap-1">
              <span>{item.source === "pinned" ? "📌" : "🤖"}</span>
              <span className="text-muted-foreground text-xs capitalize">{item.source}</span>
            </div>
            <div className="relative h-24 w-full overflow-hidden rounded bg-muted">
              {item.product.images?.[0] && (
                <Image
                  src={item.product.images[0]}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              )}
            </div>
            <p className="mt-2 font-medium">{item.product.name}</p>
            <p className="text-muted-foreground text-xs">{item.product.categoryName} · {item.product.price}</p>
          </div>
        ))}
      </div>
      {products.length === 0 && (
        <p className="text-muted-foreground">No products in this section with current settings.</p>
      )}
    </div>
  );
}
