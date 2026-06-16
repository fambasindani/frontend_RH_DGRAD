// src/services/notifications.service.ts
import api from '../types/api';

export interface Notification {
  id: number;
  idUser?: number;
  userEmail?: string;
  message: string;
  lu: boolean;
  dateNotification: string;
}

export interface NotificationPayload {
  idUser?: number;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export const notificationsService = {
  async getAll(page: number = 0, size: number = 10, keyword: string = ''): Promise<PageResponse<Notification>> {
    let url = `/notifications?page=${page}&size=${size}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    const response = await api.get(url);
    return response.data;
  },

  async getById(id: number): Promise<Notification> {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  },

  async create(data: NotificationPayload): Promise<Notification> {
    const response = await api.post('/notifications', data);
    return response.data;
  },

  async update(id: number, data: Partial<NotificationPayload>): Promise<Notification> {
    const response = await api.put(`/notifications/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/notifications/${id}`);
  },

  async markAsRead(id: number): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },
};