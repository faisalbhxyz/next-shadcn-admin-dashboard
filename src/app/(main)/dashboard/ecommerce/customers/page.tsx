import { getCustomers } from "@/server/ecommerce/queries";

import { CustomersTable } from "./_components/customers-table";

export default async function CustomersPage() {
  const customers = await getCustomers();
  return (
    <div className="@container/main flex flex-col gap-4">
      <CustomersTable customers={customers} />
    </div>
  );
}
