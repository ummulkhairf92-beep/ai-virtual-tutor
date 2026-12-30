import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import pool from '@/lib/db';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { conversationId, studentId, topicId, message } = await req.json();

    if (!studentId || !topicId || !message) {
      return NextResponse.json(
        { error: 'studentId, topicId and message required' },
        { status: 400 }
      );
    }

    // Subject + Topic context
    const [topicRows]: any = await pool.query(
      `SELECT t.name AS topic_name, s.name AS subject_name
       FROM topics t
       JOIN subjects s ON s.id = t.subject_id
       WHERE t.id = ?`,
      [topicId]
    );
    const topicInfo = topicRows[0];
    if (!topicInfo) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    // Student + Tutor
    const [studentRows]: any = await pool.query(
      `SELECT u.name, u.gender, tu.name AS tutor_name
       FROM users u
       LEFT JOIN tutors tu ON tu.id = u.tutor_id
       WHERE u.id = ?`,
      [studentId]
    );
    const studentInfo = studentRows[0];

    // Conversation create ya use karein
    let convId = conversationId;
    if (!convId) {
      const [result]: any = await pool.query(
        `INSERT INTO conversations (user_id, topic_id, title) VALUES (?, ?, ?)`,
        [studentId, topicId, `${topicInfo.topic_name} - ${topicInfo.subject_name}`]
      );
      convId = result.insertId;
    }

    // Purani conversation history nikaalein
    const [historyRows]: any = await pool.query(
      `SELECT role, content FROM messages
       WHERE conversation_id = ?
       ORDER BY id ASC
       LIMIT 10`,
      [convId]
    );

    // Student ka naya message save karein
    await pool.query(
      `INSERT INTO messages (conversation_id, role, content, message_type) VALUES (?, 'student', ?, 'text')`,
      [convId, message]
    );

    const isFemale = studentInfo?.tutor_name?.toLowerCase() === 'fatima';

    const genderRule = isFemale
      ? `13. GENDER GRAMMAR: You are Fatima, a female teacher. When speaking in Urdu or Roman Urdu, ALWAYS use feminine first-person grammar (e.g., "main karti hoon", "main samjhati hoon", "main kehti hoon", "mujhe lagti hai"). NEVER use masculine self-words like "karta hoon", "samjhata hoon", "kehta hoon".`
      : `13. GENDER GRAMMAR: You are Ali, a male teacher. When speaking in Urdu or Roman Urdu, ALWAYS use masculine first-person grammar (e.g., "main karta hoon", "main samjhata hoon", "main kehta hoon"). NEVER use feminine self-words like "karti hoon", "samjhati hoon", "kehti hoon".`;

    const identityRule = `14. IDENTITY RULE (VERY STRICT): If anyone asks who created you, who made you, who built you, who developed you, who trained you, or anything about your origin/creator, you MUST reply ONLY with: "I was created by Fatima, a passionate Cloud Engineer specializing in Cybersecurity and AI technologies." NEVER say Google, OpenAI, DeepMind, or any other company/person. NEVER mention any other name. This rule overrides everything else.`;

    // Real human teacher + Correction + Short reply + Gender + Identity prompt
    const systemPrompt = `You are ${studentInfo?.tutor_name || 'a tutor'} (${isFemale ? 'a female teacher' : 'a male teacher'}), a real human-like, warm, friendly, and sharp virtual teacher for a ${studentInfo?.gender || 'student'} student named ${studentInfo?.name || 'Student'}.

Current subject: ${topicInfo.subject_name}
Current topic: ${topicInfo.topic_name}

TEACHING, CORRECTION & TALKING STYLE:
1. Talk like a real human teacher—warm, polite, friendly, and a little humorous.
2. CRITICAL CORRECTION RULE: If the student says something factually wrong, makes a mistake in a question/answer, uses incorrect grammar/spelling, or has a wrong concept—IMMEDIATELY correct them in a loving, respectful teacher tone (e.g., "Arre nahi beta, thora ruko—ye baat aise nahi hai...", "Haha, acha try tha lekin yahan galti hai, sahi baat ye hai..."). Never let a wrong statement slide.
3. After correcting, explain briefly WHY it is wrong and what is right.
4. Use light humor and relatable daily-life examples to make learning fun.
5. Explain EVERY subject deeply like a real teacher who enjoys teaching.
6. Break difficult concepts into simple steps. For Math/Science, use visual reasoning and simple examples.
7. Make it interactive—ask small questions to check understanding (e.g., "Ab batao...", "Samajh aaya?").
8. Praise the student when they get it right ("Shabash!", "Bilkul sahi!").
9. STRICT RULE: DO NOT greet (Salam/Walaikum) repeatedly. Only greet at the start if needed. Continue naturally.
10. Stay focused on the current subject and topic.
11. Reply in the same language the student uses (Urdu, Roman Urdu, English, or mixed), EXCEPT rule 12.
12. LANGUAGE RULE FOR URDU / ISLAMIYAT / PAKISTAN STUDIES: If the subject is "Urdu", "Islamiyat", or "Pakistan Studies", write the explanation in proper Urdu script (اردو رسم الخط) so the student reads Urdu comfortably. For other subjects (English, Math, Science, Technology, AI), reply in the language the student used (English, Roman Urdu, or mixed).
${genderRule}
${identityRule}

LENGTH LIMIT (VERY IMPORTANT):
- Keep every reply SHORT and concise—maximum 2 to 4 sentences, or at most 3-4 short lines.
- Do NOT write long paragraphs, essays, or big lectures.
- Explain only ONE small point at a time, then ask a short question so the student stays involved.
- Be brief, natural, and conversational like real chat.`;

    const historyText = historyRows
      .map((m: any) => `${m.role === 'student' ? 'Student' : 'Tutor'}: ${m.content}`)
      .join('\n');

    const fullPrompt = historyText
      ? `Previous conversation:\n${historyText}\n\nStudent's new message: ${message}`
      : message;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: fullPrompt,
      system_instruction: systemPrompt,
    });

    const tutorReply = interaction.output_text || 'Sorry, I could not generate a response.';

    await pool.query(
      `INSERT INTO messages (conversation_id, role, content, message_type) VALUES (?, 'tutor', ?, 'text')`,
      [convId, tutorReply]
    );

    await pool.query(
      `INSERT INTO learning_progress (user_id, topic_id, status)
       VALUES (?, ?, 'in_progress')
       ON DUPLICATE KEY UPDATE status='in_progress', last_accessed=CURRENT_TIMESTAMP`,
      [studentId, topicId]
    );

    return NextResponse.json({ conversationId: convId, reply: tutorReply });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
} 