// src/services/direction.service.ts
import api from "../types/api";

export interface Direction {
  id: number;
  sigle: string;
  nom: string;
  statut: boolean;
}

export interface DirectionPayload {
  sigle: string;
  nom: string;
  statut: boolean;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
  totalElements: number;
}

export const directionService = {
  getAllPaginated: async (page: number = 0, size: number = 10): Promise<PageResponse<Direction>> => {
    const response = await api.get('/directions', { params: { page, size } });
    const data = response.data;
    if (Array.isArray(data)) {
      return {
        content: data,
        page: 0,
        totalPages: 1,
        totalElements: data.length,
      };
    }
    return {
      content: data.content,
      page: data.page ?? 0,
      totalPages: data.totalPages ?? 1,
      totalElements: data.totalElements ?? data.content.length,
    };
  },

  getAll: async (): Promise<Direction[]> => {
    const response = await api.get('/directions/all');
    return response.data;
  },

  // Création
  create: async (data: DirectionPayload): Promise<Direction> => {
    const response = await api.post('/directions', data);
    return response.data;
  },

  // Mise à jour
  update: async (id: number, data: DirectionPayload): Promise<Direction> => {
    const response = await api.put(`/directions/${id}`, data);
    return response.data;
  },

  // Suppression
  delete: async (id: number): Promise<void> => {
    await api.delete(`/directions/${id}`);
  },

  // Détail
  getById: async (id: number): Promise<Direction> => {
    const response = await api.get(`/directions/${id}`);
    return response.data;
  },
};