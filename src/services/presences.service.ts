// src/services/presences.service.ts
import api from '../types/api';

export interface Presence {
  id: number;
  idAgent: number;
  agentNom?: string;
  agentPrenom?: string;
  datePresence: string;
  heureArrivee?: string;
  heureDepart?: string;
  statut: string;
  observation?: string;
}

export interface PresencePayload {
  idAgent: number;
  datePresence: string;
  heureArrivee?: string;
  heureDepart?: string;
  statut: string;
  observation?: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export const presencesService = {
  // Paginée avec recherche par agent (utilisée dans le composant)
  async getAllPaginated(page: number = 0, size: number = 10, agentName: string = ''): Promise<PageResponse<Presence>> {
    let url = `/presences?page=${page}&size=${size}`;
    if (agentName) {
      url += `&agentName=${encodeURIComponent(agentName)}`;
    }
    const response = await api.get(url);
    return response.data;
  },

  // Récupération sans pagination (si besoin)
  async getAll(): Promise<Presence[]> {
    const response = await api.get('/presences/all');
    return response.data;
  },

  async getById(id: number): Promise<Presence> {
    const response = await api.get(`/presences/${id}`);
    return response.data;
  },

  async create(data: PresencePayload): Promise<Presence> {
    const response = await api.post('/presences', data);
    return response.data;
  },

  async update(id: number, data: Partial<PresencePayload>): Promise<Presence> {
    const response = await api.put(`/presences/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/presences/${id}`);
  },
};