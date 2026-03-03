import { prisma } from "@/lib/prisma";

export default async function SalesPage() {
  const sales = await prisma.sale.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" } });

  const daily = sales
    .filter((sale) => {
      const now = new Date();
      const created = new Date(sale.createdAt);
      return now.toDateString() === created.toDateString();
    })
    .reduce((sum, sale) => sum + sale.amount, 0);

  const now = new Date();
  const monthly = sales
    .filter((sale) => sale.createdAt.getMonth() === now.getMonth() && sale.createdAt.getFullYear() === now.getFullYear())
    .reduce((sum, sale) => sum + sale.amount, 0);

  return (
    <section>
      <h2>Sales</h2>
      <div className="grid" style={{ marginBottom: 16 }}>
        <article className="card">
          <p>
            <strong>Daily Total</strong>
          </p>
          <p>Rs {daily.toFixed(2)}</p>
        </article>
        <article className="card">
          <p>
            <strong>Monthly Total</strong>
          </p>
          <p>Rs {monthly.toFixed(2)}</p>
        </article>
      </div>
      <table>
        <thead>
          <tr>
            <th>Bill #</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Customer</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              <td>{sale.billNumber}</td>
              <td>{sale.description}</td>
              <td>Rs {sale.amount.toFixed(2)}</td>
              <td>{sale.type}</td>
              <td>{sale.customer?.name ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
