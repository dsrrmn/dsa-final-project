import type { VulnerableSector } from './components/AuthFields';
import { isPhMobile } from './validation';

export interface HouseholdMember {
  /** Stable React key, so removing members from the end keeps what was typed in the others. */
  key: string;
  firstName: string;
  /** Optional; asked for on Edit Profile. */
  middleName: string;
  lastName: string;
  relationship: string;
  birthday: string;
  sex: string;
  contact: string;
  sectors: VulnerableSector[];
  idFile: File | null;
}

export const SEXES = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];

export type MemberErrors = Partial<Record<keyof HouseholdMember, string>>;

let nextKey = 0;

export const emptyMember = (): HouseholdMember => ({
  key: `member-${nextKey++}`,
  firstName: '',
  middleName: '',
  lastName: '',
  relationship: '',
  birthday: '',
  sex: '',
  contact: '',
  sectors: [],
  idFile: null,
});

export function memberErrors(member: HouseholdMember): MemberErrors {
  const errors: MemberErrors = {};
  if (!member.firstName.trim()) errors.firstName = 'Required.';
  if (!member.lastName.trim()) errors.lastName = 'Required.';
  if (!member.relationship) errors.relationship = 'Required.';
  if (!member.birthday) errors.birthday = 'Required.';
  if (!member.sex) errors.sex = 'Required.';
  if (member.contact.trim() && !isPhMobile(member.contact)) errors.contact = 'Use a PH mobile number, e.g. 912-345-6789.';
  return errors;
}

/** Sectors that follow from the birthday; Edit Profile works them out instead of asking. */
export const AGE_SECTORS: readonly VulnerableSector[] = ['child', 'senior'];

export const AGE_NOTE = 'Check all that apply. Child and senior citizen are set from the birthday.';

/**
 * The sectors with Child (below 18) and Senior citizen (60+) worked out from the birthday,
 * replacing whatever was ticked for them. Without a birthday, neither is set.
 */
export function withAgeSectors(sectors: readonly VulnerableSector[], birthday: string, today = new Date()): VulnerableSector[] {
  const rest = sectors.filter((sector) => sector !== 'child' && sector !== 'senior');
  const born = birthday ? new Date(`${birthday}T00:00:00`) : null;
  if (!born || Number.isNaN(born.getTime())) return rest;
  let age = today.getFullYear() - born.getFullYear();
  const beforeBirthday =
    today.getMonth() < born.getMonth() || (today.getMonth() === born.getMonth() && today.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  if (age < 18) return ['child', ...rest];
  if (age >= 60) return ['senior', ...rest];
  return rest;
}
