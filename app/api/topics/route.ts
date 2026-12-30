import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    const subjectId = req.nextUrl.searchParams.get('subject_id');

    if (id) {
      const [rows]: any = await pool.query(
        `SELECT t.id, t.name AS topic_name, s.name AS subject_name
         FROM topics t
         JOIN subjects s ON s.id = t.subject_id
         WHERE t.id = ?`,
        [id]
      );
      if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ topic: rows[0] });
    }

    if (!subjectId) {
      return NextResponse.json({ error: 'subject_id or id is required' }, { status: 400 });
    }

    const [rows] = await pool.query(
      'SELECT id, subject_id, name, order_index FROM topics WHERE subject_id = ? ORDER BY order_index ASC',
      [subjectId]
    );

    return NextResponse.json({ topics: rows });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}