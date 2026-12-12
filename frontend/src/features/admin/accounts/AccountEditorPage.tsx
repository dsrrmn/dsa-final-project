import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { personName, titleCaseName } from '../../../lib/fieldRules';
import { PageHeader } from '../../../components/PageHeader';
import { formatDate } from '../../../lib/dates';
import { describeApiError } from '../../../services/api';
import {
  createAccount,
  fetchAccounts,
  resetAccountPassword,
  setAccountActive,
  setAccountFamilyHead,
  setAccountRole,
} from '../../../services/adminAccounts';
import { composeAddress, PUROK_OPTIONS, type UserProfileDto, type UserRole } from '../../../services/auth';
import { EditProfileForm } from '../../account/EditProfilePage';
import {
  AutoCategoryNote,
  DateInput,
  DisabilityFields,
  PasswordInput,
  PhoneInput,
  SelectInput,
  TextInput,
  VulnerableSectors,
  type VulnerableSector,
} from '../../auth/components/AuthFields';
import { disabilityErrors, SEX_OPTIONS } from '../../auth/disability';
import { demographicFields, toCategories, toVulnerabilityCategory, type Profile } from '../../auth/session';
import { emailError, phoneError } from '../../auth/validation';
import { loadAccountProfile, saveAccountAsAdmin } from './accountApi';

const ROLES: readonly { value: UserRole; label: string }[] = [
  { value: 'CITIZEN', label: 'Resident' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'MAYOR', label: 'Mayor' },
];

const roleLabel = (role: UserRole) => ROLES.find((r) => r.value === role)?.label ?? role;
const button = 'btn-compact max-md:m-btn-compact cursor-pointer border border-slate-300 bg-white text-ink hover:border-navy hover:bg-field-fill disabled:opacity-40';
const primary = 'btn-compact max-md:m-btn-compact cursor-pointer bg-navy px-5 text-white hover:brightness-125 disabled:cursor-wait disabled:opacity-50';

/**
 * Account Editor: every account in the system with its household and status. Admins can make a new
 * account, edit any profile and its household with the same form residents use, change a role, reset a
 * password, and deactivate or reactivate an account. Each change is written to the Action Log.
 */
export function AccountEditorPage() {
  const [accounts, setAccounts] = useState<UserProfileDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [mode, setMode] = useState<{ kind: 'list' } | { kind: 'create' } | { kind: 'edit'; id: string }>({ kind: 'list' });
  const [passwordFor, setPasswordFor] = useState<UserProfileDto | null>(null);

  const reload = useCallback(async () => {
    try {
      setAccounts(await fetchAccounts());
      setError(null);
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shown = useMemo(() => {
    const text = q.trim().toLowerCase();
    return accounts.filter((a) => {
      if (roleFilter && a.role !== roleFilter) return false;
      if (statusFilter && (a.active === false ? 'inactive' : 'active') !== statusFilter) return false;
      return !text || [a.fullName, a.email, a.urn ?? '', a.contactNumber].some((v) => v.toLowerCase().includes(text));
    });
  }, [accounts, q, roleFilter, statusFilter]);

  const run = async (work: () => Promise<unknown>, done: string) => {
    setNotice(null);
    try {
      await work();
      setNotice(done);
      await reload();
    } catch (e) {
      setError(describeApiError(e));
    }
  };

  if (mode.kind === 'create') {
    return (
      <Frame>
        <CreateAccount
          onCancel={() => setMode({ kind: 'list' })}
          onCreated={(account) => {
            setNotice(`Account created for ${account.fullName}. Open Edit to add their household.`);
            void reload();
            setMode({ kind: 'edit', id: account.id });
          }}
        />
      </Frame>
    );
  }

  if (mode.kind === 'edit') {
    return (
      <Frame>
        <EditAccount
          key={mode.id}
          id={mode.id}
          onBack={() => {
            void reload();
            setMode({ kind: 'list' });
          }}
        />
      </Frame>
    );
  }

  const filtering = q.trim() !== '' || roleFilter !== '' || statusFilter !== '';
  const roleChange = (a: UserProfileDto, role: UserRole) =>
    void run(() => setAccountRole(a.id, role), `Changed the role of ${a.fullName} to ${roleLabel(role)}.`);
  const headChange = (a: UserProfileDto, head: boolean) =>
    void run(() => setAccountFamilyHead(a.id, head), `${a.fullName} is ${head ? 'now' : 'no longer'} the family head.`);
  const activeChange = (a: UserProfileDto) => {
    const inactive = a.active === false;
    void run(() => setAccountActive(a.id, inactive), `${inactive ? 'Reactivated' : 'Deactivated'} the account of ${a.fullName}.`);
  };
  const emptyText = loading ? 'Loading accounts…' : filtering ? 'No accounts match these filters.' : 'No accounts yet.';

  return (
    <Frame>
      {notice && <Banner tone="ok">{notice}</Banner>}
      {error && <Banner tone="error">{error}</Banner>}

      <section aria-labelledby="accounts-title" className="flex flex-col rounded-panel bg-white shadow-raised max-md:rounded-card">
        <div className="flex flex-wrap items-center justify-between gap-4 px-section pt-5 max-md:px-4 max-md:pt-4">
          <div>
            <h2 id="accounts-title" className="type-card-title text-ink">
              All accounts
            </h2>
            <p className="type-subtitle text-hint-ink" aria-live="polite">
              Showing {shown.length.toLocaleString('en-US')} of {accounts.length.toLocaleString('en-US')} accounts
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode({ kind: 'create' })}
            className="btn max-md:m-btn cursor-pointer bg-navy text-white hover:brightness-125 max-md:w-full"
          >
            <span aria-hidden className="text-card-title leading-none">+</span>
            New account
          </button>
        </div>

        <div role="search" aria-label="Filter accounts" className="flex flex-wrap items-center gap-3 px-section pt-5 pb-5 max-md:px-4 max-md:pt-4 max-md:pb-4">
          <label className="flex h-control-compact min-w-72 flex-1 items-center gap-3 rounded-search border border-slate-300 bg-field-fill px-compact-x focus-within:border-navy max-md:min-w-full">
            <span className="sr-only">Search accounts</span>
            <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 text-hint-ink" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="8.5" cy="8.5" r="5.75" />
              <path d="m13 13 4.25 4.25" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="min-w-0 grow bg-transparent type-input text-ink outline-none placeholder:text-input-placeholder"
              placeholder="Search name, email, URN or mobile"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter}>
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Deactivated</option>
          </FilterSelect>
          {filtering && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                setRoleFilter('');
                setStatusFilter('');
              }}
              className="cursor-pointer px-1 type-button text-navy underline underline-offset-2"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Desktop: one table across the whole card. */}
        <div className="overflow-x-auto max-md:hidden">
          <table className="w-full min-w-[68rem] text-left">
            <thead className="border-y border-slate-200 bg-field-fill">
              <tr>
                {HEADINGS.map((h) => (
                  <th key={h.label} scope="col" className={`px-cell-x py-3 type-section-header text-hint-ink first:pl-section last:pr-section ${h.className ?? ''}`}>
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={HEADINGS.length} className="px-section py-12 text-center type-body text-hint-ink">
                    {emptyText}
                  </td>
                </tr>
              ) : (
                shown.map((a) => {
                  const inactive = a.active === false;
                  return (
                    <tr key={a.id} className={`border-b border-slate-100 transition-colors last:border-b-0 hover:bg-field-fill ${inactive ? 'text-hint-ink' : 'text-ink'}`}>
                      <td className="py-4 pr-cell-x pl-section">
                        <p className="type-row-title font-semibold">{a.fullName}</p>
                        <p className="type-caption text-hint-ink">{a.email}</p>
                      </td>
                      <td className="px-cell-x py-4 font-mono type-subtitle whitespace-nowrap">{a.urn ?? '—'}</td>
                      <td className="px-cell-x py-4">
                        <RoleSelect account={a} onChange={(role) => roleChange(a, role)} />
                      </td>
                      <td className="px-cell-x py-4 text-center">
                        <input
                          type="checkbox"
                          aria-label={`${a.fullName} is the family head`}
                          className="size-4.5 cursor-pointer accent-navy align-middle"
                          checked={a.familyHead !== false}
                          onChange={(e) => headChange(a, e.target.checked)}
                        />
                      </td>
                      <td className="px-cell-x py-4 text-center type-body tabular-nums">{a.householdSummary?.totalFamilySize ?? 1}</td>
                      <td className="px-cell-x py-4 type-body whitespace-nowrap tabular-nums">{formatDate(a.createdAt)}</td>
                      <td className="px-cell-x py-4">
                        <StatusPill inactive={inactive} />
                      </td>
                      <td className="py-4 pr-section pl-cell-x">
                        <div className="flex justify-end gap-2">
                          <button type="button" className={`btn-compact ${ACTION}`} onClick={() => setMode({ kind: 'edit', id: a.id })}>
                            Edit
                          </button>
                          <button type="button" className={`btn-compact ${ACTION}`} onClick={() => setPasswordFor(a)}>
                            Reset password
                          </button>
                          <button type="button" className={`btn-compact w-27 ${inactive ? REACTIVATE : DEACTIVATE}`} onClick={() => activeChange(a)}>
                            {inactive ? 'Reactivate' : 'Deactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile: one card per account. */}
        <ul className="flex flex-col gap-3 border-t border-slate-200 bg-field-fill p-4 md:hidden">
          {shown.length === 0 ? (
            <li className="py-8 text-center m-type-body text-hint-ink">{emptyText}</li>
          ) : (
            shown.map((a) => {
              const inactive = a.active === false;
              return (
                <li key={a.id} className="flex flex-col gap-3 rounded-card border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="m-type-row-title font-bold text-ink">{a.fullName}</p>
                      <p className="truncate m-type-caption text-hint-ink">{a.email}</p>
                    </div>
                    <StatusPill inactive={inactive} />
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 m-type-subtitle">
                    <div>
                      <dt className="m-type-caption text-hint-ink">URN</dt>
                      <dd className="font-mono text-ink">{a.urn ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="m-type-caption text-hint-ink">Registered</dt>
                      <dd className="text-ink tabular-nums">{formatDate(a.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="m-type-caption text-hint-ink">Household</dt>
                      <dd className="text-ink tabular-nums">{a.householdSummary?.totalFamilySize ?? 1}</dd>
                    </div>
                    <div>
                      <dt className="m-type-caption text-hint-ink">Family head</dt>
                      <dd>
                        <label className="flex items-center gap-2 text-ink">
                          <input
                            type="checkbox"
                            className="size-4.5 accent-navy"
                            checked={a.familyHead !== false}
                            onChange={(e) => headChange(a, e.target.checked)}
                          />
                          {a.familyHead !== false ? 'Yes' : 'No'}
                        </label>
                      </dd>
                    </div>
                  </dl>
                  <RoleSelect account={a} onChange={(role) => roleChange(a, role)} wide />
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" className={`m-btn-compact px-2 ${ACTION}`} onClick={() => setMode({ kind: 'edit', id: a.id })}>
                      Edit
                    </button>
                    <button type="button" className={`m-btn-compact px-2 ${ACTION}`} onClick={() => setPasswordFor(a)}>
                      Password
                    </button>
                    <button type="button" className={`m-btn-compact px-2 ${inactive ? REACTIVATE : DEACTIVATE}`} onClick={() => activeChange(a)}>
                      {inactive ? 'Reactivate' : 'Deactivate'}
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </section>

      {passwordFor && (
        <ResetPassword
          account={passwordFor}
          onClose={() => setPasswordFor(null)}
          onDone={() => {
            setNotice(`Password reset for ${passwordFor.fullName}.`);
            setPasswordFor(null);
          }}
        />
      )}
    </Frame>
  );
}

const HEADINGS: readonly { label: string; className?: string }[] = [
  { label: 'Name' },
  { label: 'URN' },
  { label: 'Role' },
  { label: 'Family head', className: 'text-center' },
  { label: 'Household', className: 'text-center' },
  { label: 'Registered' },
  { label: 'Status' },
  { label: 'Actions', className: 'text-right' },
];

const ACTION = 'cursor-pointer border border-slate-300 bg-white text-ink hover:border-navy hover:bg-field-fill';
const DEACTIVATE = 'cursor-pointer border border-rose-200 bg-white text-rose-700 hover:border-rose-400 hover:bg-rose-50';
const REACTIVATE = 'cursor-pointer border border-emerald-200 bg-white text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50';

const Chevron = () => (
  <svg aria-hidden viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-3.5 w-3 -translate-y-1/2 text-ink" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="m1 1.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <label className="relative max-md:flex-1">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="btn-filter max-md:m-btn-compact w-44 cursor-pointer appearance-none border border-slate-300 bg-white pr-10 text-left text-ink hover:border-navy focus:border-navy focus:outline-none max-md:w-full"
      >
        {children}
      </select>
      <Chevron />
    </label>
  );
}

function RoleSelect({ account, onChange, wide = false }: { account: UserProfileDto; onChange: (role: UserRole) => void; wide?: boolean }) {
  return (
    <span className={`relative inline-block ${wide ? 'w-full' : 'w-32'}`}>
      <select
        aria-label={`Role of ${account.fullName}`}
        className={`${wide ? 'm-btn-compact' : 'btn-compact'} w-full cursor-pointer appearance-none justify-start border border-slate-300 bg-white pr-9 text-left text-ink hover:border-navy focus:border-navy focus:outline-none`}
        value={account.role}
        onChange={(e) => onChange(e.target.value as UserRole)}
      >
        {ROLES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <Chevron />
    </span>
  );
}

function StatusPill({ inactive }: { inactive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 type-caption font-medium whitespace-nowrap ${
        inactive ? 'border-slate-300 bg-slate-100 text-slate-600' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${inactive ? 'bg-slate-400' : 'bg-emerald-500'}`} />
      {inactive ? 'Deactivated' : 'Active'}
    </span>
  );
}

function Banner({ tone, children }: { tone: 'ok' | 'error'; children: React.ReactNode }) {
  return (
    <p
      role={tone === 'ok' ? 'status' : 'alert'}
      className={`rounded-card border px-4 py-2.5 type-subtitle font-medium ${
        tone === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      {children}
    </p>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageHeader title="ACCOUNT EDITOR" subtitle="Make, monitor and edit the accounts in the system." />
      <div className="flex w-full flex-col gap-section page-canvas max-md:gap-4 max-md:px-4 max-md:pt-4">{children}</div>
    </>
  );
}

function EditAccount({ id, onBack }: { id: string; onBack: () => void }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    loadAccountProfile(id)
      .then((loaded) => live && setProfile(loaded))
      .catch((e: unknown) => live && setError(describeApiError(e)));
    return () => {
      live = false;
    };
  }, [id, version]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <button type="button" onClick={onBack} className={`${button} self-start`}>
        ← Back to accounts
      </button>
      {error && <Banner tone="error">{error}</Banner>}
      {!profile && !error && <p className="type-subtitle text-hint-ink">Loading the account…</p>}
      {profile && (
        <div className="rounded-2xl bg-white p-6 shadow-raised">
          <EditProfileForm
            key={version}
            saved={profile}
            standalone
            onSave={(next, previous) => saveAccountAsAdmin(id, next, previous)}
            onSaved={() => setVersion((v) => v + 1)}
          />
        </div>
      )}
    </div>
  );
}

interface NewAccount {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  sex: string;
  birthday: string;
  contact: string;
  streetAddress: string;
  purok: string;
  sectors: VulnerableSector[];
  disabilityType: string;
  disabilityOther: string;
}

const EMPTY: NewAccount = {
  firstName: '',
  middleName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'CITIZEN',
  sex: '',
  birthday: '',
  contact: '',
  streetAddress: '',
  purok: '',
  sectors: [],
  disabilityType: '',
  disabilityOther: '',
};

function CreateAccount({ onCancel, onCreated }: { onCancel: () => void; onCreated: (account: UserProfileDto) => void }) {
  const [form, setForm] = useState<NewAccount>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof NewAccount>(key: K) => (value: NewAccount[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    for (const [key, label, required] of [['firstName', 'First name', true], ['middleName', 'Middle name', false], ['lastName', 'Last name', true]] as const) {
      const problem = personName(label).error(form[key], { required });
      if (problem) next[key] = problem;
    }
    const email = emailError(form.email);
    if (email) next.email = email;
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (!form.sex) next.sex = 'Select the sex.';
    if (!form.birthday) next.birthday = 'Enter the birthday.';
    const contact = phoneError(form.contact);
    if (contact) next.contact = contact;
    if (!form.streetAddress.trim()) next.streetAddress = 'Enter the street address.';
    if (!form.purok) next.purok = 'Select the purok.';
    Object.assign(next, disabilityErrors(form.sectors.includes('pwd'), form.disabilityType, form.disabilityOther));
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    setSubmitError(null);
    try {
      const profile = { sectors: form.sectors, sex: form.sex, disabilityType: form.disabilityType, disabilityOther: form.disabilityOther } as Profile;
      const created = await createAccount(
        {
          email: form.email.trim(),
          password: form.password,
          firstName: titleCaseName(form.firstName).trim(),
          middleName: titleCaseName(form.middleName).trim() || undefined,
          lastName: titleCaseName(form.lastName).trim(),
          birthday: form.birthday,
          address: composeAddress(form.streetAddress, form.purok),
          purok: form.purok,
          contactNumber: form.contact.trim(),
          primaryCategory: toVulnerabilityCategory(form.sectors),
          categories: toCategories(form.sectors),
          ...demographicFields(profile),
        },
        form.role,
      );
      onCreated(created);
    } catch (e) {
      setSubmitError(describeApiError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="mx-auto flex w-full max-w-6xl flex-col gap-form-row rounded-panel bg-white p-6 shadow-raised">
      <h2 className="type-card-title">New account</h2>
      {submitError && <Banner tone="error">{submitError}</Banner>}
      <div className="flex gap-form-col">
        <TextInput label="First name" value={form.firstName} onChange={(v) => set('firstName')(personName().format(v))} error={errors.firstName} className="flex-1" />
        <TextInput label="Middle name" value={form.middleName} onChange={(v) => set('middleName')(personName().format(v))} className="flex-1" />
        <TextInput label="Last name" value={form.lastName} onChange={(v) => set('lastName')(personName().format(v))} error={errors.lastName} className="flex-1" />
      </div>
      <div className="flex gap-form-col">
        <TextInput label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} className="flex-1" />
        <SelectInput label="Role" options={ROLES} value={form.role} onChange={(v) => set('role')(v as UserRole)} className="flex-1" />
      </div>
      <PasswordInput label="Temporary password" placeholder="At least 8 characters" value={form.password} onChange={set('password')} error={errors.password} />
      <SelectInput label="Sex" placeholder="Select" options={SEX_OPTIONS} value={form.sex} onChange={set('sex')} error={errors.sex} />
      <div className="flex flex-col gap-1">
        <div className="flex gap-form-col">
          <DateInput label="Birthday" value={form.birthday} onChange={set('birthday')} error={errors.birthday} className="flex-1" />
          <PhoneInput label="Contact number" value={form.contact} onChange={set('contact')} error={errors.contact} className="flex-1" />
        </div>
        <AutoCategoryNote birthday={form.birthday} />
      </div>
      <div className="flex gap-form-col">
        <TextInput label="Street address" value={form.streetAddress} onChange={set('streetAddress')} error={errors.streetAddress} className="flex-2" />
        <SelectInput label="Purok" placeholder="Select purok" options={PUROK_OPTIONS.map((p) => ({ value: p, label: p }))} value={form.purok} onChange={set('purok')} error={errors.purok} className="flex-1" />
      </div>
      <VulnerableSectors
        value={form.sectors}
        onChange={(sectors) => setForm((prev) => ({ ...prev, sectors, ...(sectors.includes('pwd') ? {} : { disabilityType: '', disabilityOther: '' }) }))}
      />
      {form.sectors.includes('pwd') && (
        <DisabilityFields type={form.disabilityType} other={form.disabilityOther} onType={set('disabilityType')} onOther={set('disabilityOther')} errors={errors} />
      )}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={button}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={primary}>
          {saving ? 'Creating…' : 'Create account'}
        </button>
      </div>
    </form>
  );
}

function ResetPassword({ account, onClose, onDone }: { account: UserProfileDto; onClose: () => void; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    setSaving(true);
    try {
      await resetAccountPassword(account.id, password);
      onDone();
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Reset password for ${account.fullName}`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form noValidate onSubmit={(e) => void submit(e)} className="flex w-full max-w-md flex-col gap-form-row rounded-2xl bg-white p-6 shadow-raised">
        <h2 className="type-card-title">Reset password</h2>
        <p className="type-subtitle">Set a new password for {account.fullName}. Tell them in person; they can change it in Account Settings.</p>
        <PasswordInput label="New password" placeholder="At least 8 characters" value={password} onChange={setPassword} error={error ?? undefined} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={button}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={primary}>
            {saving ? 'Saving…' : 'Reset password'}
          </button>
        </div>
      </form>
    </div>
  );
}
