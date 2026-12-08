import { fromDto, WarrantyDto, toDto } from "./dto";
import { WarrantyCase, validateWarrantyCase } from "../domain/models";
import { WarrantyRepository } from "../domain/repository";

export class DataFailure extends Error {}
export type FetchClient = typeof fetch;

export class MobileLabWarrantyRepository implements WarrantyRepository {
  constructor(
    private readonly baseUrl: string,
    private readonly client: FetchClient = fetch,
    private readonly timeoutMs = 5000,
  ) {}

  private uri(id?: string) {
    return `${this.baseUrl}/api/warranties${id ? `/${encodeURIComponent(id)}` : ""}`;
  }

  private async send(url: string, init?: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.client(url, {
        ...init,
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new DataFailure(`MobileLab respondió ${response.status}.`);
      }
      return response;
    } catch (error) {
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("No se pudo conectar con MobileLab.");
    } finally {
      clearTimeout(timer);
    }
  }

  async list(): Promise<WarrantyCase[]> {
    try {
      const response = await this.send(this.uri());
      const raw = (await response.json()) as WarrantyDto[];
      if (!Array.isArray(raw)) throw new Error();
      return raw.map(fromDto);
    } catch (error) {
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("MobileLab devolvió datos no válidos.");
    }
  }

  async save(value: WarrantyCase): Promise<WarrantyCase> {
    validateWarrantyCase(value);
    const response = await this.send(this.uri(value.id), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(toDto(value)),
    });
    try {
      return fromDto((await response.json()) as WarrantyDto);
    } catch {
      throw new DataFailure("MobileLab no confirmó el expediente.");
    }
  }

  async remove(id: string): Promise<void> {
    await this.send(this.uri(id), { method: "DELETE" });
  }
}
