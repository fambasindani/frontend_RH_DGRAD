// src/services/userAdmin.service.ts
import api from '../types/api';
import type { UserResponse, UserPayload, UserListResponse } from '../types/User';

export const userAdminService = {
  // Récupération paginée avec recherche (backend)
  getUsers: async (params: { page?: number; size?: number; keyword?: string }): Promise<UserListResponse> => {
    const response = await api.get<UserListResponse>('/admin/users', { params });
    return response.data;
  },

  // Création (à adapter selon votre endpoint)
  createUser: async (payload: UserPayload): Promise<UserResponse> => {
    const response = await api.post<UserResponse>('/admin/users', payload);
    return response.data;
  },

  // Mise à jour
  updateUser: async (id: number, payload: Partial<UserPayload>): Promise<UserResponse> => {
    const response = await api.put<UserResponse>(`/admin/users/${id}`, payload);
    return response.data;
  },

  // Suppression
  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },
};