import { act } from "@testing-library/react";

type Handler = (message: { data: string }) => void;

// Troca o WebSocket do navegador por um controlado pelo teste
export function fakeSocket() {
  let current: { onmessage?: Handler } = {};

  class FakeWebSocket {
    onmessage?: Handler;
    constructor() {
      current = this;
    }
    close() {}
  }
  Object.assign(globalThis, { WebSocket: FakeWebSocket });

  return {
    emit(data: unknown) {
      act(() => current.onmessage?.({ data: JSON.stringify(data) }));
    },
  };
}
