import { WarrantyCase } from "./models";

export interface WarrantyRepository {
  list(): Promise<WarrantyCase[]>;
  save(value: WarrantyCase): Promise<WarrantyCase>;
  remove(id: string): Promise<void>;
}
