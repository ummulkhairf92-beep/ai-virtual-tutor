import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, gender } = await req.json();

    if (!name || !email || !password || !gender) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const [existing]: any = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists. Please sign in.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const tutorId = gender === 'male' ? 1 : 2;

    await pool.query(
      `INSERT INTO users (name, email, gender, tutor_id, password_hash) VALUES (?, ?, ?, ?, ?)`,
      [name, email, gender, tutorId, passwordHash]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}