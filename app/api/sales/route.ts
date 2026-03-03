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
  const [sales, dayTotal, monthTotal] = await Promise.all([
    prisma.sale.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" } }),
    prisma.sale.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("day") } }),
    prisma.sale.aggregate({ _sum: { amount: true }, where: { createdAt: inRange("month") } })
  ]);

  return NextResponse.json({
    sales,
    totals: {
      daily: dayTotal._sum.amount ?? 0,
      monthly: monthTotal._sum.amount ?? 0
    }
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  const lastBill = await prisma.sale.findFirst({ orderBy: { billNumber: "desc" } });

  if (!body.description || !body.amount || !body.type) {
    return NextResponse.json({ error: "description, amount, and type are required" }, { status: 400 });
  }

  if (body.type === "credit" && !body.customerId) {
    return NextResponse.json({ error: "customerId is required for credit sale" }, { status: 400 });
  }

  const sale = await prisma.sale.create({
    data: {
      billNumber: (lastBill?.billNumber ?? 0) + 1,
      description: body.description,
      amount: Number(body.amount),
      type: body.type,
      customerId: body.type === "credit" ? Number(body.customerId) : null
    }
  });

  return NextResponse.json(sale, { status: 201 });
}
