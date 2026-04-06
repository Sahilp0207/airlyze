import { useEffect, useState, useRef } from "react";

const DEFAULT_THRESHOLD = 3;

const AQI_INFO = {
  1: { label: "Good", color: "green" },
  2: { label: "Fair", color: "yellow" },
  3: { label: "Moderate", color: "orange" },
  4: { label: "Poor", color: "red" },
  5: { label: "Very Poor", color: "purple" },
};

export default function AlertSystem({ aqiData }) {
  const [threshold, setThreshold] = useState(() => {
    return parseInt(localStorage.getItem("aqi_threshold") || DEFAULT_THRESHOLD);
  });
  const [showSettings, setShowSettings] = useState(false);
  const [alertLog, setAlertLog] = useState([]);
  const [dismissed, setDismissed] = useState(false);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "denied"
  );
  const lastAlertedAqi = useRef(null);

  // Save threshold to localStorage
  const saveThreshold = (val) => {
    setThreshold(val);
    localStorage.setItem("aqi_threshold", val);
    setDismissed(false);
  };

  // Request browser notification permission
  const requestPermission = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
  };

  // Fire browser notification
  const fireNotification = (aqi, label, city) => {
    if (notifPermission === "granted") {
      new Notification("⚠️ Airlyze Air Quality Alert", {
        body: `AQI in ${city} is ${aqi} (${label}) — above your threshold of ${threshold}`,
        icon: "/favicon.ico",
      });
    }
  };

  // Watch AQI changes
  useEffect(() => {
    if (!aqiData) return;
    const { aqi, aqiLabel, city } = aqiData;

    if (aqi >= threshold && lastAlertedAqi.current !== aqi) {
      lastAlertedAqi.current = aqi;
      setDismissed(false);

      // Add to log
      const newAlert = {
        id: Date.now(),
        city,
        aqi,
        label: aqiLabel,
        time: new Date().toLocaleTimeString(),
        threshold,
      };
      setAlertLog((prev) => [newAlert, ...prev].slice(0, 5));

      // Fire browser notification
      fireNotification(aqi, aqiLabel, city);
    }

    if (aqi < threshold) {
      lastAlertedAqi.current = null;
      setDismissed(false);
    }
  }, [aqiData, threshold]);

  const isAlert = aqiData && aqiData.aqi >= threshold && !dismissed;

  const colorMap = {
    green:  { banner: "bg-green-500/20 border-green-500/40",  text: "text-green-400",  btn: "bg-green-500" },
    yellow: { banner: "bg-yellow-500/20 border-yellow-500/40", text: "text-yellow-400", btn: "bg-yellow-500" },
    orange: { banner: "bg-orange-500/20 border-orange-500/40", text: "text-orange-400", btn: "bg-orange-500" },
    red:    { banner: "bg-red-500/20 border-red-500/40",       text: "text-red-400",    btn: "bg-red-500"    },
    purple: { banner: "bg-purple-500/20 border-purple-500/40", text: "text-purple-400", btn: "bg-purple-500" },
  };

  const currentColor = aqiData
    ? colorMap[AQI_INFO[aqiData.aqi]?.color || "orange"]
    : colorMap.orange;

  return (
    <div className="space-y-3">
      {/* Alert Banner */}
      {isAlert && (
        <div className={`border rounded-2xl p-4 flex items-start justify-between gap-4 animate-pulse ${currentColor.banner}`}>
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className={`font-bold text-sm ${currentColor.text}`}>
                Air Quality Alert — {aqiData.city}
              </p>
              <p className="text-gray-300 text-sm mt-0.5">
                AQI is <strong>{aqiData.aqi}</strong> ({aqiData.aqiLabel}) —
                above your threshold of <strong>{threshold}</strong>
              </p>
              <p className="text-gray-500 text-xs mt-1">
                {AQI_INFO[aqiData.aqi]?.label === "Poor"
                  ? "Consider wearing a mask and staying indoors."
                  : AQI_INFO[aqiData.aqi]?.label === "Very Poor"
                  ? "Avoid all outdoor activities. Stay indoors."
                  : "Limit prolonged outdoor exposure."}
              </p>
            </div>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="text-gray-500 hover:text-white text-lg leading-none mt-0.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-lg">🔔</span>
          <div>
            <p className="text-white text-sm font-semibold">Alert System</p>
            <p className="text-gray-500 text-xs">
              Threshold: AQI ≥ {threshold} ({AQI_INFO[threshold]?.label})
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {notifPermission !== "granted" && (
            <button
              onClick={requestPermission}
              className="bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs px-3 py-1.5 rounded-xl hover:bg-blue-500/30 transition"
            >
              Enable notifications
            </button>
          )}
          {notifPermission === "granted" && (
            <span className="text-green-400 text-xs flex items-center gap-1">
              ✅ Notifications on
            </span>
          )}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-xl transition"
          >
            ⚙️ Settings
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <h4 className="text-white font-semibold text-sm">Alert Settings</h4>

          <div>
            <p className="text-gray-400 text-xs mb-2">
              Alert me when AQI reaches:
            </p>
            <div className="flex gap-2 flex-wrap">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => saveThreshold(level)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    threshold === level
                      ? "bg-green-500 text-white"
                      : "bg-white/10 text-gray-400 hover:bg-white/20"
                  }`}
                >
                  {level} — {AQI_INFO[level].label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10">
            <p className="text-gray-500 text-xs">
              💡 Recommended: Set to <strong className="text-gray-400">3 (Moderate)</strong> for
              daily monitoring. Set to <strong className="text-gray-400">4 (Poor)</strong> for
              alerts only in serious conditions.
            </p>
          </div>
        </div>
      )}

      {/* Alert History Log */}
      {alertLog.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-white font-semibold text-sm">
              📋 Recent Alerts
            </h4>
            <button
              onClick={() => setAlertLog([])}
              className="text-gray-500 text-xs hover:text-gray-300 transition"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {alertLog.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between text-sm border border-white/5 rounded-xl px-4 py-2 bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">⚠️</span>
                  <div>
                    <p className="text-white text-xs font-semibold">
                      {alert.city} — AQI {alert.aqi} ({alert.label})
                    </p>
                    <p className="text-gray-500 text-xs">
                      Threshold was {alert.threshold}
                    </p>
                  </div>
                </div>
                <span className="text-gray-600 text-xs">{alert.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}