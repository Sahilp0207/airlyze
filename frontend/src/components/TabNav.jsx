const tabs = ["AQI", "Climate", "Health AI", "Compare"];

export default function TabNav({ active, setActive }) {
  return (
    <div className="flex gap-2 mb-8">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActive(tab)}
          className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${
            active === tab
              ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
              : "bg-white/10 text-gray-400 hover:bg-white/20"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}