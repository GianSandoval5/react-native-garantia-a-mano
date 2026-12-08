export type ProductCategory = "appliance" | "electronics" | "tool" | "other";
export type ClaimStatus = "draft" | "prepared" | "submitted" | "resolved";
export type EvidenceKind = "receipt" | "warranty" | "product";

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  title: string;
  detail: string;
  confirmed: boolean;
}

export interface ContactNote {
  id: string;
  prompt: string;
  answer?: string;
}

export interface WarrantyCase {
  id: string;
  title: string;
  category: ProductCategory;
  seller: string;
  provider: string;
  summary: string;
  coverageEndsAt: string;
  createdAt: string;
  status: ClaimStatus;
  resolutionNote?: string;
  evidence: EvidenceItem[];
  contacts: ContactNote[];
}

export function validateWarrantyCase(value: WarrantyCase): WarrantyCase {
  if (
    !value.id.trim() ||
    !value.title.trim() ||
    !value.seller.trim() ||
    !value.provider.trim() ||
    !value.summary.trim() ||
    value.title.length > 80 ||
    value.summary.length > 400
  ) {
    throw new Error("Expediente inválido");
  }
  if (
    Number.isNaN(Date.parse(value.coverageEndsAt)) ||
    Number.isNaN(Date.parse(value.createdAt))
  ) {
    throw new Error("Fecha inválida");
  }
  const itemIds = new Set<string>();
  for (const item of value.evidence) {
    if (
      !item.id.trim() ||
      !item.title.trim() ||
      item.title.length > 100 ||
      item.detail.length > 300 ||
      itemIds.has(item.id)
    ) {
      throw new Error("Evidencia inválida");
    }
    itemIds.add(item.id);
  }
  const questionIds = new Set<string>();
  for (const question of value.contacts) {
    if (
      !question.id.trim() ||
      !question.prompt.trim() ||
      question.prompt.length > 160 ||
      (question.answer?.length ?? 0) > 300 ||
      questionIds.has(question.id)
    ) {
      throw new Error("Contacto inválido");
    }
    questionIds.add(question.id);
  }
  return value;
}

export function addEvidence(
  value: WarrantyCase,
  item: EvidenceItem,
): WarrantyCase {
  if (value.status === "resolved")
    throw new Error("El expediente está resuelto");
  return validateWarrantyCase({
    ...value,
    evidence: [...value.evidence, item],
  });
}

export function toggleEvidence(
  value: WarrantyCase,
  itemId: string,
): WarrantyCase {
  if (!value.evidence.some((item) => item.id === itemId)) {
    throw new Error("La evidencia ya no existe");
  }
  return validateWarrantyCase({
    ...value,
    evidence: value.evidence.map((item) =>
      item.id === itemId ? { ...item, confirmed: !item.confirmed } : item,
    ),
  });
}

export function addContact(value: WarrantyCase, prompt: string): WarrantyCase {
  const clean = prompt.trim();
  if (!clean) throw new Error("Describe el contacto realizado");
  return validateWarrantyCase({
    ...value,
    contacts: [
      ...value.contacts,
      { id: `contact-${Date.now()}`, prompt: clean },
    ],
  });
}

export function answerContact(
  value: WarrantyCase,
  questionId: string,
  answer: string,
): WarrantyCase {
  if (!value.contacts.some((item) => item.id === questionId)) {
    throw new Error("El contacto ya no existe");
  }
  return validateWarrantyCase({
    ...value,
    contacts: value.contacts.map((item) =>
      item.id === questionId ? { ...item, answer: answer.trim() } : item,
    ),
  });
}

export function prepareClaim(value: WarrantyCase): WarrantyCase {
  if (value.evidence.length === 0) {
    throw new Error(
      "Añade al menos una evidencia antes de preparar el reclamo",
    );
  }
  return validateWarrantyCase({ ...value, status: "prepared" });
}

export function submitClaim(value: WarrantyCase, note: string): WarrantyCase {
  if (value.status !== "prepared") {
    throw new Error("Prepara el expediente antes de registrar el envío");
  }
  if (value.contacts.some((item) => !item.answer?.trim())) {
    throw new Error("Registra las respuestas pendientes antes de enviar");
  }
  return validateWarrantyCase({
    ...value,
    status: "submitted",
    resolutionNote: note.trim(),
  });
}

export function resolveClaim(value: WarrantyCase): WarrantyCase {
  if (
    value.status !== "submitted" ||
    value.evidence.some((item) => !item.confirmed)
  ) {
    throw new Error("Confirma toda la evidencia antes de resolver");
  }
  return validateWarrantyCase({ ...value, status: "resolved" });
}

export function categoryLabel(value: ProductCategory): string {
  return {
    appliance: "Electrodoméstico",
    electronics: "Electrónica",
    tool: "Herramienta",
    other: "Otro",
  }[value];
}

export function statusLabel(value: ClaimStatus): string {
  return {
    draft: "Borrador",
    prepared: "Expediente preparado",
    submitted: "Reclamo enviado",
    resolved: "Resuelto",
  }[value];
}

export function evidenceLabel(value: EvidenceKind): string {
  return { receipt: "Comprobante", warranty: "Cobertura", product: "Producto" }[
    value
  ];
}
