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
  const [expenses, dayTotal, monthTotal] = await Promise.all([
    prisma.expense.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("day") } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("month") } })
  ]);

  return NextResponse.json({
    expenses,
    totals: {
      daily: dayTotal._sum.amount ?? 0,
      monthly: monthTotal._sum.amount ?? 0
    }
  });
}

export async function POST(req: Request) {
  const body = await req.json();

  if (!body.title || !body.amount || !body.category) {
    return NextResponse.json({ error: "title, amount and category are required" }, { status: 400 });
  }

  const expense = await prisma.expense.create({
    data: {
      title: body.title,
      amount: Number(body.amount),
      category: body.category
    }
  });

  return NextResponse.json(expense, { status: 201 });
}
