import {
  DataFailure,
  FetchClient,
  MobileLabWarrantyRepository,
} from "../../src/features/warranties/data/mobilelabRepository";
import { toDto } from "../../src/features/warranties/data/dto";
import { warranty } from "../support/fixtures";

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("adaptador MobileLab", () => {
  test("lista usando el endpoint declarado", async () => {
    const client = jest.fn(async () =>
      response([toDto(warranty())]),
    ) as unknown as FetchClient;
    const repository = new MobileLabWarrantyRepository("http://local", client);
    await expect(repository.list()).resolves.toHaveLength(1);
    expect(client).toHaveBeenCalledWith(
      "http://local/api/warranties",
      expect.any(Object),
    );
  });

  test("guarda con PUT y cuerpo JSON", async () => {
    const client = jest.fn(async () =>
      response(toDto(warranty())),
    ) as unknown as FetchClient;
    const repository = new MobileLabWarrantyRepository("http://local", client);
    await expect(repository.save(warranty())).resolves.toMatchObject({
      id: "warranty-1",
    });
    expect(client).toHaveBeenCalledWith(
      "http://local/api/warranties/warranty-1",
      expect.objectContaining({
        method: "PUT",
        body: expect.stringContaining("Licuadora"),
      }),
    );
  });

  test("traduce respuestas HTTP y JSON inválido", async () => {
    const failing = jest.fn(async () =>
      response({}, 500),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabWarrantyRepository("http://local", failing).list(),
    ).rejects.toEqual(new DataFailure("MobileLab respondió 500."));
    const invalid = jest.fn(async () =>
      response({ unexpected: true }),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabWarrantyRepository("http://local", invalid).list(),
    ).rejects.toThrow("datos no válidos");
  });

  test("informa un problema de red y elimina el recurso", async () => {
    const network = jest.fn(async () =>
      Promise.reject(new Error("offline")),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabWarrantyRepository("http://local", network).list(),
    ).rejects.toThrow("conectar");
    const client = jest.fn(async () => response({})) as unknown as FetchClient;
    await new MobileLabWarrantyRepository("http://local", client).remove(
      "warranty 1",
    );
    expect(client).toHaveBeenCalledWith(
      "http://local/api/warranties/warranty%201",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
