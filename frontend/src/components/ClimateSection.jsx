export default function ClimateSection({ data, loading }) {
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
    </div>
  );
  if (!data) return null;

  const { current, forecast, city } = data;

  return (
    <div className="space-y-6">
      {/* Current Weather Hero */}
      <div className="bg-gradient-to-br from-blue-500 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm uppercase tracking-widest mb-1">Current Weather</p>
            <h2 className="text-8xl font-black mb-2">{current.temperature}°</h2>
            <p className="capitalize text-white/80 text-lg">{current.description}</p>
            <p className="text-white/60 text-sm mt-1">{city}</p>
          </div>
          <div className="text-right space-y-3">
            <img
              src={`https://openweathermap.org/img/wn/${current.icon}@2x.png`}
              alt="weather icon"
              className="w-20 h-20 ml-auto"
            />
            <div className="text-sm text-white/70 space-y-1">
              <p>Feels like {current.feelsLike}°C</p>
              <p>Humidity {current.humidity}%</p>
              <p>Wind {current.windSpeed} m/s</p>
              <p>Pressure {current.pressure} hPa</p>
            </div>
          </div>
        </div>
      </div>

      {/* 24-Hour Forecast */}
      <div>
        <h3 className="text-gray-400 text-sm uppercase tracking-widest mb-4">24-Hour Forecast</h3>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {forecast.map((f, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center hover:bg-white/10 transition">
              <p className="text-gray-400 text-xs mb-2">
                {new Date(f.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
              <img
                src={`https://openweathermap.org/img/wn/${f.icon}.png`}
                alt="icon"
                className="w-8 h-8 mx-auto"
              />
              <p className="text-white font-bold text-sm">{f.temperature}°</p>
              <p className="text-gray-500 text-xs">{f.humidity}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}