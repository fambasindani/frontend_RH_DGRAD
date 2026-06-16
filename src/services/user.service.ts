// src/services/user.service.ts
import api from '../types/api';
import type { AgentDetailsResponse } from '../types/agent';

export interface UpdateProfileData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  // Ajoutez d'autres champs si nécessaire
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const userService = {
  async getProfile(): Promise<AgentDetailsResponse> {
    const response = await api.get('/agents/me');
    return response.data;
  },

  async updateProfile(data: UpdateProfileData): Promise<AgentDetailsResponse> {
    const response = await api.put('/agents/me', data);
    return response.data;
  },

  async changePassword(data: ChangePasswordData): Promise<void> {
    await api.post('/auth/change-password', data);
  },
};