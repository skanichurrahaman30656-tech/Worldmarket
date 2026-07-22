import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API not configured' }, { status: 500 });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract the main product categories and keywords from this search query to help search our database: "${query}". Return only a JSON array of string keywords.`,
    });

    let keywords = [];
    try {
      const text = response.text || "[]";
      keywords = JSON.parse(text.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e) {
      keywords = [query];
    }

    return NextResponse.json({ keywords });
  } catch (error: any) {
    console.error('Search AI error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
