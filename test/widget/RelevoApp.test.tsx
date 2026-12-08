import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("react-native-safe-area-context", () => {
  const ReactModule = require("react");
  const { View } = require("react-native");
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) =>
      ReactModule.createElement(View, null, children),
    SafeAreaView: ({ children }: { children: React.ReactNode }) =>
      ReactModule.createElement(View, null, children),
  };
});

import { WarrantyApp } from "../../src/features/warranties/presentation/WarrantyApp";
import { WarrantyCaseStore } from "../../src/features/warranties/presentation/store";
import { warranty, MemoryRepository } from "../support/fixtures";

function subject(repository: MemoryRepository) {
  return render(
    <SafeAreaProvider>
      <WarrantyApp
        store={new WarrantyCaseStore(repository)}
        endpoint="http://127.0.0.1:4566"
      />
    </SafeAreaProvider>,
  );
}

describe("flujos críticos", () => {
  test("muestra vacío, valida el formulario y crea un borrador", async () => {
    const repository = new MemoryRepository();
    const view = subject(repository);
    await view.findByText("Tus garantías, a mano");
    fireEvent.press(view.getByText("Crear primer expediente"));
    fireEvent.press(view.getByTestId("save-warranty"));
    expect(
      view.getByText("Escribe un nombre para el expediente."),
    ).toBeTruthy();
    fireEvent.changeText(view.getByLabelText("Producto"), "Licuadora demo");
    fireEvent.changeText(
      view.getByLabelText("Tienda o vendedor"),
      "Tienda Ejemplo",
    );
    fireEvent.changeText(
      view.getByLabelText("Proveedor de garantía"),
      "Marca Ejemplo",
    );
    fireEvent.changeText(
      view.getByLabelText("Modelo, serie o problema"),
      "Modelo DEMO-24.",
    );
    fireEvent.press(view.getByTestId("save-warranty"));
    await waitFor(() => expect(repository.values).toHaveLength(1));
    expect(await view.findByText("Licuadora demo")).toBeTruthy();
  });

  test("abre un expediente y confirma una evidencia", async () => {
    const repository = new MemoryRepository([warranty()]);
    const view = subject(repository);
    fireEvent.press(await view.findByText("Licuadora de demostración"));
    fireEvent.press(view.getByLabelText("Comprobante: Comprobante DEMO-001"));
    await waitFor(() =>
      expect(repository.values[0]!.evidence[0]!.confirmed).toBe(true),
    );
    expect(view.getByText("✓")).toBeTruthy();
  });
});
