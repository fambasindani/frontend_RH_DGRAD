// src/pages/Users.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { userAdminService } from '../services/userAdmin.service';
import UserModal from '../components/modal/UserModal';
import Button from '../components/Button';
import Input from '../components/ui/Input';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import { useAuth } from '../hooks/useAuth';
import { debounce } from 'lodash';
import Toast from '../components/Toast';
import type { UserResponse } from '../types/User';

const Users: React.FC = () => {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; label: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const { user } = useAuth();

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Chargement des utilisateurs avec pagination
  const fetchUsers = async (keyword = searchKeyword, pageNum = page) => {
    setLoading(true);
    try {
      const response = await userAdminService.getUsers({
        page: pageNum,
        size: pageSize,
        keyword: keyword || undefined,
      });

      console.log('📦 Réponse brute de getUsers :', response);

      // Structure attendue : { content: [], totalElements, totalPages }
      if (response && typeof response === 'object' && 'content' in response) {
        const content = response.content || [];
        console.log('📦 Contenu extrait (content) :', content);
        setUsers(content);
        setTotalElements(response.totalElements || 0);
        setTotalPages(response.totalPages || 0);
      } else {
        console.warn('⚠️ Structure de réponse inattendue :', response);
        setUsers([]);
        setTotalElements(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error('❌ Erreur fetchUsers :', error);
      showToast('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Debounce pour la recherche
  const debouncedSearch = useCallback(
    debounce((keyword: string) => {
      setPage(0);
      fetchUsers(keyword, 0);
    }, 400),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchKeyword(value);
    debouncedSearch(value);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Pour déboguer : afficher l'état de users à chaque changement
  useEffect(() => {
    console.log('🔄 État users mis à jour :', users);
  }, [users]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
      fetchUsers(searchKeyword, newPage);
    }
  };

  // Bascule du statut (actif/désactif)
  const toggleUserStatus = async (userData: UserResponse) => {
    try {
      await userAdminService.updateUser(userData.id, { actif: !userData.actif });
      showToast(`Utilisateur ${userData.actif ? 'désactivé' : 'activé'} avec succès`, 'success');
      fetchUsers(searchKeyword, page);
    } catch (error) {
      showToast('Erreur lors du changement de statut', 'error');
    }
  };

  const handleSave = async (payload: any) => {
    try {
      if (editingUser) {
        await userAdminService.updateUser(editingUser.id, payload);
        showToast('Utilisateur modifié avec succès', 'success');
      } else {
        await userAdminService.createUser(payload);
        showToast('Utilisateur créé avec succès', 'success');
      }
      setModalOpen(false);
      setEditingUser(null);
      fetchUsers(searchKeyword, page);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Une erreur est survenue';
      showToast(message, 'error');
    }
  };

  const handleDeleteClick = (id: number, label: string) => {
    setDeleteConfirm({ id, label });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await userAdminService.deleteUser(deleteConfirm.id);
      showToast('Utilisateur supprimé avec succès', 'success');
      fetchUsers(searchKeyword, page);
    } catch (error) {
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const isAdmin = user?.roles?.includes('ADMIN') ?? false;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestion des utilisateurs</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} utilisateur(s)</p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => {
              setEditingUser(null);
              setModalOpen(true);
            }}
            icon={<PlusIcon className="h-4 w-4" />}
          >
            Ajouter un utilisateur
          </Button>
        )}
      </div>

      <div className="mb-4 flex justify-end">
        <div className="relative w-64">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Rechercher par email ou nom..."
            value={searchKeyword}
            onChange={handleSearchChange}
            className="pl-10 pr-4"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Liste des utilisateurs</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucun utilisateur trouvé</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Nom d'utilisateur</th>
                      <th className="px-4 py-3">Agent</th>
                      <th className="px-4 py-3">Rôles</th>
                      <th className="px-4 py-3">Statut</th>
                      <th className="px-4 py-3">Créé le</th>
                      {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, index) => {
                      const rowIndex = page * pageSize + index + 1;
                      return (
                        <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">{rowIndex}</td>
                          <td className="px-4 py-3 font-medium">{u.username}</td>
                          <td className="px-4 py-3">
                            {u.agentNom} {u.agentPrenom}
                          </td>
                          <td className="px-4 py-3">
                            {u.roles && u.roles.length > 0
                              ? u.roles.map((r) => r.nomRole).join(', ')
                              : '-'}
                          </td>
                          <td className="px-4 py-3">
                            {u.actif ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                Actif
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                                Inactif
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-500">
                            {u.dateCreation
                              ? new Date(u.dateCreation).toLocaleDateString()
                              : '-'}
                          </td>
                          {isAdmin && (
                            <td className="px-4 py-3 text-right space-x-2">
                              <button
                                onClick={() => toggleUserStatus(u)}
                                className={
                                  u.actif
                                    ? 'text-green-600 hover:text-green-800'
                                    : 'text-gray-400 hover:text-gray-600'
                                }
                                title={u.actif ? 'Désactiver' : 'Activer'}
                              >
                                {u.actif ? (
                                  <CheckCircleIcon className="h-4 w-4" />
                                ) : (
                                  <XCircleIcon className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  setEditingUser(u);
                                  setModalOpen(true);
                                }}
                                className="text-amber-600 hover:text-amber-800"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(u.id, u.username)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm text-gray-500">
                    Total : {totalElements} élément{totalElements > 1 ? 's' : ''}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      disabled={page === 0}
                      onClick={() => handlePageChange(page - 1)}
                      className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                      Préc.
                    </button>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded">
                      {page + 1} / {totalPages}
                    </span>
                    <button
                      disabled={page >= totalPages - 1}
                      onClick={() => handlePageChange(page + 1)}
                      className="px-3 py-1 border rounded disabled:opacity-50"
                    >
                      Suiv.
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      <UserModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingUser(null);
        }}
        onSave={handleSave}
        initialData={
          editingUser
            ? {
                id: editingUser.id,
                agentId: editingUser.agentId,
                roleIds: editingUser.roles.map((r) => r.id),
                actif: editingUser.actif,
              }
            : undefined
        }
      />

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Supprimer l'utilisateur <strong>{deleteConfirm.label}</strong> ? Cette action est
              irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                Annuler
              </Button>
              <Button variant="danger" onClick={confirmDelete}>
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={4000}
        />
      )}
    </div>
  );
};

export default Users;