import { prisma } from "@/lib/prisma";

function money(value: number) {
  return `Rs ${value.toFixed(2)}`;
}

export default async function DashboardPage() {
  const [sales, payments, expenses, servants] = await Promise.all([
    prisma.sale.findMany({ include: { customer: true } }),
    prisma.payment.findMany(),
    prisma.expense.findMany(),
    prisma.servant.findMany({ include: { advances: true } })
  ]);

  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const todaySale = sales.filter((s) => s.createdAt >= dayStart).reduce((sum, s) => sum + s.amount, 0);
  const monthlySale = sales.filter((s) => s.createdAt >= monthStart).reduce((sum, s) => sum + s.amount, 0);
  const totalCreditOutstanding =
    sales.filter((s) => s.type === "credit").reduce((sum, s) => sum + s.amount, 0) -
    payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  const servantPayableTotal = servants.reduce((sum, servant) => {
    const given = servant.advances.filter((a) => a.type === "given").reduce((x, a) => x + a.amount, 0);
    const returned = servant.advances.filter((a) => a.type === "returned").reduce((x, a) => x + a.amount, 0);
    return sum + (servant.salary - (given - returned));
  }, 0);

  const cashSales = sales.filter((s) => s.type === "cash").reduce((sum, s) => sum + s.amount, 0);
  const creditPaymentsReceived = payments.reduce((sum, p) => sum + p.amount, 0);
  const servantAdvanceGiven = servants.reduce(
    (sum, servant) => sum + servant.advances.filter((a) => a.type === "given").reduce((x, a) => x + a.amount, 0),
    0
  );
  const netCash = cashSales + creditPaymentsReceived - totalExpense - servantAdvanceGiven;

  const cards = [
    ["Today Sale", money(todaySale)],
    ["Monthly Sale", money(monthlySale)],
    ["Total Credit Outstanding", money(totalCreditOutstanding)],
    ["Total Expense", money(totalExpense)],
    ["Servant Payable Total", money(servantPayableTotal)],
    ["Net Cash", money(netCash)]
  ];

  return (
    <section>
      <h2>Dashboard</h2>
      <p>
        <small>Business snapshot for Madina Printing Software</small>
      </p>
      <div className="grid">
        {cards.map(([label, value]) => (
          <article key={label} className="card">
            <p>
              <strong>{label}</strong>
            </p>
            <p>{value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
