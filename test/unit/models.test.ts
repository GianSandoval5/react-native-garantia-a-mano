import {
  submitClaim,
  addEvidence,
  addContact,
  answerContact,
  resolveClaim,
  prepareClaim,
  toggleEvidence,
  validateWarrantyCase,
} from "../../src/features/warranties/domain/models";
import { warranty } from "../support/fixtures";

describe("reglas de expediente", () => {
  test("rechaza campos vacíos y fechas inválidas", () => {
    expect(() => validateWarrantyCase(warranty({ provider: " " }))).toThrow(
      "inválido",
    );
    expect(() =>
      validateWarrantyCase(warranty({ coverageEndsAt: "mañana" })),
    ).toThrow("Fecha");
  });

  test("evita identificadores repetidos", () => {
    const value = warranty();
    expect(() => addEvidence(value, value.evidence[0]!)).toThrow("inválida");
  });

  test("exige al menos un evidencia para preparar", () => {
    expect(() => prepareClaim(warranty({ evidence: [] }))).toThrow(
      "al menos una evidencia",
    );
    expect(prepareClaim(warranty()).status).toBe("prepared");
  });

  test("mantiene contactos pendientes antes de enviar", () => {
    const ready = prepareClaim(
      addContact(warranty(), "Chat: solicité reparación"),
    );
    expect(() => submitClaim(ready, "Revisado")).toThrow(
      "respuestas pendientes",
    );
    const answered = answerContact(
      ready,
      ready.contacts[0]!.id,
      "Caso DEMO-100",
    );
    expect(submitClaim(answered, "Recibido")).toMatchObject({
      status: "submitted",
      resolutionNote: "Recibido",
    });
  });

  test("solo cierra tras confirmar cada evidencia", () => {
    const accepted = submitClaim(prepareClaim(warranty()), "");
    expect(() => resolveClaim(accepted)).toThrow("Confirma toda");
    const confirmed = toggleEvidence(accepted, "item-1");
    expect(resolveClaim(confirmed).status).toBe("resolved");
    expect(() => toggleEvidence(confirmed, "missing")).toThrow("no existe");
  });
});
