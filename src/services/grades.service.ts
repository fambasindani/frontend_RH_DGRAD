import api from "../types/api";

export interface Grade {
  id?: number;
  sigle: string;
  nom: string;
  statut: number | boolean;
}

export interface GradeResponse {
  id: number;
  sigle: string;
  nom: string;
  statut: boolean;
}

export interface GradePayload {
  sigle: string;
  nom: string;
  statut: boolean;
}

// ✅ Pagination
export interface PageResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
  totalElements: number;
}

export const gradeService = {

  // ✅ CORRIGÉ ICI (plus de /paginated)
  getAllPaginated: async (
    page: number,
    size: number
  ): Promise<PageResponse<GradeResponse>> => {

    const response = await api.get('/grades', {
      params: { page, size }
    });

    const data = response.data;

    return {
      content: data.content,
      page: data.pageNumber, // mapping backend → front
      totalPages: data.totalPages,
      totalElements: data.totalElements
    };
  },

  // ✅ Création
  create: async (data: GradePayload): Promise<GradeResponse> => {
    const response = await api.post('/grades', data);
    return response.data;
  },

  // ✅ Mise à jour
  update: async (id: number, data: GradePayload): Promise<GradeResponse> => {
    const response = await api.put(`/grades/${id}`, data);
    return response.data;
  },

  // ✅ Suppression
  delete: async (id: number): Promise<void> => {
    await api.delete(`/grades/${id}`);
  },

  // ⚠️ OPTIONNEL : liste simple (non paginée)
  getAll: async (): Promise<GradeResponse[]> => {
    const response = await api.get('/grades'); // ⚠️ ici ça renvoie un objet paginé !
    return response.data.content; // ✔ correction importante
  },

  // ✅ Détail
  getById: async (id: number): Promise<GradeResponse> => {
    const response = await api.get(`/grades/${id}`);
    return response.data;
  },
};