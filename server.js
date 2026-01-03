const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(cors({ origin: "*" }));
app.use(express.json());

/* ---------- ENV + PORT ---------- */
const PORT = process.env.PORT || 5000;

/* ---------- SUPABASE CLIENT ---------- */
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/* ---------- ROOT ROUTE (OPTIONAL BUT CLEAN) ---------- */
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

/* ---------- GET COURTS + SLOTS ---------- */
app.get("/courts", async (req, res) => {
  const { data, error } = await supabase
    .from("courts")
    .select("*, slots(*)");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

/* ---------- BOOK A SLOT ---------- */
app.post("/book", async (req, res) => {
  const {
    slotId,
    date,
    time,
    customerName,
    customerEmail,
    customerPhone,
  } = req.body;

  if (!slotId || !date || !time) {
    return res.status(400).json({
      message: "slotId, date and time are required",
    });
  }

  // 1️⃣ Insert booking
  const { error: bookingError } = await supabase
    .from("bookings")
    .insert({
      slot_id: slotId,
      date,
      time,
      customer_name: customerName || null,
      customer_email: customerEmail || null,
      customer_phone: customerPhone || null,
    });

  if (bookingError) {
    return res.status(500).json({ error: bookingError.message });
  }

  // 2️⃣ Mark slot unavailable
  await supabase
    .from("slots")
    .update({ available: false })
    .eq("id", slotId);

  res.json({ success: true });
});

/* ---------- START SERVER ---------- */
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
