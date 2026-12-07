import { MatchBreakdown } from '@/lib/matching';

export interface EmailGenUserContext {
  full_name: string;
  headline: string;
  education: string;
  years_experience: number;
  skills: string[];
  previous_companies: string[];
  projects: string[];
  preferred_roles: string[];
  personal_intro: string;
}

export interface EmailGenFounderContext {
  founder_name: string;
  founder_designation: string;
  founder_bio: string;
  founder_education: string;
  founder_past_companies: string[];
  founder_focus_areas: string[];
  startup_name: string;
  startup_description: string;
  startup_industry: string;
  startup_headquarters: string;
  startup_tech_stack: string[];
  startup_target_roles: string[];
}

export interface GeneratedEmailResult {
  subject: string;
  body: string;
  personalization_explanation: string;
  evidence: string[];
  generation_mode: 'groq' | 'ollama' | 'deterministic';
  model_name: string;
}

function buildGroundedPrompt(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  match: MatchBreakdown
): string {
  return `You are a sharp, high-conversion career outreach assistant. Write a catchy, natural cold email from a candidate to an Indian startup founder.

STRICT RULES:
1. Length: 90 to 135 words for the email body.
2. Structure & Formatting (use blank lines between paragraphs so it is easy to scan):
   - Greeting: "Hi ${founder.founder_name.split(' ')[0]},"
   - Catchy Opening Hook (1-2 sentences): Lead with a sharp, specific connection between what ${founder.startup_name} is building and what the candidate has actually built/worked on. Avoid robotic openers like "I am X from Y college" as the very first words.
   - Technical Proof & Skills Showcase (2 sentences): Explicitly highlight the candidate's concrete technical skills (${user.skills.slice(0, 8).join(', ')}) and real project/internship experience, tying them to ${founder.startup_name}'s stack (${founder.startup_tech_stack.slice(0, 5).join(', ')}).
   - Clear CTA (1 sentence): Polite, low-friction ask for a brief 15-minute chat or to share a quick walkthrough of their work.
   - Sign-off: Always end with a warm professional sign-off:
     Best regards,
     ${user.full_name}
3. Tone: Confident, human, concise, memorable — zero fluff, no "I hope this email finds you well" or "blown away".
4. Truthfulness: Use ONLY facts provided below. NEVER invent mutual connections, NEVER claim the candidate used the startup's product unless stated, NEVER exaggerate experience.
5. Output valid JSON ONLY with keys: "subject" (catchy, specific, <65 chars), "body" (with \\n\\n paragraph breaks and the "Best regards,\\n${user.full_name}" sign-off), "personalization_explanation", "evidence" (array of 2-3 short strings citing the exact facts used).

CANDIDATE FACTS:
- Name: ${user.full_name}
- Headline: ${user.headline || 'Software Builder'}
- Education: ${user.education || 'Not specified'}
- Experience: ${user.years_experience} years; Past companies: ${user.previous_companies.join(', ') || 'Early career / Projects'}
- Skills: ${user.skills.slice(0, 10).join(', ') || 'Full-stack development'}
- Projects: ${user.projects.slice(0, 3).join('; ') || 'Not specified'}
- Target role: ${user.preferred_roles[0] || 'Engineering / Product'}

FOUNDER & STARTUP FACTS:
- Founder: ${founder.founder_name} (${founder.founder_designation} at ${founder.startup_name})
- Founder bio: ${founder.founder_bio}
- Focus areas: ${founder.founder_focus_areas.join(', ')}
- Startup: ${founder.startup_name} (${founder.startup_industry}, ${founder.startup_headquarters})
- Description: ${founder.startup_description}
- Tech stack: ${founder.startup_tech_stack.join(', ')}
- Matched skills: ${match.matched_skills.join(', ') || 'General engineering alignment'}`;
}

async function tryGroqGeneration(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  match: MatchBreakdown
): Promise<GeneratedEmailResult | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const configuredModel = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-20b';
  const candidateModels = Array.from(
    new Set([configuredModel, 'openai/gpt-oss-20b', 'openai/gpt-oss-120b'])
  );
  const prompt = buildGroundedPrompt(user, founder, match);

  for (const model of candidateModels) {
    for (const useJsonFormat of [true, false]) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 18000);
        const bodyPayload: Record<string, unknown> = {
          model,
          messages: [
            {
              role: 'system',
              content:
                'You output strictly valid JSON ONLY with keys: subject, body, personalization_explanation, evidence. No markdown fences.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.35,
        };
        if (useJsonFormat) {
          bodyPayload.response_format = { type: 'json_object' };
        }

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(bodyPayload),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.status === 404) {
          break; // Model not available, move to next candidate model
        }
        if (res.status === 400 && useJsonFormat) {
          continue; // Retry same model without strict json_object mode
        }
        if (!res.ok) {
          console.warn(`Groq API error (${model}): HTTP ${res.status}`);
          break;
        }

        const data = await res.json();
        const rawContent = String(data?.choices?.[0]?.message?.content || '');
        const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
        if (!jsonMatch) continue;

        const parsed = JSON.parse(jsonMatch[0]);
        if (!parsed.subject || !parsed.body) continue;

        return {
          subject: String(parsed.subject).trim(),
          body: String(parsed.body).trim(),
          personalization_explanation:
            String(parsed.personalization_explanation || '').trim() ||
            `Generated via Groq (${model}) grounded in verified candidate and founder facts.`,
          evidence: Array.isArray(parsed.evidence)
            ? parsed.evidence.map(String).slice(0, 4)
            : match.reasons,
          generation_mode: 'groq',
          model_name: model,
        };
      } catch (err) {
        console.warn(`Groq attempt failed (${model}):`, err instanceof Error ? err.message : err);
      }
    }
  }
  return null;
}

async function tryOllamaGeneration(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  match: MatchBreakdown
): Promise<GeneratedEmailResult | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  const model = process.env.OLLAMA_MODEL || 'llama3.2';
  const prompt = buildGroundedPrompt(user, founder, match);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        format: 'json',
        stream: false,
        options: { temperature: 0.4 },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.response) return null;

    const parsed = JSON.parse(data.response);
    if (!parsed.subject || !parsed.body) return null;

    return {
      subject: String(parsed.subject).trim(),
      body: String(parsed.body).trim(),
      personalization_explanation:
        String(parsed.personalization_explanation || '').trim() ||
        'Generated with local Ollama LLM grounded in verified candidate and founder facts.',
      evidence: Array.isArray(parsed.evidence)
        ? parsed.evidence.map(String).slice(0, 4)
        : match.reasons,
      generation_mode: 'ollama',
      model_name: model,
    };
  } catch {
    return null;
  }
}

function buildDeterministicEmail(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  match: MatchBreakdown
): GeneratedEmailResult {
  const firstName = founder.founder_name.split(' ')[0] || founder.founder_name;
  const targetRole =
    match.matched_roles[0] ||
    user.preferred_roles[0] ||
    founder.startup_target_roles[0] ||
    'Full-Stack / Founding Engineer';

  const topSkills =
    match.matched_skills.length > 0
      ? match.matched_skills.slice(0, 3).join(', ')
      : user.skills.slice(0, 3).join(', ') || 'TypeScript, React, and backend systems';

  const focusArea = founder.founder_focus_areas[0] || founder.startup_industry;

  const backgroundSnippet =
    user.previous_companies.length > 0
      ? `Previously, I worked at ${user.previous_companies[0]} and built hands-on systems with ${topSkills}.`
      : user.projects.length > 0
        ? `Recently, I built ${user.projects[0].slice(0, 90)} using ${topSkills}.`
        : user.education
          ? `With a background in ${user.education} and hands-on work in ${topSkills}, I enjoy shipping product end-to-end.`
          : `I have been building production software with ${topSkills} and shipping end-to-end product features.`;

  const subject = `${targetRole} — interested in ${founder.startup_name}'s work in ${focusArea}`;

  const body = [
    `Hi ${firstName},`,
    '',
    `I have been following ${founder.startup_name}'s work in ${founder.startup_industry} (${founder.startup_description.split('.')[0].toLowerCase()}) and your focus on ${focusArea.toLowerCase()}.`,
    '',
    `${backgroundSnippet} Given ${founder.startup_name}'s stack around ${founder.startup_tech_stack.slice(0, 3).join(', ')}, I would love to contribute in a ${targetRole} capacity.`,
    '',
    `If you are open to it, could we connect for a brief 15-minute chat this week? Happy to share my work and learn what your team is prioritizing.`,
    '',
    `Best regards,`,
    `${user.full_name || 'Candidate'}`,
  ].join('\n');

  const evidence: string[] = [];
  if (match.matched_skills.length > 0) {
    evidence.push(`Shared technical stack: ${match.matched_skills.slice(0, 3).join(', ')}`);
  } else if (user.skills.length > 0) {
    evidence.push(`Candidate skills: ${user.skills.slice(0, 3).join(', ')}`);
  }
  evidence.push(`Founder focus: ${founder.founder_focus_areas.slice(0, 2).join(', ')}`);
  if (user.previous_companies.length > 0) {
    evidence.push(`Candidate experience: ${user.previous_companies[0]}`);
  } else if (user.education) {
    evidence.push(`Candidate education: ${user.education}`);
  }

  return {
    subject,
    body,
    personalization_explanation: `Grounded in your ${match.matched_skills.length > 0 ? `overlapping skills (${match.matched_skills.slice(0, 3).join(', ')})` : 'engineering background'} and ${founder.founder_name}'s verified work on ${focusArea} at ${founder.startup_name}.`,
    evidence,
    generation_mode: 'deterministic',
    model_name: 'deterministic-grounded-v1',
  };
}

export async function generatePersonalizedEmail(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  match: MatchBreakdown
): Promise<GeneratedEmailResult> {
  const groqResult = await tryGroqGeneration(user, founder, match);
  if (groqResult) {
    return groqResult;
  }
  const ollamaResult = await tryOllamaGeneration(user, founder, match);
  if (ollamaResult) {
    return ollamaResult;
  }
  return buildDeterministicEmail(user, founder, match);
}
