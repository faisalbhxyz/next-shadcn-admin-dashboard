import { getSettings, getShippingZones } from "@/server/ecommerce/queries";

import { SettingsForm } from "./_components/settings-form";

export default async function SettingsPage() {
  const [settings, shippingZones] = await Promise.all([getSettings(), getShippingZones()]);
  return (
    <div className="@container/main flex flex-col gap-6">
      <h1 className="font-semibold text-2xl">Settings</h1>
      <SettingsForm settings={settings} shippingZones={shippingZones} />
    </div>
  );
}
