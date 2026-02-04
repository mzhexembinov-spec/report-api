const express = require("express");
const cors = require("cors");
const { Firestore } = require("@google-cloud/firestore");

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const db = new Firestore();

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/reports", async (req, res) => {
  try {
    const snap = await db.collection("reports").get();
    res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list reports" });
  }
});

app.post("/api/reports/:weekId/directions/:directionKey", async (req, res) => {
  try {
    const { weekId, directionKey } = req.params;

    await db.collection("reports").doc(weekId).set(
      { weekId, updatedAt: new Date(), createdAt: new Date() },
      { merge: true }
    );

    await db.collection("reports").doc(weekId)
      .collection("directions").doc(directionKey)
      .set({ ...req.body, updatedAt: new Date() }, { merge: true });

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to save direction" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("report-api listening on", port));
