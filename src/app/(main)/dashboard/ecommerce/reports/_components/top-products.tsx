"use client";

export function TopProducts({
  items,
}: {
  items: { product: { id: string; name: string }; quantity: number }[];
}) {
  return (
    <div className="rounded-lg border">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold">Top products (by units sold)</h2>
      </div>
      <ul className="divide-y">
        {items.map(({ product, quantity }, i) => (
          <li key={product.id} className="flex items-center justify-between px-4 py-3">
            <span className="text-muted-foreground font-mono text-sm w-6">{i + 1}.</span>
            <span className="flex-1 font-medium">{product.name}</span>
            <span className="text-muted-foreground">{quantity} sold</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
