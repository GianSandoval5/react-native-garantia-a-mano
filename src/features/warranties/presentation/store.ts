import { WarrantyCase } from "../domain/models";
import { WarrantyRepository } from "../domain/repository";

export type Listener = () => void;

export class WarrantyCaseStore {
  warranties: WarrantyCase[] = [];
  loading = false;
  error?: string;
  private listeners = new Set<Listener>();

  constructor(private readonly repository: WarrantyRepository) {}

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  byId(id: string) {
    return this.warranties.find((item) => item.id === id);
  }

  sorted() {
    return [...this.warranties].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  pendingCount() {
    return this.warranties.filter((item) => item.status !== "resolved").length;
  }

  confirmedCount() {
    return this.warranties
      .flatMap((item) => item.evidence)
      .filter((item) => item.confirmed).length;
  }

  async refresh() {
    await this.run(async () => {
      this.warranties = await this.repository.list();
    });
  }

  async save(value: WarrantyCase) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.save(value);
      this.warranties = [
        ...this.warranties.filter((item) => item.id !== saved.id),
        saved,
      ];
      ok = true;
    });
    return ok;
  }

  async remove(id: string) {
    let ok = false;
    await this.run(async () => {
      await this.repository.remove(id);
      this.warranties = this.warranties.filter((item) => item.id !== id);
      ok = true;
    });
    return ok;
  }

  private async run(operation: () => Promise<void>) {
    if (this.loading) return;
    this.loading = true;
    this.error = undefined;
    this.emit();
    try {
      await operation();
    } catch (error) {
      this.error = error instanceof Error ? error.message : "Error inesperado";
    } finally {
      this.loading = false;
      this.emit();
    }
  }
}
