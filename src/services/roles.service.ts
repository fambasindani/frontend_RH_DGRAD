// src/services/roles.service.ts
import api from '../types/api';
import type { Role, RolePayload, RoleListResponse } from '../types/role';

export const roleService = {
  // Récupérer tous les rôles (pour les select)
  getAllRoles: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  // Récupérer paginé et recherché
  getRoles: async (params: { page?: number; size?: number; keyword?: string }): Promise<RoleListResponse> => {
    const response = await api.get<RoleListResponse>('/roles', { params });
    return response.data;
  },

  // Créer un rôle
  createRole: async (payload: RolePayload): Promise<Role> => {
    const response = await api.post<Role>('/roles', payload);
    return response.data;
  },

  // Mettre à jour un rôle
  updateRole: async (id: number, payload: RolePayload): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}`, payload);
    return response.data;
  },

  // Supprimer un rôle
  deleteRole: async (id: number): Promise<void> => {
    await api.delete(`/roles/${id}`);
  },
};