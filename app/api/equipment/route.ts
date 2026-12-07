
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { isApiEnabled } from "@/lib/settings";
import { connection } from "next/server";

// GET /api/equipment
// Return the complete collection of active equipment.
export async function GET() {
  await connection();
  // Check whether the Coordinator has enabled the API.
  if (!isApiEnabled()) {
    return NextResponse.json(
      { error: "The equipment API is currently disabled." },
      { status: 503 }
    );
  }

  // Retrieve active equipment from SQLite.
  const equipment = db
    .prepare(
      `SELECT id, name, category, total_quantity
       FROM equipment
       WHERE is_active = 1
       ORDER BY name ASC`
    )
    .all();

  return NextResponse.json({
    success: true,
    count: equipment.length,
    equipment,
  });
}
