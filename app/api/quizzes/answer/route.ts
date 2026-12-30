import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { studentId, quizId, selectedOption } = await req.json();

    if (!studentId || !quizId || !selectedOption) {
      return NextResponse.json(
        { error: 'studentId, quizId and selectedOption required' },
        { status: 400 }
      );
    }

    // Correct option nikaalein
    const [quizRows]: any = await pool.query(
      'SELECT correct_option FROM quizzes WHERE id = ?',
      [quizId]
    );
    if (quizRows.length === 0) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const isCorrect = quizRows[0].correct_option === selectedOption;

    // Attempt save karein (agar pehle se hai to update)
    await pool.query(
      `INSERT INTO quiz_attempts (user_id, quiz_id, selected_option, is_correct)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE selected_option=VALUES(selected_option), is_correct=VALUES(is_correct)`,
      [studentId, quizId, selectedOption, isCorrect]
    );

    return NextResponse.json({
      isCorrect,
      correctOption: quizRows[0].correct_option,
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}