import api from '../types/api';
import type {  LogListResponse } from '../types/log';

export const logsService = {
  getLogs: async (params: { page?: number; size?: number; keyword?: string }): Promise<LogListResponse> => {
    const response = await api.get<LogListResponse>('/admin/logs', { params });
    return response.data;
  }
};