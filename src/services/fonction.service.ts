// src/services/fonction.service.ts
import api from "../types/api";

export interface Fonction {
  id: number;
  nom: string;
  statut: boolean;
}

export interface FonctionPayload {
  nom: string;
  statut: boolean;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
  totalElements: number;
}

export const fonctionService = {
  // Liste paginée
  getAllPaginated: async (page: number = 0, size: number = 10): Promise<PageResponse<Fonction>> => {
    const response = await api.get('/fonctions', { params: { page, size } });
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

  // Liste complète (pour les dropdowns)
  getAll: async (): Promise<Fonction[]> => {
    const response = await api.get('/fonctions/all');
    return response.data;
  },

  // Création
  create: async (data: FonctionPayload): Promise<Fonction> => {
    const response = await api.post('/fonctions', data);
    return response.data;
  },

  // Mise à jour
  update: async (id: number, data: FonctionPayload): Promise<Fonction> => {
    const response = await api.put(`/fonctions/${id}`, data);
    return response.data;
  },

  // Suppression
  delete: async (id: number): Promise<void> => {
    await api.delete(`/fonctions/${id}`);
  },

  // Détail
  getById: async (id: number): Promise<Fonction> => {
    const response = await api.get(`/fonctions/${id}`);
    return response.data;
  },
};