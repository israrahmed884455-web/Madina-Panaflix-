import { prisma } from "@/lib/prisma";

export default async function ExpensesPage() {
  const expenses = await prisma.expense.findMany({ orderBy: { createdAt: "desc" } });

  const today = new Date().toDateString();
  const daily = expenses
    .filter((expense) => new Date(expense.createdAt).toDateString() === today)
    .reduce((sum, expense) => sum + expense.amount, 0);

  const now = new Date();
  const monthly = expenses
    .filter((expense) => expense.createdAt.getMonth() === now.getMonth() && expense.createdAt.getFullYear() === now.getFullYear())
    .reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <section>
      <h2>Expenses</h2>
      <div className="grid" style={{ marginBottom: 16 }}>
        <article className="card">
          <p>
            <strong>Daily Total Expense</strong>
          </p>
          <p>Rs {daily.toFixed(2)}</p>
        </article>
        <article className="card">
          <p>
            <strong>Monthly Total Expense</strong>
          </p>
          <p>Rs {monthly.toFixed(2)}</p>
        </article>
      </div>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{expense.title}</td>
              <td>{expense.category}</td>
              <td>Rs {expense.amount.toFixed(2)}</td>
              <td>{new Date(expense.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
