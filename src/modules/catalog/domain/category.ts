import { DomainError } from "@/shared/domain/domain-error";

export interface Category {
  id: string;
  slug: string;
  name: string;
}

export function createCategory(input: Category): Category {
  const name = input.name.trim();
  if (!name) throw new DomainError("NAME_REQUIRED");
  return { ...input, name };
}
