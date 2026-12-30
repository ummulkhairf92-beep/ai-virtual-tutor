import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Modality } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { apiVersion: 'v1beta' },
});

export async function POST(req: NextRequest) {
  try {
    const { gender } = await req.json();
    const voiceName = gender === 'male' ? 'Puck' : 'Leda';

    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(Date.now() + 60 * 1000).toISOString(),
        liveConnectConstraints: {
          model: process.env.GEMINI_LIVE_MODEL || 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ token: token.name });
  } catch (error) {
    console.error('Token creation error:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}