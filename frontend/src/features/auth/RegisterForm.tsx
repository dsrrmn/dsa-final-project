import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { AFFILIATION_OPTIONS } from '../../data/incidentTriage';
import { ROUTES } from '../../routes';
import { AuthHeading, SwitchLink } from './components/AuthChrome';
import {
  AuthCheckbox,
  DateInput,
  FormSection,
  IdUpload,
  PasswordInput,
  PrimaryButton,
  SelectInput,
  TextInput,
  VulnerableSectors,
  type VulnerableSector,
} from './components/AuthFields';
import { HouseholdMemberCard } from './components/HouseholdMemberCard';
import { emptyMember, memberErrors, type HouseholdMember, type MemberErrors } from './household';
import { saveRegisteredAccount } from './accountSession';
import { isEmail, isPhMobile } from './validation';

const AFFILIATIONS = AFFILIATION_OPTIONS.map((label) => ({ value: label, label }));

const ID_TYPES = [
  'PhilSys National ID',
  "Driver's License",
  'UMID',
  'Passport',
  'SSS ID',
  'PRC ID',
  'Postal ID',
  "Voter's ID",
  'Senior Citizen ID',
  'PWD ID',
].map((label) => ({ value: label, label }));

/** Members besides the person registering. */
const MAX_MEMBERS = 10;
const HOUSEHOLD_SIZES = Array.from({ length: MAX_MEMBERS + 1 }, (_, count) => ({
  value: String(count),
  label: count === 0 ? '0 (just me)' : String(count),
}));

interface Account {
  firstName: string;
  middleName: string;
  lastName: string;
  affiliation: string;
  email: string;
  password: string;
  birthday: string;
  contact: string;
  address: string;
  sectors: VulnerableSector[];
  idType: string;
  idFront: File | null;
  idBack: File | null;
}

type AccountErrors = Partial<Record<keyof Account | 'consent', string>>;

const EMPTY_ACCOUNT: Account = {
  firstName: '',
  middleName: '',
  lastName: '',
  affiliation: '',
  email: '',
  password: '',
  birthday: '',
  contact: '',
  address: '',
  sectors: [],
  idType: '',
  idFront: null,
  idBack: null,
};

function accountErrors(account: Account, consent: boolean): AccountErrors {
  const errors: AccountErrors = {};
  if (!account.firstName.trim()) errors.firstName = 'Required.';
  if (!account.lastName.trim()) errors.lastName = 'Required.';
  if (!account.affiliation) errors.affiliation = 'Choose your role or affiliation.';
  if (!account.email.trim()) errors.email = 'Enter your email.';
  else if (!isEmail(account.email)) errors.email = 'Enter a valid email address.';
  if (account.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (!account.birthday) errors.birthday = 'Enter your birthday.';
  if (!account.contact.trim()) errors.contact = 'Enter your contact number.';
  else if (!isPhMobile(account.contact)) errors.contact = 'Use a PH mobile number, e.g. 0912 345 6789.';
  if (!account.address.trim()) errors.address = 'Enter your address.';
  if (!account.idType) errors.idType = 'Choose the ID you are uploading.';
  if (!account.idFront) errors.idFront = 'Upload the front of your ID.';
  if (!account.idBack) errors.idBack = 'Upload the back of your ID.';
  if (!consent) errors.consent = 'Please confirm to continue.';
  return errors;
}

/**
 * SINAG / Registration form (Figma 259:2408): personal information, valid ID front and back,
 * and one Household member card for each member chosen in the household size dropdown.
 * There is no registration endpoint yet, so a complete form returns to Sign In with a notice.
 */
export function RegisterForm() {
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account>(EMPTY_ACCOUNT);
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<AccountErrors>({});
  const [membersErrors, setMembersErrors] = useState<MemberErrors[]>([]);

  const set = <K extends keyof Account>(key: K) => (value: Account[K]) =>
    setAccount((prev) => ({ ...prev, [key]: value }));

  const resize = (count: number) =>
    setMembers((prev) =>
      count <= prev.length ? prev.slice(0, count) : [...prev, ...Array.from({ length: count - prev.length }, emptyMember)],
    );

  const updateMember = (index: number, member: HouseholdMember) =>
    setMembers((prev) => prev.map((current, i) => (i === index ? member : current)));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = accountErrors(account, consent);
    const nextMemberErrors = members.map(memberErrors);
    setErrors(nextErrors);
    setMembersErrors(nextMemberErrors);
    const valid = Object.keys(nextErrors).length === 0 && nextMemberErrors.every((e) => Object.keys(e).length === 0);
    if (valid) {
      saveRegisteredAccount({
        email: account.email,
        firstName: account.firstName,
        middleName: account.middleName,
        lastName: account.lastName,
        affiliation: account.affiliation,
        contact: account.contact,
      });
      void navigate(ROUTES.signIn, { replace: true, state: { registered: account.email.trim() } });
      return;
    }
    // Bring the first problem into view.
    requestAnimationFrame(() => {
      form.querySelector<HTMLElement>('[aria-invalid="true"], .text-danger')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  };

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col gap-form-row">
      <AuthHeading title="Create your account" subtitle="Fill in your details to register for SINAG" />

      <h2 className="type-card-title">Personal information</h2>
      <div className="flex gap-form-col">
        <TextInput label="First name" placeholder="Juan" autoComplete="given-name" value={account.firstName} onChange={set('firstName')} error={errors.firstName} className="flex-1" />
        <TextInput label="Middle name" placeholder="Santos" autoComplete="additional-name" value={account.middleName} onChange={set('middleName')} className="flex-1" />
        <TextInput label="Last name" placeholder="Dela Cruz" autoComplete="family-name" value={account.lastName} onChange={set('lastName')} error={errors.lastName} className="flex-1" />
      </div>
      <TextInput label="Email" type="email" autoComplete="email" placeholder="j.delacruz@tabaco.gov.ph" value={account.email} onChange={set('email')} error={errors.email} />
      <PasswordInput label="Password" autoComplete="new-password" placeholder="At least 8 characters" value={account.password} onChange={set('password')} error={errors.password} />
      <div className="flex gap-form-col">
        <DateInput label="Birthday" value={account.birthday} onChange={set('birthday')} error={errors.birthday} className="flex-1" />
        <TextInput label="Contact number" type="tel" autoComplete="tel" placeholder="+63 912 345 6789" value={account.contact} onChange={set('contact')} error={errors.contact} className="flex-1" />
      </div>
      <TextInput label="Address" autoComplete="street-address" placeholder="House no., street, barangay, city, province" value={account.address} onChange={set('address')} error={errors.address} />
      <SelectInput
        label="Role / Affiliation"
        placeholder="Choose your Affiliation"
        options={AFFILIATIONS}
        value={account.affiliation}
        onChange={set('affiliation')}
        error={errors.affiliation}
      />
      <VulnerableSectors value={account.sectors} onChange={set('sectors')} />

      <FormSection title="Valid ID" note="Upload a clear photo of the front and back of one government-issued ID." />
      <SelectInput
        label="ID type"
        placeholder="Select an ID (e.g. PhilSys, Driver's License, UMID)"
        options={ID_TYPES}
        value={account.idType}
        onChange={set('idType')}
        error={errors.idType}
      />
      <div className="flex gap-form-col">
        <IdUpload title="Upload front of ID" file={account.idFront} onChange={set('idFront')} error={errors.idFront} className="flex-1" />
        <IdUpload title="Upload back of ID" file={account.idBack} onChange={set('idBack')} error={errors.idBack} className="flex-1" />
      </div>

      <FormSection title="Household" note="Tell us who lives with you so responders can plan for everyone during an evacuation." />
      <SelectInput
        label="Number of household members"
        options={HOUSEHOLD_SIZES}
        value={String(members.length)}
        onChange={(value) => resize(Number(value))}
      />
      <p className="type-caption text-auth-muted">A form appears below for each member you add, not counting yourself.</p>
      {members.map((member, index) => (
        <HouseholdMemberCard
          key={member.key}
          number={index + 1}
          member={member}
          errors={membersErrors[index]}
          onChange={(next) => updateMember(index, next)}
        />
      ))}

      <div className="flex flex-col gap-1">
        <AuthCheckbox checked={consent} onChange={setConsent} className="items-start">
          I confirm the information above is true and agree to its use for disaster response.
        </AuthCheckbox>
        {errors.consent && <p className="pl-6.5 type-caption text-danger">{errors.consent}</p>}
      </div>
      <PrimaryButton>Create Account</PrimaryButton>
      <SwitchLink prompt="Already have an account?" label="Sign In" to={ROUTES.signIn} />
    </form>
  );
}
