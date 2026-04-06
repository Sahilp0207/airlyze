function calculateRisk(aqi, temperature, humidity) {
  let score = 0;
  score += aqi * 15;
  if (temperature > 35) score += 20;
  else if (temperature > 30) score += 10;
  if (humidity > 80) score += 15;
  else if (humidity > 60) score += 5;
  const capped = Math.min(score, 100);
  let level, color;
  if (capped < 25) { level = "Low"; color = "green"; }
  else if (capped < 50) { level = "Moderate"; color = "yellow"; }
  else if (capped < 75) { level = "High"; color = "orange"; }
  else { level = "Critical"; color = "red"; }
  return { score: capped, level, color };
}

function getAdvice(aqi, temperature, humidity) {
  return {
    mask: aqi >= 3 ? "😷 Wear a mask outdoors — air quality is poor." : "✅ No mask needed today.",
    outdoor: aqi >= 4 ? "🚫 Avoid outdoor activities." : aqi === 3 ? "⚠️ Limit prolonged outdoor exposure." : "✅ Safe for outdoor activities.",
    hydration: temperature > 32 || humidity > 70 ? "💧 Drink extra water — heat and humidity are high." : "✅ Normal hydration is sufficient.",
  };
}

export default function HealthAISection({ aqiData, weatherData, loading }) {
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-purple-500"></div>
    </div>
  );
  if (!aqiData || !weatherData) return null;

  const { aqi } = aqiData;
  const { temperature, humidity } = weatherData.current;
  const risk = calculateRisk(aqi, temperature, humidity);
  const advice = getAdvice(aqi, temperature, humidity);

  const colorMap = {
    green: { bar: "bg-green-500", text: "text-green-400", bg: "from-green-500/20 to-emerald-500/10" },
    yellow: { bar: "bg-yellow-400", text: "text-yellow-400", bg: "from-yellow-500/20 to-amber-500/10" },
    orange: { bar: "bg-orange-500", text: "text-orange-400", bg: "from-orange-500/20 to-red-500/10" },
    red: { bar: "bg-red-500", text: "text-red-400", bg: "from-red-500/20 to-red-900/10" },
  };
  const c = colorMap[risk.color];

  return (
    <div className="space-y-6">
      {/* Risk Card */}
      <div className={`bg-gradient-to-br ${c.bg} border border-white/10 rounded-3xl p-8`}>
        <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">Health Risk Level</p>
        <div className="flex items-end gap-4 mb-6">
          <h2 className={`text-6xl font-black ${c.text}`}>{risk.level}</h2>
          <p className="text-gray-400 text-lg mb-2">{risk.score}/100</p>
        </div>
        {/* Risk Meter */}
        <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
          <div
            className={`h-4 rounded-full transition-all duration-1000 ${c.bar}`}
            style={{ width: `${risk.score}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Low</span><span>Moderate</span><span>High</span><span>Critical</span>
        </div>
      </div>

      {/* Input Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "AQI", value: aqi, icon: "🌫️" },
          { label: "Temperature", value: `${temperature}°C`, icon: "🌡️" },
          { label: "Humidity", value: `${humidity}%`, icon: "💧" },
        ].map((item) => (
          <div key={item.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">{item.icon}</div>
            <p className="text-white font-bold text-xl">{item.value}</p>
            <p className="text-gray-500 text-xs">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Health Advice */}
      <div>
        <h3 className="text-gray-400 text-sm uppercase tracking-widest mb-4">AI Health Advice</h3>
        <div className="space-y-3">
          {Object.values(advice).map((tip, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <p className="text-white text-sm">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}