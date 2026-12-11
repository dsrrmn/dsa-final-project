import { useWeather } from '../../../../features/dashboard/weatherStore';
import { useScrollToTop } from '../../../useScrollToTop';
import { MobileForecastSection } from './MobileForecastSection';
import { MobileTodayBand } from './MobileTodayBand';

interface MobileWeatherPageProps {
  onBack: () => void;
}

/** Weather details (Figma 1710:14946), opened from the dashboard weather card. */
export function MobileWeatherPage({ onBack }: MobileWeatherPageProps) {
  useScrollToTop();
  const { conditions, source } = useWeather();
  return (
    <div className="flex flex-1 flex-col bg-paper">
      <MobileTodayBand conditions={conditions} onBack={onBack} live={source !== 'sample'} />
      <MobileForecastSection />
    </div>
  );
}
