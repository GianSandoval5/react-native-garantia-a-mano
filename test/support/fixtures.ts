import { WarrantyCase } from "../../src/features/warranties/domain/models";
import { WarrantyRepository } from "../../src/features/warranties/domain/repository";

export function warranty(overrides: Partial<WarrantyCase> = {}): WarrantyCase {
  return {
    id: "warranty-1",
    title: "Licuadora de demostración",
    category: "appliance",
    seller: "Tienda Ejemplo",
    provider: "Fabricante Ejemplo",
    summary: "Modelo DEMO-24 con falla completamente sintética.",
    coverageEndsAt: "2027-06-30T15:00:00.000Z",
    createdAt: "2026-12-08T15:00:00.000Z",
    status: "draft",
    evidence: [
      {
        id: "item-1",
        kind: "receipt",
        title: "Comprobante DEMO-001",
        detail: "Compra sintética del 30 de junio.",
        confirmed: false,
      },
    ],
    contacts: [],
    ...overrides,
  };
}

export class MemoryRepository implements WarrantyRepository {
  values: WarrantyCase[];
  failure?: Error;

  constructor(values: WarrantyCase[] = []) {
    this.values = [...values];
  }

  async list(): Promise<WarrantyCase[]> {
    if (this.failure) throw this.failure;
    return [...this.values];
  }

  async save(value: WarrantyCase): Promise<WarrantyCase> {
    if (this.failure) throw this.failure;
    this.values = [
      ...this.values.filter((item) => item.id !== value.id),
      value,
    ];
    return value;
  }

  async remove(id: string): Promise<void> {
    if (this.failure) throw this.failure;
    this.values = this.values.filter((item) => item.id !== id);
  }
}
