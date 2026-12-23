import { WebSocketServer } from "ws";
import { app, db, server } from "./app.ts";

const live = new WebSocketServer({ server, path: "/live" });

// Envia a frota a cada segundo
live.on("connection", (socket) => {
  const timer = setInterval(() => {
    db.query("SELECT vehicle_id, company_id, status FROM fleet_status")
      .then(({ rows }) => socket.send(JSON.stringify(rows)))
      .catch(console.error);
  }, 1000);
  socket.on("error", console.error);
  socket.on("close", () => clearInterval(timer));
});

app.get("/history", async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT * FROM vehicle_events
       WHERE vehicle_id = '${req.query.vehicleId}' ORDER BY created_at`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("erro interno");
  }
});
