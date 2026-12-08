import { MobileLabWarrantyRepository } from "../src/features/warranties/data/mobilelabRepository";
import { WarrantyCase } from "../src/features/warranties/domain/models";

async function main() {
  const baseUrl = process.argv[2];
  const phase = process.argv[3];
  if (!baseUrl || !phase)
    throw new Error("Uso: integration <url> <write|verify>");
  const repository = new MobileLabWarrantyRepository(baseUrl);
  const id = "integration-persistence-check";
  if (phase === "write") {
    const value: WarrantyCase = {
      id,
      title: "Prueba de persistencia",
      category: "electronics",
      seller: "Tienda sintética",
      provider: "Marca de demostración",
      summary: "Dato sintético creado por la prueba aislada de integración.",
      createdAt: "2026-12-08T00:00:00.000Z",
      coverageEndsAt: "2027-12-08T00:00:00.000Z",
      status: "draft",
      evidence: [],
      contacts: [],
    };
    await repository.save(value);
    const listed = await repository.list();
    if (!listed.some((item) => item.id === id))
      throw new Error("CRUD no confirmó la escritura");
    return;
  }
  const listed = await repository.list();
  if (!listed.some((item) => item.id === id))
    throw new Error("El dato no persistió tras reiniciar");
  await repository.remove(id);
  const remaining = await repository.list();
  if (remaining.some((item) => item.id === id))
    throw new Error("DELETE no retiró el dato");
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
