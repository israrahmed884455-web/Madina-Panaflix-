import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function inRange(period: "day" | "month") {
  const now = new Date();
  const start = new Date(now);
  if (period === "day") {
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }
  return { gte: start, lte: now };
}

export async function GET() {
  const [todaySales, monthSales, creditSales, payments, expenses, servants] = await Promise.all([
    prisma.sale.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("day") } }),
    prisma.sale.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("month") } }),
    prisma.sale.aggregate({ _sum: { amount: true }, where: { type: "credit" } }),
    prisma.payment.aggregate({ _sum: { amount: true } }),
    prisma.expense.aggregate({ _sum: { amount: true } }),
    prisma.servant.findMany({ include: { advances: true } })
  ]);

  const servantPayableTotal = servants.reduce((sum, servant) => {
    const given = servant.advances.filter((a) => a.type === "given").reduce((x, a) => x + a.amount, 0);
    const returned = servant.advances.filter((a) => a.type === "returned").reduce((x, a) => x + a.amount, 0);
    return sum + (servant.salary - (given - returned));
  }, 0);

  const servantAdvanceGiven = servants.reduce(
    (sum, servant) => sum + servant.advances.filter((a) => a.type === "given").reduce((x, a) => x + a.amount, 0),
    0
  );

  const cashSales = await prisma.sale.aggregate({ _sum: { amount: true }, where: { type: "cash" } });

  const totalCreditOutstanding = (creditSales._sum.amount ?? 0) - (payments._sum.amount ?? 0);
  const netCash =
    (cashSales._sum.amount ?? 0) +
    (payments._sum.amount ?? 0) -
    (expenses._sum.amount ?? 0) -
    servantAdvanceGiven;

  return NextResponse.json({
    todaySale: todaySales._sum.amount ?? 0,
    monthlySale: monthSales._sum.amount ?? 0,
    totalCreditOutstanding,
    totalExpense: expenses._sum.amount ?? 0,
    servantPayableTotal,
    netCash
  });
}
