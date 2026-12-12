
export interface WeatherDailyForecast {
  dateEpoch: number;
  highC: number;
  lowC: number;
  rainChancePercent: number;
  uvIndex: number | null;
  description: string;
  weatherId: number;
}

export interface WeatherReport {
  location: string;
  timezoneOffsetSeconds: number;
  fetchedAtEpoch: number;
  current: {
    observedAtEpoch: number;
    temperatureC: number;
    feelsLikeC: number;
    windKph: number;
    humidityPercent: number;
    rainfallMm: number;
    description: string;
    weatherId: number;
  };
  today: WeatherDailyForecast;
  forecast: WeatherDailyForecast[];
}

