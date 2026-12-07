import nodemailer from 'nodemailer';

export interface TestEmailResult {
  delivered: boolean;
  mode: 'smtp' | 'ethereal' | 'local-preview';
  recipient: string;
  messageId: string;
  previewUrl?: string;
  mimePreview?: string;
}

export async function sendTestEmail(params: {
  to: string;
  subject: string;
  body: string;
  senderName: string;
}): Promise<TestEmailResult> {
  const from = process.env.SMTP_FROM || `${params.senderName || 'FounderConnect AI'} <no-reply@founderconnect.local>`;

  // 1. Real SMTP if configured
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from,
      to: params.to,
      subject: `[TEST] ${params.subject}`,
      text: params.body,
    });

    return {
      delivered: true,
      mode: 'smtp',
      recipient: params.to,
      messageId: info.messageId,
    };
  }

  // 2. Try Ethereal free test SMTP account
  try {
    const testAccount = await Promise.race([
      nodemailer.createTestAccount(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Ethereal timeout')), 4500)
      ),
    ]);

    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from,
      to: params.to,
      subject: `[TEST] ${params.subject}`,
      text: params.body,
    });

    return {
      delivered: true,
      mode: 'ethereal',
      recipient: params.to,
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info) || undefined,
    };
  } catch {
    // 3. Fallback: real Nodemailer streamTransport (builds valid RFC-2822 MIME)
    const transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true,
    });

    const info = await transporter.sendMail({
      from,
      to: params.to,
      subject: `[TEST] ${params.subject}`,
      text: params.body,
    });

    return {
      delivered: false,
      mode: 'local-preview',
      recipient: params.to,
      messageId: info.messageId,
      mimePreview: info.message.toString(),
    };
  }
}
