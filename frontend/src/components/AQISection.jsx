import { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from "recharts";
import { fetchHistory } from "../api/airlyze";

const AQI_COLORS = {
  1: { bg: "from-green-500 to-emerald-600", label: "Good", text: "text-green-400" },
  2: { bg: "from-yellow-400 to-amber-500", label: "Fair", text: "text-yellow-400" },
  3: { bg: "from-orange-400 to-orange-600", label: "Moderate", text: "text-orange-400" },
  4: { bg: "from-red-500 to-red-700", label: "Poor", text: "text-red-400" },
  5: { bg: "from-purple-600 to-purple-900", label: "Very Poor", text: "text-purple-400" },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-white/20 rounded-xl p-3 text-sm shadow-xl">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">
            {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AQISection({ data, loading }) {
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [activeChart, setActiveChart] = useState("aqi");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await fetchHistory();
        const raw = res.data.data;

        // Format for charts — reverse so oldest is first
        const formatted = raw
          .slice()
          .reverse()
          .map((item) => ({
            time: new Date(item.timestamp).toLocaleTimeString([], {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
}),
            date: new Date(item.timestamp).toLocaleDateString([], {
              month: "short",
              day: "numeric",
            }),
            aqi: item.aqi,
            pm2_5: parseFloat(item.pm2_5?.toFixed(1)),
            pm10: parseFloat(item.pm10?.toFixed(1)),
            no2: parseFloat(item.no2?.toFixed(1)),
            o3: parseFloat(item.o3?.toFixed(1)),
            temperature: item.temperature,
            humidity: item.humidity,
            city: item.city,
          }));

        setHistory(formatted);
      } catch (err) {
        console.error("History load error:", err);
      } finally {
        setHistoryLoading(false);
      }
    };

    loadHistory();
  }, [data]); // reload history when new AQI data comes in

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-green-500"></div>
    </div>
  );
  if (!data) return null;

  const colors = AQI_COLORS[data.aqi] || AQI_COLORS[3];
  const pollutants = [
    { name: "PM2.5", value: data.pm2_5, unit: "μg/m³" },
    { name: "PM10", value: data.pm10, unit: "μg/m³" },
    { name: "NO₂", value: data.no2, unit: "μg/m³" },
    { name: "O₃", value: data.o3, unit: "μg/m³" },
    { name: "CO", value: data.co, unit: "μg/m³" },
    { name: "SO₂", value: data.so2, unit: "μg/m³" },
  ];

  const chartTabs = [
    { key: "aqi", label: "AQI Trend" },
    { key: "pollutants", label: "Pollutants" },
    { key: "climate", label: "Temp & Humidity" },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Card */}
      <div className={`bg-gradient-to-br ${colors.bg} rounded-3xl p-8 text-white shadow-2xl`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm font-medium uppercase tracking-widest mb-1">
              Air Quality Index
            </p>
            <h2 className="text-8xl font-black mb-2">{data.aqi}</h2>
            <span className="bg-white/20 backdrop-blur px-4 py-1 rounded-full text-sm font-semibold">
              {data.aqiLabel}
            </span>
          </div>
          <div className="text-right">
            <div className="text-6xl mb-2">
              {data.aqi <= 2 ? "😊" : data.aqi === 3 ? "😐" : data.aqi === 4 ? "😷" : "☠️"}
            </div>
            <p className="text-white/70 text-sm">{data.city}</p>
          </div>
        </div>
      </div>

      {/* Pollutants Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {pollutants.map((p) => (
          <div
            key={p.name}
            className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition"
          >
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{p.name}</p>
            <p className="text-white text-2xl font-bold">{p.value?.toFixed(1)}</p>
            <p className="text-gray-500 text-xs">{p.unit}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white font-semibold text-lg">📈 Historical Data</h3>
          <div className="flex gap-2">
            {chartTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveChart(tab.key)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  activeChart === tab.key
                    ? "bg-green-500 text-white"
                    : "bg-white/10 text-gray-400 hover:bg-white/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {historyLoading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
          </div>
        ) : history.length < 2 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-500">
            <p className="text-4xl mb-3">📊</p>
            <p className="text-sm">Not enough data yet.</p>
            <p className="text-xs mt-1">Refresh a few times to build history!</p>
          </div>
        ) : (
          <>
            {/* AQI Trend Chart */}
            {activeChart === "aqi" && (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="time" tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis domain={[0, 6]} tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="aqi"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fill="url(#aqiGrad)"
                    name="AQI"
                    dot={{ fill: "#22c55e", r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {/* Pollutants Bar Chart */}
            {activeChart === "pollutants" && (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="time" tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", color: "#9ca3af" }}
                  />
                  <Bar dataKey="pm2_5" name="PM2.5" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pm10" name="PM10" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="no2" name="NO₂" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="o3" name="O₃" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {/* Temp & Humidity Chart */}
            {activeChart === "climate" && (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="time" tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "11px", color: "#9ca3af" }} />
                  <Area
                    type="monotone"
                    dataKey="temperature"
                    stroke="#f97316"
                    strokeWidth={2}
                    fill="url(#tempGrad)"
                    name="Temp (°C)"
                    dot={{ fill: "#f97316", r: 3 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="humidity"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#humGrad)"
                    name="Humidity (%)"
                    dot={{ fill: "#3b82f6", r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </>
        )}
      </div>
    </div>
  );
}