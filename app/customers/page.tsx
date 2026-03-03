import { prisma } from "@/lib/prisma";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    include: {
      sales: { where: { type: "credit" } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <section>
      <h2>Customer Ledger</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Total Credit</th>
            <th>Total Payment</th>
            <th>Remaining Balance</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => {
            const totalCredit = customer.sales.reduce((sum, sale) => sum + sale.amount, 0);
            const totalPayment = customer.payments.reduce((sum, payment) => sum + payment.amount, 0);
            const remaining = totalCredit - totalPayment;
            return (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.phone ?? "-"}</td>
                <td>Rs {totalCredit.toFixed(2)}</td>
                <td>Rs {totalPayment.toFixed(2)}</td>
                <td>Rs {remaining.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
