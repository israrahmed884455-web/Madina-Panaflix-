import { prisma } from "@/lib/prisma";

export default async function ServantsPage() {
  const servants = await prisma.servant.findMany({ include: { advances: true }, orderBy: { createdAt: "desc" } });

  return (
    <section>
      <h2>Servants</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Salary</th>
            <th>Advance Given</th>
            <th>Advance Returned</th>
            <th>Payable</th>
          </tr>
        </thead>
        <tbody>
          {servants.map((servant) => {
            const advanceGiven = servant.advances.filter((a) => a.type === "given").reduce((sum, a) => sum + a.amount, 0);
            const advanceReturned = servant.advances
              .filter((a) => a.type === "returned")
              .reduce((sum, a) => sum + a.amount, 0);
            const payable = servant.salary - (advanceGiven - advanceReturned);

            return (
              <tr key={servant.id}>
                <td>{servant.name}</td>
                <td>Rs {servant.salary.toFixed(2)}</td>
                <td>Rs {advanceGiven.toFixed(2)}</td>
                <td>Rs {advanceReturned.toFixed(2)}</td>
                <td>Rs {payable.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
