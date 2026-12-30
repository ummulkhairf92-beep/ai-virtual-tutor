import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get('email');
    if (!email) return NextResponse.json({ exists: false });

    const [rows]: any = await pool.query(
      `SELECT u.id, u.name, u.email, u.gender, u.tutor_id, t.name AS tutor_name
       FROM users u
       LEFT JOIN tutors t ON t.id = u.tutor_id
       WHERE u.email = ?`,
      [email]
    );

    if (rows.length === 0) return NextResponse.json({ exists: false });

    return NextResponse.json({
      exists: true,
      gender: rows[0].gender,
      name: rows[0].name,
      student: rows[0],
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}