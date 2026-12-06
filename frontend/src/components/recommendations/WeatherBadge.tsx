import { WeatherSnapshot } from "@/types/recommendations";
import { CloudRain, Sun, Cloud, Snowflake, Wind } from "lucide-react";

export function WeatherBadge({ weather }: { weather: WeatherSnapshot | null }) {
  if (!weather || !weather.weather_used) return null;

  const getWeatherIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes("rain") || c.includes("drizzle")) return <CloudRain className="w-3.5 h-3.5" />;
    if (c.includes("snow") || c.includes("ice")) return <Snowflake className="w-3.5 h-3.5" />;
    if (c.includes("cloud") || c.includes("overcast")) return <Cloud className="w-3.5 h-3.5" />;
    if (c.includes("clear") || c.includes("sun")) return <Sun className="w-3.5 h-3.5" />;
    if (c.includes("wind")) return <Wind className="w-3.5 h-3.5" />;
    return <Sun className="w-3.5 h-3.5" />;
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 px-3 py-1.5 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] font-medium text-[#4A4741]">
      <span className="text-[#101010] flex items-center gap-1.5 font-semibold">
        {getWeatherIcon(weather.condition || "")}
        {weather.temperature_celsius}°C
      </span>
      <span className="w-1 h-1 rounded-full bg-[#8A8781]" />
      <span>{weather.condition}</span>
      {weather.city && (
        <>
          <span className="w-1 h-1 rounded-full bg-[#8A8781]" />
          <span>{weather.city}</span>
        </>
      )}
    </div>
  );
}
