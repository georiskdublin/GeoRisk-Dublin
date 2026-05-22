import React, { useEffect, useState } from 'react';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=53.3498&longitude=-6.2603&current=weather_code,wind_speed_10m';

const WEATHER_VIDEO = {
  rain: '/videos/rain.mp4',
  sun: '/videos/14684039_3840_2160_30fps.mp4',
  cloud: '/videos/5629404-hd_1920_1080_30fps.mp4',
  wind: '/videos/3755023-uhd_3840_2160_25fps.mp4',
  storm: '/videos/13205825-hd_1920_1080_25fps.mp4',
  default: '/videos/rain.mp4',
};

function getOverlayType(weatherCode, windSpeed) {
  if (Number(windSpeed) >= 35) return 'wind';
  if (weatherCode === 0) return 'sun';
  if ([1, 2, 3, 45, 48].includes(weatherCode)) return 'cloud';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) {
    return 'rain';
  }
  if ([95, 96, 99].includes(weatherCode)) return 'storm';
  return 'default';
}

function getWeatherLabel(overlayType) {
  const labels = {
    rain: 'Live rain overlay',
    sun: 'Live clear weather overlay',
    cloud: 'Live cloud overlay',
    wind: 'Live wind overlay',
    storm: 'Live storm overlay',
    default: 'Live weather overlay',
  };
  return labels[overlayType] || labels.default;
}

export default function WeatherOverlay() {
  const [overlayType, setOverlayType] = useState('cloud');
  const [weatherLabel, setWeatherLabel] = useState('Live weather overlay');

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const response = await fetch(WEATHER_URL);
        if (!response.ok) throw new Error('Weather request failed');
        const data = await response.json();
        if (cancelled) return;

        const nextType = getOverlayType(
          data?.current?.weather_code,
          data?.current?.wind_speed_10m,
        );
        setOverlayType(nextType);
        setWeatherLabel(getWeatherLabel(nextType));
      } catch {
        if (cancelled) return;
        setOverlayType('cloud');
        setWeatherLabel('Weather overlay unavailable');
      }
    }

    loadWeather();

    return () => {
      cancelled = true;
    };
  }, []);

  const videoSrc = WEATHER_VIDEO[overlayType] || WEATHER_VIDEO.default;
  const isRain = overlayType === 'rain' || overlayType === 'storm';
  const isCloud = overlayType === 'cloud';
  const isWind = overlayType === 'wind';

  return (
    <>
      <video
        key={videoSrc}
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 z-0 h-full w-full object-cover opacity-80 pointer-events-none"
        aria-label={weatherLabel}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {isRain && (
        <div className="fixed inset-0 z-[1] overflow-hidden opacity-60 pointer-events-none">
          {Array.from({ length: 120 }).map((_, index) => (
            <span
              key={index}
              className="absolute top-[-120px] w-[1px] rounded-full bg-white/20 animate-[rainfall_1.4s_linear_infinite]"
              style={{
                left: `${(index * 37) % 100}%`,
                height: `${32 + (index % 5) * 12}px`,
                animationDelay: `${(index % 20) * 0.08}s`,
                animationDuration: `${0.9 + (index % 7) * 0.12}s`,
              }}
            />
          ))}
        </div>
      )}

      {isCloud && (
        <div className="fixed inset-0 z-[1] overflow-hidden opacity-50 pointer-events-none">
          <div className="absolute -left-1/4 top-10 h-80 w-[70vw] rounded-full bg-white/10 blur-3xl animate-[cloudDrift_22s_linear_infinite]" />
          <div className="absolute -left-1/3 top-1/3 h-96 w-[80vw] rounded-full bg-cyan-100/10 blur-3xl animate-[cloudDrift_30s_linear_infinite]" />
          <div className="absolute -left-1/2 bottom-20 h-72 w-[65vw] rounded-full bg-violet-100/10 blur-3xl animate-[cloudDrift_26s_linear_infinite]" />
        </div>
      )}

      {isWind && (
        <div className="fixed inset-0 z-[1] overflow-hidden opacity-70 pointer-events-none">
          {Array.from({ length: 36 }).map((_, index) => (
            <div
              key={index}
              className="absolute h-[2px] rounded-full bg-cyan-200/30 blur-[1px] animate-[windSweep_4s_linear_infinite]"
              style={{
                top: `${(index * 3) % 100}%`,
                width: `${120 + (index % 5) * 80}px`,
                animationDelay: `${(index % 12) * 0.3}s`,
                opacity: 0.15 + (index % 5) * 0.08,
              }}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes rainfall {
          0% { transform: translateY(-120px); opacity: 0; }
          8% { opacity: 1; }
          100% { transform: translateY(120vh); opacity: 0; }
        }

        @keyframes cloudDrift {
          0% { transform: translateX(-10vw); }
          100% { transform: translateX(140vw); }
        }

        @keyframes windSweep {
          0% { transform: translateX(-20vw); }
          100% { transform: translateX(140vw); }
        }
      `}</style>
    </>
  );
}
