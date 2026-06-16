// src/pages/Notifications.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { notificationsService } from '../services/notifications.service';
import type{ Notification, PageResponse } from '../services/notifications.service';
import Table from '../components/ui/Table';
import type { Column } from '../components/ui/Table';
import Button from '../components/Button';
import Card, { CardHeader, CardBody } from '../components/ui/Card';
import NotificationModal from '../components/modal/NotificationModal';
import Toast from '../components/Toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaCheckCircle } from 'react-icons/fa';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { debounce } from 'lodash';
import { useAuth } from '../hooks/useAuth';

const Notifications: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; label: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searching, setSearching] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadNotifications = async (page: number = 0, keyword: string = '') => {
    setLoading(true);
    try {
      const response: PageResponse<Notification> = await notificationsService.getAll(page, pageSize, keyword);
      setNotifications(response.content);
      setCurrentPage(response.pageNumber);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (error) {
      console.error(error);
      showToast('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((keyword: string) => {
      loadNotifications(0, keyword);
    }, 500),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setSearching(true);
    debouncedSearch(value);
    setSearching(false);
  };

  useEffect(() => {
    loadNotifications(0, '');
  }, []);

  const openAddModal = () => {
    setSelectedNotification(null);
    setIsModalOpen(true);
  };

  const openEditModal = (notification: Notification) => {
    setSelectedNotification(notification);
    setIsModalOpen(true);
  };

  const handleSave = async (data: any) => {
    if (selectedNotification) {
      await notificationsService.update(selectedNotification.id, data);
      showToast('Notification modifiée avec succès', 'success');
    } else {
      await notificationsService.create(data);
      showToast('Notification ajoutée avec succès', 'success');
    }
    setIsModalOpen(false);
    await loadNotifications(currentPage, searchTerm);
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsService.markAsRead(id);
      showToast('Notification marquée comme lue', 'success');
      await loadNotifications(currentPage, searchTerm);
    } catch (error) {
      showToast('Erreur lors du marquage', 'error');
    }
  };

  const handleDeleteClick = (id: number, label: string) => {
    setDeleteConfirm({ id, label });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await notificationsService.delete(deleteConfirm.id);
      showToast('Notification supprimée avec succès', 'success');
      await loadNotifications(currentPage, searchTerm);
    } catch (error) {
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      loadNotifications(newPage, searchTerm);
    }
  };

  const columns: Column<Notification>[] = [
    { key: 'id', header: 'ID' },
    { key: 'userEmail', header: 'Destinataire', render: (email) => email || 'Tous' },
    { key: 'message', header: 'Message' },
    {
      key: 'dateNotification',
      header: 'Date',
      render: (date) => format(new Date(date), 'dd/MM/yyyy HH:mm', { locale: fr })
    },
    {
      key: 'lu',
      header: 'Lu',
      render: (lu) => lu ? 'Oui' : 'Non'
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_, row) => (
        <div className="flex space-x-2">
          {!row.lu && (
            <Button size="sm" variant="success" onClick={() => handleMarkAsRead(row.id)} title="Marquer comme lue">
              <FaCheckCircle />
            </Button>
          )}
          {user?.role === 'ADMIN' && (
            <>
              <Button size="sm" variant="ghost" onClick={() => openEditModal(row)}>
                <FaEdit className="text-amber-600" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDeleteClick(row.id, row.message.substring(0, 30))}>
                <FaTrash className="text-red-600" />
              </Button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} notification(s)</p>
        </div>
        {user?.role === 'ADMIN' && (
          <Button variant="primary" onClick={openAddModal} icon={<FaPlus />}>
            Nouvelle notification
          </Button>
        )}
      </div>

      <div className="mb-4 flex justify-end">
        <div className="relative w-64">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par message ou destinataire..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10 pr-4 py-2 w-full border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          {searching && <div className="absolute right-3 top-1/2 animate-spin h-4 w-4 border-b-2 border-blue-600 rounded-full" />}
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Liste des notifications</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>
          ) : (
            <>
              <Table columns={columns} data={notifications} bordered className="w-full" />
              {totalPages > 1 && (
                <div className="flex justify-center gap-4 mt-4">
                  <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 0}>Précédent</Button>
                  <span className="text-sm text-gray-600">Page {currentPage + 1} / {totalPages}</span>
                  <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage + 1 >= totalPages}>Suivant</Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      <NotificationModal
        key={selectedNotification?.id || 'new'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        notification={selectedNotification}
      />

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">Supprimer cette notification ?</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Annuler</Button>
              <Button variant="danger" onClick={confirmDelete}>Supprimer</Button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} duration={4000} />}
    </div>
  );
};

export default Notifications;