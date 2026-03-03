import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const customers = await prisma.customer.findMany({
    include: {
      sales: { where: { type: "credit" } },
      payments: true
    },
    orderBy: { createdAt: "desc" }
  });

  const ledger = customers.map((customer) => {
    const totalCreditSales = customer.sales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalPayments = customer.payments.reduce((sum, payment) => sum + payment.amount, 0);

    return {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      totalCreditSales,
      totalPayments,
      remaining: totalCreditSales - totalPayments
    };
  });

  return NextResponse.json({ customers: ledger });
}

export async function POST(req: Request) {
  const body = await req.json();

  if (body.type === "payment") {
    if (!body.customerId || !body.amount) {
      return NextResponse.json({ error: "customerId and amount are required for payment" }, { status: 400 });
    }

    const payment = await prisma.payment.create({
      data: {
        customerId: Number(body.customerId),
        amount: Number(body.amount)
      }
    });

    return NextResponse.json(payment, { status: 201 });
  }

  if (!body.name) {
    return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
  }

  const customer = await prisma.customer.create({
    data: {
      name: body.name,
      phone: body.phone ?? null
    }
  });

  return NextResponse.json(customer, { status: 201 });
}
