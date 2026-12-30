import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const [rows] = await pool.query(
      `SELECT id, role, content, message_type, created_at
       FROM messages
       WHERE conversation_id = ?
       ORDER BY id ASC`,
      [id]
    );

    return NextResponse.json({ messages: rows });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}