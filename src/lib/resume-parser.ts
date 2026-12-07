import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface ParsedResume {
  rawText: string;
  headline: string;
  education: string;
  degree: string;
  university: string;
  graduationYear: string;
  yearsExperience: number;
  skills: string[];
  previousCompanies: string[];
  projects: string[];
  achievements: string[];
  interests: string[];
  personalIntro: string;
  parserMethod: 'pymupdf_or_pdftotext' | 'pdf-parse' | 'plain-text';
}

const KNOWN_SKILLS = [
  'TypeScript', 'JavaScript', 'Python', 'Go', 'Golang', 'Rust', 'Java', 'C++', 'C#', '.NET',
  'Ruby', 'Ruby on Rails', 'PHP', 'Haskell', 'PureScript', 'SQL',
  'React', 'Next.js', 'Vue.js', 'Angular', 'Tailwind CSS', 'HTML', 'CSS',
  'Node.js', 'NestJS', 'Express', 'FastAPI', 'Django', 'Flask', 'Spring Boot',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'ClickHouse', 'Snowflake', 'Supabase',
  'GraphQL', 'REST API', 'gRPC', 'Kafka', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure',
  'Terraform', 'Cloudflare Workers', 'Linux', 'Git',
  'PyTorch', 'TensorFlow', 'Transformers', 'LLMs', 'NLP', 'Computer Vision',
  'OpenTelemetry', 'Selenium', 'WebRTC', 'Electron', 'Chrome Extensions', 'Airflow',
  'Product Management', 'System Design', 'Distributed Systems', 'MLOps',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function extractTextFromPdfBuffer(
  buffer: Buffer,
  filename: string
): Promise<{ text: string; method: ParsedResume['parserMethod'] }> {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.txt' || ext === '.md') {
    return { text: buffer.toString('utf8'), method: 'plain-text' };
  }

  const tmpPath = path.join(os.tmpdir(), `fc_resume_${Date.now()}_${Math.random().toString(36).slice(2)}.pdf`);
  try {
    fs.writeFileSync(tmpPath, buffer);
    const pythonBin = process.env.PYTHON_BIN || 'python3';
    const scriptPath = path.join(process.cwd(), 'scripts', 'parse_resume.py');
    const { stdout } = await execFileAsync(pythonBin, [scriptPath, tmpPath], {
      timeout: 15000,
      maxBuffer: 5 * 1024 * 1024,
    });
    if (stdout && stdout.trim().length > 0) {
      return { text: stdout.trim(), method: 'pymupdf_or_pdftotext' };
    }
  } catch {
    // Fall back to pdf-parse
  } finally {
    if (fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup error
      }
    }
  }

  // Node fallback via pdf-parse
  const pdfParseModule = await import('pdf-parse');
  const pdfParse = pdfParseModule.default;
  const parsed = await pdfParse(buffer);
  return { text: (parsed.text || '').trim(), method: 'pdf-parse' };
}

function extractSectionLines(lines: string[], headings: string[]): string[] {
  const results: string[] = [];
  let inSection = false;
  const stopHeadings = [
    'education', 'experience', 'work experience', 'employment', 'skills', 'technical skills',
    'projects', 'achievements', 'awards', 'honors', 'certifications', 'interests', 'summary', 'profile',
  ];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const lower = line.toLowerCase().replace(/[:\-_]+$/, '').trim();

    if (headings.some((h) => lower === h || lower.startsWith(h + ' '))) {
      inSection = true;
      continue;
    }

    if (inSection && stopHeadings.some((h) => lower === h) && !headings.includes(lower)) {
      break;
    }

    if (inSection) {
      results.push(line.replace(/^[•\-*]\s*/, ''));
      if (results.length >= 6) break;
    }
  }
  return results;
}

export function parseResumeText(
  rawText: string,
  method: ParsedResume['parserMethod'] = 'plain-text'
): ParsedResume {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Skills extraction via word-boundary matching
  const skills: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    const pattern = new RegExp(`(^|[^a-zA-Z0-9+#.])${escapeRegex(skill)}([^a-zA-Z0-9+#.]|$)`, 'i');
    if (pattern.test(rawText) && !skills.includes(skill)) {
      skills.push(skill);
    }
  }

  // Education extraction
  const eduLines = extractSectionLines(lines, ['education', 'academic background']);
  const degreeMatch = rawText.match(
    /\b(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Ph\.?D|Bachelor(?:'s)?|Master(?:'s)?)\b[^\n,;]*/i
  );
  const uniMatch = rawText.match(
    /\b(IIT\s+[A-Za-z]+|NIT\s+[A-Za-z]+|IIIT\s+[A-Za-z]+|BITS\s+Pilani[A-Za-z,\s]*|University of [A-Za-z\s]+|[A-Za-z\s]+University|[A-Za-z\s]+Institute of Technology)\b/i
  );
  const gradYearMatch = rawText.match(/\b(201[5-9]|202[0-9])\b/);

  const degree = degreeMatch ? degreeMatch[0].trim() : '';
  const university = uniMatch ? uniMatch[0].trim() : '';
  const graduationYear = gradYearMatch ? gradYearMatch[1] : '';
  const education = eduLines[0] || [degree, university].filter(Boolean).join(', ');

  // Experience & companies
  const expLines = extractSectionLines(lines, ['experience', 'work experience', 'employment', 'internships']);
  const previousCompanies: string[] = [];
  for (const line of expLines) {
    const atMatch = line.match(/(?:at|@|\||—|-)\s*([A-Z][A-Za-z0-9.& ]{2,30})/);
    if (atMatch && atMatch[1]) {
      const comp = atMatch[1].trim();
      if (!previousCompanies.includes(comp) && previousCompanies.length < 5) {
        previousCompanies.push(comp);
      }
    }
  }

  // Years of experience if explicitly stated
  const yoeMatch = rawText.match(/(\d+(?:\.\d+)?)\+?\s*years?\s+(?:of\s+)?experience/i);
  const yearsExperience = yoeMatch ? parseFloat(yoeMatch[1]) : 0;

  // Projects & Achievements
  const projectLines = extractSectionLines(lines, ['projects', 'key projects', 'personal projects']);
  const achievementLines = extractSectionLines(lines, ['achievements', 'awards', 'honors', 'accomplishments']);
  const interestLines = extractSectionLines(lines, ['interests', 'areas of interest']);

  // Headline: look for a concise role line near top
  const headlineLine =
    lines.slice(0, 6).find((l) =>
      /(engineer|developer|designer|scientist|analyst|intern|graduate|student|builder)/i.test(l) &&
      l.length < 90
    ) || '';

  const summaryLines = extractSectionLines(lines, ['summary', 'profile', 'about']);
  const personalIntro = summaryLines.slice(0, 2).join(' ');

  return {
    rawText,
    headline: headlineLine,
    education,
    degree,
    university,
    graduationYear,
    yearsExperience,
    skills,
    previousCompanies,
    projects: projectLines.slice(0, 4),
    achievements: achievementLines.slice(0, 4),
    interests: interestLines.slice(0, 4),
    personalIntro,
    parserMethod: method,
  };
}
