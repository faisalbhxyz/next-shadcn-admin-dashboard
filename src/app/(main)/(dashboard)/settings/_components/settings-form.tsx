"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { SiteSettings } from "@/data/ecommerce/types";
import type { ShippingZone } from "@/data/ecommerce/types";
import { formatCurrency } from "@/lib/utils";

const CURRENCY_OPTIONS = [
  { code: "BDT", name: "Bangladeshi Taka (BDT)" },
  { code: "USD", name: "US Dollar (USD)" },
  { code: "EUR", name: "Euro (EUR)" },
  { code: "GBP", name: "British Pound (GBP)" },
  { code: "INR", name: "Indian Rupee (INR)" },
  { code: "AED", name: "UAE Dirham (AED)" },
  { code: "SAR", name: "Saudi Riyal (SAR)" },
  { code: "PKR", name: "Pakistani Rupee (PKR)" },
];

export function SettingsForm({
  settings: initialSettings,
  shippingZones,
}: {
  settings: SiteSettings;
  shippingZones: ShippingZone[];
}) {
  const [siteName, setSiteName] = React.useState(initialSettings.siteName);
  const [currency, setCurrency] = React.useState(initialSettings.currency);
  const [lowStockAlertThreshold, setLowStockAlertThreshold] = React.useState(
    initialSettings.lowStockAlertThreshold,
  );
  const [paymentGateways, setPaymentGateways] = React.useState(initialSettings.paymentGateways);
  const [saving, setSaving] = React.useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/ecommerce/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName,
          currency,
          lowStockAlertThreshold,
          paymentGateways,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Site settings</CardTitle>
          <CardDescription>Store name and currency</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Site name</Label>
            <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCY_OPTIONS.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">
              Dashboard and storefront will show all amounts in this currency.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Low stock alert threshold</Label>
            <Input
              type="number"
              value={lowStockAlertThreshold}
              onChange={(e) => setLowStockAlertThreshold(Number(e.target.value) || 0)}
            />
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment gateways</CardTitle>
          <CardDescription>Enable or disable payment methods</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {paymentGateways.map((gw, i) => (
            <div key={gw.id} className="flex items-center justify-between">
              <Label>{gw.name}</Label>
              <Switch
                checked={gw.enabled}
                onCheckedChange={(checked) => {
                  setPaymentGateways((prev) => {
                    const next = [...prev];
                    next[i] = { ...next[i], enabled: checked };
                    return next;
                  });
                }}
              />
            </div>
          ))}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Shipping rates</CardTitle>
          <CardDescription>Delivery charges by zone</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {shippingZones.map((zone) => (
              <li key={zone.id} className="flex justify-between border-b pb-4 last:border-0">
                <div>
                  <p className="font-medium">{zone.name}</p>
                  <p className="text-muted-foreground text-sm">{zone.regions.join(", ")}</p>
                </div>
                <div className="text-right text-sm">
                  <p>{formatCurrency(zone.price, { currency, noDecimals: true })}</p>
                  {zone.freeAbove != null && (
                    <p className="text-muted-foreground">Free above {formatCurrency(zone.freeAbove, { currency, noDecimals: true })}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
