import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { fakeSocket } from "./fakeSocket";
import { FleetPage } from "./FleetPage";

test("mostra só a frota da empresa", () => {
  const socket = fakeSocket();
  render(<FleetPage companyId="empresa-1" />);
  socket.emit([
    { vehicleId: "v1", companyId: "empresa-1", status: "aberto" },
    { vehicleId: "v2", companyId: "empresa-2", status: "aberto" },
  ]);
  expect(screen.queryByText(/v1/)).not.toBeNull();
  expect(screen.queryByText(/v2/)).toBeNull();
});
