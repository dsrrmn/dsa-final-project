import cloudIcon from '../../../../assets/weather/cloud.svg';
import partlyIcon from '../../../../assets/weather/partly.svg';
import rainIcon from '../../../../assets/weather/rain.svg';
import sunIcon from '../../../../assets/weather/sun.svg';
import type { ForecastIcon } from '../../../../types/dashboard';

const ICONS: Record<ForecastIcon, string> = { rain: rainIcon, cloud: cloudIcon, partly: partlyIcon, sun: sunIcon };

interface ForecastIconImageProps {
  icon: ForecastIcon;
  className: string;
}

export function ForecastIconImage({ icon, className }: ForecastIconImageProps) {
  return <img src={ICONS[icon]} alt="" className={`shrink-0 ${className}`} />;
}
