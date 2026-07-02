import { customAlphabet } from 'nanoid';

const digits = customAlphabet('0123456789', 5);
const idPart = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 16);

export function newId(prefix: string): string {
  return `${prefix}_${idPart()}`;
}

export function newRequestNo(): string {
  return `RQ-${digits()}`;
}

export function newWarrantyNo(): string {
  return `WR-${digits()}`;
}
