import weatherCyclone from '../../assets/info-center/weather-cyclone.jpg';
import weatherRain from '../../assets/info-center/weather-rain.jpg';
import weatherVolcanic from '../../assets/info-center/weather-volcanic.jpg';
import { WEATHER_UPDATES } from '../../data/informationCenter';
import { useNewsSlides, type NewsAdvisory } from '../../services/news';
import type { WeatherUpdateSlide } from '../../types/infoCenter';

/** Label and photo per scraped category; anything else uses the weather photo and its source name. */
const LOOK: Record<string, { label: string; image: string }> = {
  WEATHER: { label: 'Weather Update', image: weatherRain },
  VOLCANO: { label: 'Volcanic Activity', image: weatherVolcanic },
  ADVISORY: { label: 'Tropical Cyclones', image: weatherCyclone },
};

function toSlide(item: NewsAdvisory): WeatherUpdateSlide {
  const look = LOOK[item.category.toUpperCase()] ?? { label: item.source, image: weatherRain };
  return {
    id: item.id,
    label: look.label,
    source: item.source,
    // The scraped summary is the news itself; the title ("Daily Weather") only names the bulletin.
    headline: item.summary?.trim() || item.title,
    image: look.image,
    url: item.url,
  };
}

/** Info Center weather update slides from the scraper (GET /api/news); the built-in slides until then. */
export function useWeatherUpdates(): readonly WeatherUpdateSlide[] {
  return useNewsSlides(toSlide, WEATHER_UPDATES);
}
