import { AppShell } from '@/components/app-shell';
import { SettingsClient } from '@/components/settings-client';
import { getDbMode } from '@/lib/db';
import { requireUserWithShell } from '@/lib/server-shell';

export default async function SettingsPage() {
  const { user, notifications } = await requireUserWithShell();
  const dbMode = getDbMode();
  const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.2';
  const groqConfigured = Boolean(process.env.GROQ_API_KEY?.trim());
  const groqModel = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );

  return (
    <AppShell user={user} notifications={notifications}>
      <SettingsClient
        dbMode={dbMode}
        ollamaUrl={ollamaUrl}
        ollamaModel={ollamaModel}
        groqConfigured={groqConfigured}
        groqModel={groqModel}
        smtpConfigured={smtpConfigured}
        userEmail={user.email}
      />
    </AppShell>
  );
}
