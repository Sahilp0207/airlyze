const supabase = require("../config/db");

const getHistory = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("air_data")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(20);
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error("History Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getHistory };