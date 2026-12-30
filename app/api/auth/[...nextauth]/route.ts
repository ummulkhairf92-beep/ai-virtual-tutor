import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';

const handler = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const [rows]: any = await pool.query(
          'SELECT id, name, email, gender, password_hash, tutor_id FROM users WHERE email = ?',
          [credentials.email]
        );

        if (rows.length === 0) return null;
        const user = rows[0];

        if (!user.password_hash) return null;

        const valid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!valid) return null;

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          gender: user.gender,
          tutor_id: user.tutor_id,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false;

      // Google login: agar user pehle se hai to wahi account use ho
      if (account?.provider === 'google') {
        const [rows]: any = await pool.query(
          'SELECT id FROM users WHERE email = ?',
          [user.email]
        );

        if (rows.length === 0) {
          await pool.query(
            `INSERT INTO users (name, email, gender, tutor_id) VALUES (?, ?, 'male', 1)`,
            [user.name || 'Student', user.email]
          );
        }
      }

      return true;
    },

    async session({ session }) {
      if (session.user?.email) {
        const [rows]: any = await pool.query(
          `SELECT u.id, u.name, u.email, u.gender, u.tutor_id, t.name AS tutor_name
           FROM users u
           LEFT JOIN tutors t ON t.id = u.tutor_id
           WHERE u.email = ?`,
          [session.user.email]
        );
        if (rows[0]) {
          (session.user as any).id = rows[0].id;
          (session.user as any).tutor_name = rows[0].tutor_name;
          (session.user as any).gender = rows[0].gender;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };