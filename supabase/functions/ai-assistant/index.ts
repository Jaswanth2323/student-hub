// Supabase Edge Function: ai-assistant
// Deploy with: supabase functions deploy ai-assistant
// Set secret:  supabase secrets set GEMINI_API_KEY=your_key_here (or OPENAI_API_KEY)
// Never place provider API keys in frontend browser code.

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authentication required.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { prompt, mode = 'explain', context = '' } = await req.json();
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
      return new Response(JSON.stringify({ error: 'Prompt is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const openaiKey = Deno.env.get('OPENAI_API_KEY');

    const systemPrompts: Record<string, string> = {
      explain: 'You are a clear, supportive tutor for Indian students. Explain concepts step-by-step with practical examples.',
      summarize: 'Summarize the provided study notes into concise bullet points, key definitions, and takeaways for quick revision.',
      quiz: 'Generate 5 multiple-choice practice questions (with options A-D, correct answer, and brief explanation) on the requested topic.',
      study_plan: 'Create a realistic, structured daily/weekly study plan tailored to the student request, including breaks and revision slots.',
      interview: 'Act as a technical & HR interview coach. Provide strong structured answer tips and likely follow-up questions.',
    };

    const instruction = systemPrompts[mode] ?? systemPrompts.explain;
    const fullPrompt = context ? `${instruction}\n\nContext:\n${context}\n\nStudent Request:\n${prompt}` : `${instruction}\n\nStudent Request:\n${prompt}`;

    if (geminiKey) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: fullPrompt }] }],
          }),
        }
      );
      if (!resp.ok) {
        const errText = await resp.text();
        return new Response(JSON.stringify({ error: 'AI provider error', detail: errText }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No response returned.';
      return new Response(JSON.stringify({ answer: text, provider: 'gemini' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (openaiKey) {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: instruction },
            { role: 'user', content: context ? `${context}\n\n${prompt}` : prompt },
          ],
        }),
      });
      if (!resp.ok) {
        const errText = await resp.text();
        return new Response(JSON.stringify({ error: 'AI provider error', detail: errText }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content ?? 'No response returned.';
      return new Response(JSON.stringify({ answer: text, provider: 'openai' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        error: 'AI provider key is not configured on this Edge Function. Set GEMINI_API_KEY or OPENAI_API_KEY via supabase secrets set.',
      }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
