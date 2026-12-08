import { fromDto, toDto } from "../../src/features/warranties/data/dto";
import { warranty } from "../support/fixtures";

test("serializa y recupera un expediente sin perder información", () => {
  const original = warranty({ resolutionNote: "Entendido" });
  expect(fromDto(toDto(original))).toEqual(original);
});

test("normaliza colecciones ausentes del sandbox", () => {
  const dto = toDto(warranty()) as unknown as Record<string, unknown>;
  delete dto.evidence;
  delete dto.contacts;
  expect(fromDto(dto as never)).toMatchObject({ evidence: [], contacts: [] });
});
