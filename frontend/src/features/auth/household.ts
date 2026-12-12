import { isSenior } from './age';
import type { VulnerableSector } from './components/AuthFields';
import { disabilityErrors } from './disability';
import { isPhMobile } from './validation';

export interface HouseholdMember {
  /** Stable React key, so removing members from the end keeps what was typed in the others. */
  key: string;
  firstName: string;
  middleName: string;
  lastName: string;
  relationship: string;
  birthday: string;
  /** FEMALE or MALE. */
  sex: string;
  contact: string;
  /** Only PWD and Pregnant are ticked; Child and Senior come from the birthday. */
  sectors: VulnerableSector[];
  disabilityType: string;
  disabilityOther: string;
  idFile: File | null;
}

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
  disabilityType: '',
  disabilityOther: '',
  idFile: null,
});

/** The ID a member must show, or null: a PWD ID for a person with a disability, a Senior Citizen ID for 60 and over. */
export const requiredMemberId = (member: Pick<HouseholdMember, 'sectors' | 'birthday'>): 'PWD ID' | 'Senior Citizen ID' | null =>
  member.sectors.includes('pwd') ? 'PWD ID' : isSenior(member.birthday) ? 'Senior Citizen ID' : null;

/** `savedIdName` is the ID already on file (Edit Profile), which satisfies the requirement. */
export function memberErrors(member: HouseholdMember, savedIdName?: string): MemberErrors {
  const errors: MemberErrors = {};
  if (!member.firstName.trim()) errors.firstName = 'Required.';
  if (!member.lastName.trim()) errors.lastName = 'Required.';
  if (!member.relationship) errors.relationship = 'Required.';
  if (!member.birthday) errors.birthday = 'Required.';
  if (!member.sex) errors.sex = 'Required.';
  if (member.contact.trim() && !isPhMobile(member.contact)) errors.contact = 'Use a PH mobile number, e.g. 0912 345 6789.';
  Object.assign(errors, disabilityErrors(member.sectors.includes('pwd'), member.disabilityType, member.disabilityOther));
  const id = requiredMemberId(member);
  if (id && !member.idFile && !savedIdName) errors.idFile = `Upload the ${id}.`;
  return errors;
}
