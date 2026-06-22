// src/types/auth.ts

export interface AuthUser {
  username: string;        // correspond à l'email de l'agent
  roles: string[];         // liste des rôles (ex: ['ADMIN', 'RH'])
  userId: number;
  agentId: number;
}

export interface AuthResponse {
  token: string;
  type: 'Bearer';
  username: string;
  roles: string[];
  userId: number;
  agentId: number;
}

