const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const supabase = createClient(
  "https://nglqumdviscqcaghncro.supabase.co",
  "sb_publishable_TjQK27foJg9_EsA_vngmBg_2o-bQdpJ"
);

// Get courts + slots
app.get("/courts", async (req, res) => {
  const { data, error } = await supabase
    .from("courts")
    .select("*, slots(*)");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

// Book slot
app.post("/book", async (req, res) => {
  const { slotId } = req.body;

  await supabase
    .from("slots")
    .update({ available: false })
    .eq("id", slotId);

  await supabase
    .from("bookings")
    .insert({ slot_id: slotId });

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log("Backend running on port", PORT);
});
