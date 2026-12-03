
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { isApiEnabled } from "@/lib/settings";

// GET /api/equipment/search?name=projector
// Search active equipment by name.
export async function GET(request: NextRequest) {
  // Check whether the Coordinator has enabled the API.
  if (!isApiEnabled()) {
    return NextResponse.json(
      { error: "The equipment API is currently disabled." },
      { status: 503 }
    );
  }

  // Read the search term from the URL.
  const name = request.nextUrl.searchParams.get("name")?.trim();

  if (!name) {
    return NextResponse.json(
      { error: "Please provide a name to search for." },
      { status: 400 }
    );
  }

  // Search active equipment using a parameterized query.
  const equipment = db
    .prepare(
      `SELECT id, name, category, total_quantity
       FROM equipment
       WHERE is_active = 1
       AND name LIKE ?
       ORDER BY name ASC`
    )
    .all(`%${name}%`);

  return NextResponse.json({
    success: true,
    count: equipment.length,
    searchTerm: name,
    equipment,
  });
}
