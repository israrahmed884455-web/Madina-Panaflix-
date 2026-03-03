import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const servants = await prisma.servant.findMany({ include: { advances: true }, orderBy: { createdAt: "desc" } });

  const summary = servants.map((servant) => {
    const advanceGiven = servant.advances.filter((a) => a.type === "given").reduce((sum, a) => sum + a.amount, 0);
    const advanceReturned = servant.advances
      .filter((a) => a.type === "returned")
      .reduce((sum, a) => sum + a.amount, 0);

    return {
      id: servant.id,
      name: servant.name,
      salary: servant.salary,
      advanceGiven,
      advanceReturned,
      payable: servant.salary - (advanceGiven - advanceReturned),
      advanceHistory: servant.advances
    };
  });

  return NextResponse.json({ servants: summary });
}

export async function POST(req: Request) {
  const body = await req.json();

  if (body.type === "advance") {
    if (!body.servantId || !body.amount || !body.advanceType) {
      return NextResponse.json({ error: "servantId, amount and advanceType are required" }, { status: 400 });
    }

    const advance = await prisma.advance.create({
      data: {
        servantId: Number(body.servantId),
        amount: Number(body.amount),
        type: body.advanceType
      }
    });

    return NextResponse.json(advance, { status: 201 });
  }

  if (!body.name || !body.salary) {
    return NextResponse.json({ error: "name and salary are required" }, { status: 400 });
  }

  const servant = await prisma.servant.create({
    data: {
      name: body.name,
      salary: Number(body.salary)
    }
  });

  return NextResponse.json(servant, { status: 201 });
}
