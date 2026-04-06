import { useState } from "react";
import { fetchAQI, fetchWeather } from "../api/airlyze";

const AQI_COLORS = {
  1: { bg: "from-green-500 to-emerald-600", text: "text-green-400", label: "Good" },
  2: { bg: "from-yellow-400 to-amber-500", text: "text-yellow-400", label: "Fair" },
  3: { bg: "from-orange-400 to-orange-600", text: "text-orange-400", label: "Moderate" },
  4: { bg: "from-red-500 to-red-700", text: "text-red-400", label: "Poor" },
  5: { bg: "from-purple-600 to-purple-900", text: "text-purple-400", label: "Very Poor" },
};

function calculateRisk(aqi, temperature, humidity) {
  let score = 0;
  score += aqi * 15;
  if (temperature > 35) score += 20;
  else if (temperature > 30) score += 10;
  if (humidity > 80) score += 15;
  else if (humidity > 60) score += 5;
  return Math.min(score, 100);
}

function CityCard({ data, loading, error }) {
  if (loading) return (
    <div className="flex-1 flex items-center justify-center h-64 bg-white/5 border border-white/10 rounded-3xl">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-green-500"></div>
    </div>
  );

  if (error) return (
    <div className="flex-1 flex items-center justify-center h-64 bg-white/5 border border-red-500/20 rounded-3xl">
      <div className="text-center">
        <p className="text-4xl mb-2">❌</p>
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="flex-1 flex items-center justify-center h-64 bg-white/5 border border-white/10 rounded-3xl border-dashed">
      <p className="text-gray-600 text-sm">Enter a city to compare</p>
    </div>
  );

  const { aqi, aqiLabel, city, pm2_5, pm10 } = data.aqi;
  const { temperature, humidity, description, feelsLike } = data.weather.current;
  const colors = AQI_COLORS[aqi] || AQI_COLORS[3];
  const risk = calculateRisk(aqi, temperature, humidity);

  const riskColor =
    risk < 25 ? "bg-green-500" :
    risk < 50 ? "bg-yellow-400" :
    risk < 75 ? "bg-orange-500" : "bg-red-500";

  const riskLabel =
    risk < 25 ? "Low" :
    risk < 50 ? "Moderate" :
    risk < 75 ? "High" : "Critical";

  return (
    <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
      {/* AQI Hero */}
      <div className={`bg-gradient-to-br ${colors.bg} p-6`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-widest mb-1">
              {city}
            </p>
            <h2 className="text-6xl font-black text-white">{aqi}</h2>
            <span className="bg-white/20 px-3 py-0.5 rounded-full text-xs text-white font-semibold">
              {aqiLabel}
            </span>
          </div>
          <div className="text-5xl">
            {aqi <= 2 ? "😊" : aqi === 3 ? "😐" : aqi === 4 ? "😷" : "☠️"}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="p-5 space-y-4">
        {/* Climate */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-2xl p-3 text-center">
            <p className="text-gray-400 text-xs mb-1">🌡️ Temperature</p>
            <p className="text-white font-bold text-xl">{temperature}°C</p>
            <p className="text-gray-500 text-xs">Feels {feelsLike}°C</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 text-center">
            <p className="text-gray-400 text-xs mb-1">💧 Humidity</p>
            <p className="text-white font-bold text-xl">{humidity}%</p>
            <p className="text-gray-500 text-xs capitalize">{description}</p>
          </div>
        </div>

        {/* Pollutants */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-2xl p-3 text-center">
            <p className="text-gray-400 text-xs mb-1">PM2.5</p>
            <p className="text-white font-bold text-lg">{pm2_5?.toFixed(1)}</p>
            <p className="text-gray-500 text-xs">μg/m³</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 text-center">
            <p className="text-gray-400 text-xs mb-1">PM10</p>
            <p className="text-white font-bold text-lg">{pm10?.toFixed(1)}</p>
            <p className="text-gray-500 text-xs">μg/m³</p>
          </div>
        </div>

        {/* Health Risk */}
        <div className="bg-white/5 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <p className="text-gray-400 text-xs">Health Risk</p>
            <p className="text-white text-xs font-bold">{riskLabel} ({risk}/100)</p>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-700 ${riskColor}`}
              style={{ width: `${risk}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function WinnerBadge({ label, winner, cities }) {
  if (!winner || winner === "tie") return (
    <div className="text-center py-1">
      <span className="bg-white/10 text-gray-400 text-xs px-3 py-1 rounded-full">
        🤝 {label}: Tie
      </span>
    </div>
  );
  return (
    <div className="text-center py-1">
      <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full border border-green-500/30">
        🏆 Better {label}: <strong>{cities[winner]}</strong>
      </span>
    </div>
  );
}

export default function CityComparison() {
  const [cityA, setCityA] = useState("");
  const [cityB, setCityB] = useState("");
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [errorA, setErrorA] = useState(null);
  const [errorB, setErrorB] = useState(null);

  const loadCity = async (city, side) => {
    const setLoading = side === "A" ? setLoadingA : setLoadingB;
    const setData = side === "A" ? setDataA : setDataB;
    const setError = side === "A" ? setErrorA : setErrorB;

    setLoading(true);
    setError(null);
    try {
      const [aqiRes, weatherRes] = await Promise.all([
        fetchAQI(city),
        fetchWeather(city),
      ]);
      setData({
        aqi: aqiRes.data.data,
        weather: weatherRes.data.data,
      });
    } catch (err) {
      setError(`Could not load "${city}". Try another city.`);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e, side) => {
    e.preventDefault();
    const city = side === "A" ? cityA : cityB;
    if (city.trim()) loadCity(city.trim(), side);
  };

  // Comparison winners
  const cities = {
    A: dataA?.aqi?.city || "City A",
    B: dataB?.aqi?.city || "City B",
  };

  const getWinner = (valA, valB, lowerIsBetter = true) => {
    if (!dataA || !dataB) return null;
    if (valA === valB) return "tie";
    if (lowerIsBetter) return valA < valB ? "A" : "B";
    return valA > valB ? "A" : "B";
  };

  const riskA = dataA ? calculateRisk(dataA.aqi.aqi, dataA.weather.current.temperature, dataA.weather.current.humidity) : null;
  const riskB = dataB ? calculateRisk(dataB.aqi.aqi, dataB.weather.current.temperature, dataB.weather.current.humidity) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-white text-xl font-bold mb-1">🏙️ City Comparison</h2>
        <p className="text-gray-500 text-sm">Compare air quality and climate between two cities</p>
      </div>

      {/* Search inputs */}
      <div className="grid grid-cols-2 gap-4">
        {["A", "B"].map((side) => (
          <form
            key={side}
            onSubmit={(e) => handleSearch(e, side)}
            className="flex gap-2"
          >
            <input
              type="text"
              value={side === "A" ? cityA : cityB}
              onChange={(e) =>
                side === "A" ? setCityA(e.target.value) : setCityB(e.target.value)
              }
              placeholder={side === "A" ? "City 1 (e.g. Mumbai)" : "City 2 (e.g. Delhi)"}
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-400 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
            >
              Go
            </button>
          </form>
        ))}
      </div>

      {/* City Cards */}
      <div className="flex gap-4">
        <CityCard data={dataA} loading={loadingA} error={errorA} />

        {/* VS divider */}
        <div className="flex flex-col items-center justify-center gap-2 min-w-[32px]">
          <div className="flex-1 w-px bg-white/10" />
          <span className="text-gray-500 text-xs font-bold">VS</span>
          <div className="flex-1 w-px bg-white/10" />
        </div>

        <CityCard data={dataB} loading={loadingB} error={errorB} />
      </div>

      {/* Comparison summary */}
      {dataA && dataB && (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 space-y-3">
          <h3 className="text-white font-semibold text-sm text-center mb-4">
            📊 Comparison Summary
          </h3>
          <WinnerBadge
            label="Air Quality (lower AQI)"
            winner={getWinner(dataA.aqi.aqi, dataB.aqi.aqi, true)}
            cities={cities}
          />
          <WinnerBadge
            label="Temperature"
            winner={getWinner(dataA.weather.current.temperature, dataB.weather.current.temperature, true)}
            cities={cities}
          />
          <WinnerBadge
            label="Humidity"
            winner={getWinner(dataA.weather.current.humidity, dataB.weather.current.humidity, true)}
            cities={cities}
          />
          <WinnerBadge
            label="Health Risk (lower score)"
            winner={getWinner(riskA, riskB, true)}
            cities={cities}
          />

          {/* Overall winner */}
          {(() => {
            const scoreA = [
              dataA.aqi.aqi < dataB.aqi.aqi,
              dataA.weather.current.temperature < dataB.weather.current.temperature,
              dataA.weather.current.humidity < dataB.weather.current.humidity,
              riskA < riskB,
            ].filter(Boolean).length;

            const scoreB = 4 - scoreA;
            const overall = scoreA > scoreB ? cities.A : scoreB > scoreA ? cities.B : "Tie";

            return (
              <div className="mt-4 pt-4 border-t border-white/10 text-center">
                {overall === "Tie" ? (
                  <p className="text-gray-400 text-sm">🤝 Overall: It's a tie!</p>
                ) : (
                  <p className="text-green-400 text-sm font-bold">
                    🏆 Overall better city: <span className="text-white">{overall}</span>
                  </p>
                )}
                <p className="text-gray-600 text-xs mt-1">
                  Based on AQI, temperature, humidity and health risk
                </p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}