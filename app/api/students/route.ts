import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { name, email, gender } = await req.json();

    if (!name || !email || !gender) {
      return NextResponse.json(
        { error: 'Name, email and gender are required' },
        { status: 400 }
      );
    }

    // Check karein ke user pehle se hai ya nahi
    const [existingRows]: any = await pool.query(
      'SELECT id, gender FROM users WHERE email = ?',
      [email]
    );

    if (existingRows.length > 0) {
      const existing = existingRows[0];

      // Agar gender pehle se set hai (male/female), to change na karein
      if (existing.gender === 'male' || existing.gender === 'female') {
        // Sirf name update karein, gender lock rahe
        await pool.query('UPDATE users SET name = ? WHERE id = ?', [name, existing.id]);

        const [rows]: any = await pool.query(
          `SELECT u.id, u.name, u.email, u.gender, u.tutor_id, t.name AS tutor_name
           FROM users u
           LEFT JOIN tutors t ON t.id = u.tutor_id
           WHERE u.id = ?`,
          [existing.id]
        );
        return NextResponse.json({ student: rows[0], locked: true });
      }
    }

    // Naya user ya gender abhi set karna hai
    const tutorId = gender === 'male' ? 1 : 2;

    await pool.query(
      `INSERT INTO users (name, email, gender, tutor_id)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), gender=VALUES(gender), tutor_id=VALUES(tutor_id)`,
      [name, email, gender, tutorId]
    );

    const [rows]: any = await pool.query(
      `SELECT u.id, u.name, u.email, u.gender, u.tutor_id, t.name AS tutor_name
       FROM users u
       LEFT JOIN tutors t ON t.id = u.tutor_id
       WHERE u.email = ?`,
      [email]
    );

    return NextResponse.json({ student: rows[0] });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}