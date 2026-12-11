import logo from '../../assets/sidebar/logo.png';

/** SINAG logo and wordmark, shared by the top bar and the menu header (Figma Nav Bar 1713:11127). */
export function MobileBrand() {
  return (
    <div className="absolute inset-y-0 left-4.25 flex items-center gap-1.5">
      <img src={logo} alt="" className="size-mobile-logo max-w-none" />
      <span className="font-brand text-mobile-brand text-white">SINAG</span>
    </div>
  );
}
