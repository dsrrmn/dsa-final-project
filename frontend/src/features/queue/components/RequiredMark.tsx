import asteriskIcon from '../../../assets/queue/asterisk.svg';

/** Red asterisk after a required label in the Request popup. */
export function RequiredMark() {
  return <img src={asteriskIcon} alt="(required)" className="ml-1.5 inline size-2 align-super" />;
}
