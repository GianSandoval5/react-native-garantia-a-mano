import { WarrantyCaseStore } from "../../src/features/warranties/presentation/store";
import { warranty, MemoryRepository } from "../support/fixtures";

describe("estado de expedientes", () => {
  test("carga, ordena, actualiza y elimina", async () => {
    const older = warranty({ id: "old", createdAt: "2026-12-01T00:00:00Z" });
    const newer = warranty({
      id: "new",
      createdAt: "2026-12-02T00:00:00Z",
      status: "resolved",
    });
    const store = new WarrantyCaseStore(new MemoryRepository([older, newer]));
    const listener = jest.fn();
    store.subscribe(listener);
    await store.refresh();
    expect(store.sorted().map((item) => item.id)).toEqual(["new", "old"]);
    expect(store.pendingCount()).toBe(1);
    expect(await store.save({ ...older, title: "Actualizado" })).toBe(true);
    expect(store.byId("old")?.title).toBe("Actualizado");
    expect(await store.remove("new")).toBe(true);
    expect(listener).toHaveBeenCalled();
  });

  test("expone el error sin borrar los datos previos", async () => {
    const repository = new MemoryRepository([warranty()]);
    const store = new WarrantyCaseStore(repository);
    await store.refresh();
    repository.failure = new Error("Servicio detenido");
    await store.refresh();
    expect(store.error).toBe("Servicio detenido");
    expect(store.warranties).toHaveLength(1);
    expect(store.loading).toBe(false);
  });
});
