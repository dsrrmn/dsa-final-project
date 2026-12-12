import { useState, type FormEvent } from 'react';
import { AuthHeading } from '../auth/components/AuthChrome';
import { FormSection, PasswordInput, PrimaryButton } from '../auth/components/AuthFields';
import { changePassword, useSession } from '../auth/session';
import { AccountShell, Notice } from './AccountShell';

/** Registration asks for at least 8 characters; Change Password uses the same rule. */
const MIN_LENGTH = 8;

interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

type PasswordErrors = Partial<Record<keyof PasswordForm, string>>;

const EMPTY: PasswordForm = { current: '', next: '', confirm: '' };

function passwordErrors(form: PasswordForm): PasswordErrors {
  const errors: PasswordErrors = {};
  if (!form.current) errors.current = 'Enter your current password.';
  if (!form.next) errors.next = 'Enter a new password.';
  else if (form.next.length < MIN_LENGTH) errors.next = `Use at least ${MIN_LENGTH} characters.`;
  else if (form.next === form.current) errors.next = 'Choose a password different from your current one.';
  if (!form.confirm) errors.confirm = 'Type the new password again.';
  else if (form.confirm !== form.next) errors.confirm = "The passwords don't match.";
  return errors;
}

/** Account Settings, from the profile menu: Change Password in the Sign In page's style. */
export function AccountSettingsPage() {
  const session = useSession();
  const [form, setForm] = useState<PasswordForm>(EMPTY);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  if (!session) return null;

  const set = (key: keyof PasswordForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStatus(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = passwordErrors(form);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus({ tone: 'error', text: 'Your password was not changed. Check the fields marked in red.' });
      return;
    }
    setSaving(true);
    try {
      await changePassword(form.current, form.next);
      setForm(EMPTY);
      setStatus({ tone: 'success', text: 'Password updated. Use your new password the next time you sign in.' });
    } catch (error) {
      setStatus({ tone: 'error', text: error instanceof Error ? error.message : 'Your password could not be changed. Try again.' });
    } finally {
      setSaving(false);
    }
  };

  const rules = [
    { met: form.next.length >= MIN_LENGTH, label: `At least ${MIN_LENGTH} characters` },
    { met: form.next !== '' && form.next !== form.current, label: 'Different from your current password' },
    { met: form.confirm !== '' && form.confirm === form.next, label: 'New password typed the same twice' },
  ];

  return (
    <AccountShell user={session.user} title="ACCOUNT SETTINGS" subtitle="Manage how you sign in to SINAG for Barangay 1, Bacacay and change your password.">
      <form noValidate onSubmit={(event) => void submit(event)} className="flex w-full flex-col gap-form-row">
        <AuthHeading inPage title="Account settings" subtitle="Manage how you sign in to SINAG" />
        <div className="flex flex-col gap-1 rounded-lg border border-auth-line bg-auth-tabs px-row-x py-row-y">
          <span className="type-caption text-auth-muted">Signed in as</span>
          <span className="truncate type-label">{session.user.email}</span>
        </div>

        <FormSection title="Change Password" note="Enter your current password, then choose a new one." />
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
        <PasswordInput label="Current password" autoComplete="current-password" placeholder="Enter your current password" value={form.current} onChange={set('current')} error={errors.current} />
        <PasswordInput label="New password" autoComplete="new-password" placeholder={`At least ${MIN_LENGTH} characters`} value={form.next} onChange={set('next')} error={errors.next} />
        <PasswordInput label="Confirm new password" autoComplete="new-password" placeholder="Type the new password again" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />

        <ul aria-label="Password requirements" className="flex flex-col gap-1.5">
          {rules.map((rule) => (
            <li key={rule.label} className={`flex items-center gap-2 type-caption ${rule.met ? 'text-success-deep' : 'text-auth-muted'}`}>
              <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0">
                {rule.met ? (
                  <path d="M3.5 8.3 6.5 11 12.5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <circle cx="8" cy="8" r="3" fill="currentColor" />
                )}
              </svg>
              <span>
                {rule.label}
                <span className="sr-only">{rule.met ? ' (met)' : ' (not yet met)'}</span>
              </span>
            </li>
          ))}
        </ul>

        <PrimaryButton>{saving ? 'Updating…' : 'Update Password'}</PrimaryButton>
      </form>
    </AccountShell>
  );
}
