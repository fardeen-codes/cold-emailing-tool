import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { extractTextFromPdfBuffer, parseResumeText } from '@/lib/resume-parser';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'Please upload a PDF or text resume file' }, { status: 400 });
    }

    const fileName = (file as { name?: string }).name || 'resume.pdf';
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be under 5 MB' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { text, method } = await extractTextFromPdfBuffer(buffer, fileName);
    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Could not extract readable text from the uploaded file. Try a text-based PDF.' },
        { status: 422 }
      );
    }

    const parsed = parseResumeText(text, method);
    return NextResponse.json({
      filename: fileName,
      parsed,
    });
  } catch (err) {
    console.error('CV parse error:', err);
    return NextResponse.json(
      { error: 'Failed to parse resume. Please ensure it is a valid PDF.' },
      { status: 500 }
    );
  }
}
