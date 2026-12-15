import { Pool } from "pg";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });

  try {
    await pool.query("SELECT 1");
    return NextResponse.json({ ok: true, pinged_at: new Date().toISOString() });
  } catch (error) {
    console.error("Keep-alive DB ping failed", error);
    return new NextResponse("DB ping failed", { status: 500 });
  } finally {
    await pool.end();
  }
}
