import { NextResponse } from "next/server";
import { listSpecialties } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ specialties: listSpecialties() });
}
