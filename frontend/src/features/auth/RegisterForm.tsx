import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../routes';
import { describeApiError } from '../../services/api';
import { composeAddress, PUROK_OPTIONS } from '../../services/auth';
import { countRegistration } from '../../services/demographics';
import { refreshDemographics } from '../dashboard/demographicsStore';
import { AuthHeading, SwitchLink } from './components/AuthChrome';
import {
  AuthCheckbox,
  DateInput,
  FormSection,
  IdUpload,
  NumberInput,
  PasswordInput,
  PrimaryButton,
  SelectInput,
  TextInput,
  VulnerableSectors,
  type VulnerableSector,
} from './components/AuthFields';
import { HouseholdMemberCard } from './components/HouseholdMemberCard';
import { emptyMember, memberErrors, type HouseholdMember, type MemberErrors } from './household';
import { registerUser, toSavedMember } from './session';
import { isEmail, isPhMobile } from './validation';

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
const MAX_MEMBERS = 20;

interface Account {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  password: string;
  birthday: string;
  contact: string;
  streetAddress: string;
  purok: string;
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
  email: '',
  password: '',
  birthday: '',
  contact: '',
  streetAddress: '',
  purok: '',
  sectors: [],
  idType: '',
  idFront: null,
  idBack: null,
};

function accountErrors(account: Account, consent: boolean): AccountErrors {
  const errors: AccountErrors = {};
  if (!account.firstName.trim()) errors.firstName = 'Required.';
  if (!account.lastName.trim()) errors.lastName = 'Required.';
  if (!account.email.trim()) errors.email = 'Enter your email.';
  else if (!isEmail(account.email)) errors.email = 'Enter a valid email address.';
  if (account.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (!account.birthday) errors.birthday = 'Enter your birthday.';
  if (!account.contact.trim()) errors.contact = 'Enter your contact number.';
  else if (!isPhMobile(account.contact)) errors.contact = 'Use a PH mobile number, e.g. 0912 345 6789.';
  if (!account.streetAddress.trim()) errors.streetAddress = 'Enter your street address.';
  if (!account.purok) errors.purok = 'Select your purok.';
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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof Account>(key: K) => (value: Account[K]) =>
    setAccount((prev) => ({ ...prev, [key]: value }));

  const resize = (count: number) =>
    setMembers((prev) =>
      count <= prev.length ? prev.slice(0, count) : [...prev, ...Array.from({ length: count - prev.length }, emptyMember)],
    );

  const updateMember = (index: number, member: HouseholdMember) =>
    setMembers((prev) => prev.map((current, i) => (i === index ? member : current)));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = accountErrors(account, consent);
    const nextMemberErrors = members.map(memberErrors);
    setErrors(nextErrors);
    setMembersErrors(nextMemberErrors);
    setSubmitError(null);
    const valid = Object.keys(nextErrors).length === 0 && nextMemberErrors.every((e) => Object.keys(e).length === 0);
    if (valid && !submitting) {
      setSubmitting(true);
      try {
        await registerUser(
          {
            firstName: account.firstName.trim(),
            middleName: account.middleName.trim(),
            lastName: account.lastName.trim(),
            email: account.email.trim(),
            birthday: account.birthday,
            sex: '',
            contact: account.contact.trim(),
            address: composeAddress(account.streetAddress, account.purok),
            sectors: account.sectors,
            household: members.map((member) => toSavedMember(member)),
          },
          account.password,
        );
        const everyone = [account, ...members].map(({ birthday, sectors }) => ({ birthday, sectors }));
        void countRegistration(account.email.trim(), everyone)
          .then(() => refreshDemographics())
          .catch(() => undefined);
        void navigate(ROUTES.signIn, { replace: true, state: { registered: account.email.trim() } });
      } catch (error) {
        setSubmitError(describeApiError(error));
      } finally {
        setSubmitting(false);
      }
      return;
    }
    // Bring the first problem into view.
    requestAnimationFrame(() => {
      form.querySelector<HTMLElement>('[aria-invalid="true"], .text-danger')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  };

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex w-full flex-col gap-form-row">
      <AuthHeading title="Create your account" subtitle="Fill in your details to register for SINAG" />
      {submitError && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-row-x py-row-y type-subtitle text-danger">
          {submitError}
        </p>
      )}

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
      <div className="flex gap-form-col">
        <TextInput
          label="Street address"
          autoComplete="street-address"
          placeholder="House no., street / sitio"
          value={account.streetAddress}
          onChange={set('streetAddress')}
          error={errors.streetAddress}
          className="flex-2"
        />
        <SelectInput
          label="Purok"
          placeholder="Select purok"
          options={PUROK_OPTIONS.map((p) => ({ value: p, label: p }))}
          value={account.purok}
          onChange={set('purok')}
          error={errors.purok}
          className="flex-1"
        />
      </div>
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
      <NumberInput
        label="Number of household members"
        min={0}
        max={MAX_MEMBERS}
        value={members.length}
        onChange={resize}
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
      <PrimaryButton>{submitting ? 'Creating account…' : 'Create Account'}</PrimaryButton>
      <SwitchLink prompt="Already have an account?" label="Sign In" to={ROUTES.signIn} />
    </form>
  );
}
