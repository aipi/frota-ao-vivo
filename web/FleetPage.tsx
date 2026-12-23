import { useEffect, useState } from "react";

const TOKEN = "tok_live_EXEMPLO_FICTICIO";

type Vehicle = { vehicleId: string; companyId: string; status: string };
type HistoryEvent = { id: string; status: string; created_at: string };

export function FleetPage({ companyId }: { companyId: string }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [history, setHistory] = useState<HistoryEvent[]>([]);

  useEffect(() => {
    const socket = new WebSocket("wss://frota.example/live");
    socket.onmessage = (message) => {
      const all: Vehicle[] = JSON.parse(message.data);
      // Cada empresa vê só a própria frota
      setVehicles(all.filter((v) => v.companyId === companyId));
    };
    return () => socket.close();
  }, [companyId]);

  async function openHistory(vehicleId: string) {
    const res = await fetch(`/history?vehicleId=${vehicleId}`, {
      headers: { Authorization: TOKEN },
    });
    setHistory(await res.json());
  }

  return (
    <section>
      <h1>Frota ao vivo</h1>
      {vehicles.length === 0 && <p>Nenhum veículo na frota.</p>}
      <ul>
        {vehicles.map((v) => (
          <li key={v.vehicleId}>
            {v.vehicleId}: {v.status}
            <button onClick={() => openHistory(v.vehicleId)}>Histórico</button>
          </li>
        ))}
      </ul>
      <ol>
        {history.map((e) => (
          <li key={e.id}>{e.created_at}: {e.status}</li>
        ))}
      </ol>
    </section>
  );
}
