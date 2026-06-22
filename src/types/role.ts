// src/types/role.ts
export interface Role {
  id: number;
  nomRole: string;
  description: string;
  dateCreation: string; // ISO datetime
}

export interface RolePayload {
  nomRole: string;
  description?: string;
}

export interface RoleListResponse {
  content: Role[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}