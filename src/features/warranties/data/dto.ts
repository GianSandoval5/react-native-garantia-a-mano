import {
  WarrantyCase,
  ProductCategory,
  EvidenceKind,
  ClaimStatus,
  validateWarrantyCase,
} from "../domain/models";

export interface WarrantyDto {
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
  evidence: Array<{
    id: string;
    kind: EvidenceKind;
    title: string;
    detail: string;
    confirmed: boolean;
  }>;
  contacts: Array<{ id: string; prompt: string; answer?: string }>;
}

export function fromDto(raw: WarrantyDto): WarrantyCase {
  return validateWarrantyCase({
    ...raw,
    evidence: raw.evidence ?? [],
    contacts: raw.contacts ?? [],
  });
}

export function toDto(value: WarrantyCase): WarrantyDto {
  return { ...validateWarrantyCase(value) };
}
