import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const studentId = req.nextUrl.searchParams.get('student_id');

    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }

    // Har subject ke quizzes ka total + student ke correct attempts
    const [rows]: any = await pool.query(
      `SELECT s.id AS subject_id, s.name AS subject_name,
              COUNT(q.id) AS total_quizzes,
              COUNT(qa.id) AS attempted,
              SUM(CASE WHEN qa.is_correct = 1 THEN 1 ELSE 0 END) AS correct
       FROM subjects s
       LEFT JOIN quizzes q ON q.subject_id = s.id
       LEFT JOIN quiz_attempts qa ON qa.quiz_id = q.id AND qa.user_id = ?
       GROUP BY s.id, s.name
       ORDER BY s.id ASC`,
      [studentId]
    );

    const progress = rows.map((r: any) => ({
      subject_id: r.subject_id,
      subject_name: r.subject_name,
      total: Number(r.total_quizzes || 0),
      attempted: Number(r.attempted || 0),
      correct: Number(r.correct || 0),
      percentage:
        Number(r.total_quizzes) > 0
          ? Math.round((Number(r.correct || 0) / Number(r.total_quizzes)) * 100)
          : 0,
    }));

    return NextResponse.json({ progress });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}