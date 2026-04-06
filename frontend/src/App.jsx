import { useState, useEffect } from "react";
import { fetchAQI, fetchWeather } from "./api/airlyze";
import TabNav from "./components/TabNav";
import AQISection from "./components/AQISection";
import ClimateSection from "./components/ClimateSection";
import HealthAISection from "./components/HealthAISection";
import AlertSystem from "./components/AlertSystem";
import CityComparison from "./components/CityComparison";

export default function App() {
  const [activeTab, setActiveTab] = useState("AQI");
  const [city, setCity] = useState("Mumbai");
  const [inputCity, setInputCity] = useState("Mumbai");
  const [aqiData, setAqiData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadData = async (targetCity) => {
    setLoading(true);
    try {
      const [aqiRes, weatherRes] = await Promise.all([
        fetchAQI(targetCity),
        fetchWeather(targetCity),
      ]);
      setAqiData(aqiRes.data.data);
      setWeatherData(weatherRes.data.data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(city);
    const interval = setInterval(() => loadData(city), 30000);
    return () => clearInterval(interval);
  }, [city]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputCity.trim()) setCity(inputCity.trim());
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur bg-gray-950/80 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-sm">🌿</div>
            <h1 className="text-xl font-bold">Airlyze</h1>
            <span className="text-gray-500 text-sm hidden sm:block">Smart Environmental Intelligence</span>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={inputCity}
              onChange={(e) => setInputCity(e.target.value)}
              placeholder="Enter city..."
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 w-36"
            />
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-400 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
            >
              Search
            </button>
          </form>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* City + last updated */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">{city}</h2>
            {lastUpdated && <p className="text-gray-500 text-sm">Last updated: {lastUpdated}</p>}
          </div>
          <button
            onClick={() => loadData(city)}
            className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition"
          >
            🔄 Refresh
          </button>
        </div>

        <TabNav active={activeTab} setActive={setActiveTab} />

{/* Alert System — always visible */}
<div className="mb-6">
  <AlertSystem aqiData={aqiData} />
</div>

{activeTab === "AQI" && <AQISection data={aqiData} loading={loading} />}

        {activeTab === "AQI" && <AQISection data={aqiData} loading={loading} />}
        {activeTab === "Climate" && <ClimateSection data={weatherData} loading={loading} />}
        {activeTab === "Health AI" && (
          <HealthAISection aqiData={aqiData} weatherData={weatherData} loading={loading} />
        )}
        {activeTab === "Compare" && <CityComparison />}
      </main>

      {/* Footer */}
      <footer className="text-center text-gray-600 text-xs py-6">
        Airlyze © 2026 · Data from OpenWeather · Updates every 30s
      </footer>
    </div>
  );
}