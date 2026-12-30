import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const subjectId = req.nextUrl.searchParams.get('subject_id');
    const studentId = req.nextUrl.searchParams.get('student_id');

    if (!subjectId) {
      return NextResponse.json({ error: 'subject_id is required' }, { status: 400 });
    }

    // Subject ke saare quizzes
    const [quizRows]: any = await pool.query(
      `SELECT id, subject_id, question, option_a, option_b, option_c, option_d, correct_option, difficulty
       FROM quizzes
       WHERE subject_id = ?
       ORDER BY id ASC`,
      [subjectId]
    );

    // Agar student_id diya hai to uski attempts bhi laayein
    let attempts: any[] = [];
    if (studentId) {
      const [attemptRows]: any = await pool.query(
        `SELECT qa.quiz_id, qa.selected_option, qa.is_correct
         FROM quiz_attempts qa
         JOIN quizzes q ON q.id = qa.quiz_id
         WHERE qa.user_id = ? AND q.subject_id = ?`,
        [studentId, subjectId]
      );
      attempts = attemptRows;
    }

    const total = quizRows.length;
    const attempted = attempts.length;
    const correct = attempts.filter((a) => a.is_correct).length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    return NextResponse.json({
      quizzes: quizRows,
      attempts,
      stats: { total, attempted, correct, percentage },
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}