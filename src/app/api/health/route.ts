import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "healthy",
      service: "ke-mana-uangku",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}