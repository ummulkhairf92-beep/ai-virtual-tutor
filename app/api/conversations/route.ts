import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const studentId = req.nextUrl.searchParams.get('student_id');
    const subjectId = req.nextUrl.searchParams.get('subject_id');

    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }

    let query = `
      SELECT c.id, c.title, c.updated_at, c.topic_id, t.name AS topic_name, s.name AS subject_name
      FROM conversations c
      JOIN topics t ON t.id = c.topic_id
      JOIN subjects s ON s.id = t.subject_id
      WHERE c.user_id = ?
    `;
    const params: any[] = [studentId];

    if (subjectId) {
      query += ` AND s.id = ?`;
      params.push(subjectId);
    }

    query += ` ORDER BY c.updated_at DESC LIMIT 30`;

    const [rows] = await pool.query(query, params);
    return NextResponse.json({ conversations: rows });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}