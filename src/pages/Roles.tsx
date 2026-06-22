// src/pages/Roles.tsx
import React, { useState, useEffect } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { roleService } from '../services/roles.service';
import type { Role } from '../types/role';
import RoleModal from '../components/modal/RoleModal';
import Button from '../components/Button';
import Input from '../components/ui/Input';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import { useAuth } from '../hooks/useAuth';
import Toast from '../components/Toast';

const Roles: React.FC = () => {
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const { user } = useAuth();

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Chargement initial : tous les rôles
  useEffect(() => {
    const loadRoles = async () => {
      setLoading(true);
      try {
        const data = await roleService.getAllRoles();
        setAllRoles(data || []);
        applyFilters(data || [], searchKeyword, 0);
      } catch (error) {
        console.error('Erreur de chargement des rôles', error);
        showToast('Erreur lors du chargement des rôles', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadRoles();
  }, []);

  // Appliquer filtres et pagination
  const applyFilters = (roles: Role[], keyword: string, pageNum: number) => {
    const filtered = roles.filter(role =>
      role.nomRole.toLowerCase().includes(keyword.toLowerCase())
    );
    setTotalElements(filtered.length);
    const totalPagesCalc = Math.ceil(filtered.length / pageSize) || 1;
    setTotalPages(totalPagesCalc);
    // Si la page courante est hors limites, on la corrige
    const safePage = Math.min(pageNum, totalPagesCalc - 1);
    setPage(safePage);
    const start = safePage * pageSize;
    const end = start + pageSize;
    setFilteredRoles(filtered.slice(start, end));
  };

  // Gestion de la recherche (avec debounce simplifié)
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchKeyword(value);
    applyFilters(allRoles, value, 0);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      applyFilters(allRoles, searchKeyword, newPage);
    }
  };

  const handleSave = async (data: { nomRole: string; description?: string }) => {
    try {
      if (editingRole) {
        await roleService.updateRole(editingRole.id, data);
        showToast('Rôle modifié avec succès', 'success');
      } else {
        await roleService.createRole(data);
        showToast('Rôle créé avec succès', 'success');
      }
      setModalOpen(false);
      setEditingRole(null);
      // Recharger après modification
      const freshData = await roleService.getAllRoles();
      setAllRoles(freshData);
      applyFilters(freshData, searchKeyword, page);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Une erreur est survenue';
      showToast(message, 'error');
    }
  };

  const handleDeleteClick = (id: number, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await roleService.deleteRole(deleteConfirm.id);
      showToast('Rôle supprimé avec succès', 'success');
      const freshData = await roleService.getAllRoles();
      setAllRoles(freshData);
      applyFilters(freshData, searchKeyword, page);
    } catch (error) {
      showToast('Impossible de supprimer ce rôle car il est encore attribué à des utilisateurs.', 'error');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const isAdmin = user?.roles?.includes('ADMIN') ?? false;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestion des rôles</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} rôle(s)</p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => {
              setEditingRole(null);
              setModalOpen(true);
            }}
            icon={<PlusIcon className="h-4 w-4" />}
          >
            Ajouter un rôle
          </Button>
        )}
      </div>

      <div className="mb-4 flex justify-end">
        <div className="relative w-64">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Rechercher par nom..."
            value={searchKeyword}
            onChange={handleSearchChange}
            className="pl-10 pr-4"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Liste des rôles</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucun rôle trouvé</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Nom</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Créé le</th>
                      {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRoles.map((role) => (
                      <tr key={role.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3">{role.id}</td>
                        <td className="px-4 py-3 font-medium">{role.nomRole}</td>
                        <td className="px-4 py-3 text-gray-500">{role.description || '-'}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(role.dateCreation).toLocaleDateString()}
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-right space-x-2">
                            <button
                              onClick={() => {
                                setEditingRole(role);
                                setModalOpen(true);
                              }}
                              className="text-amber-600 hover:text-amber-800"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(role.id, role.nomRole)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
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

      <RoleModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingRole(null);
        }}
        onSave={handleSave}
        initialData={editingRole ? { id: editingRole.id, nomRole: editingRole.nomRole, description: editingRole.description } : undefined}
      />

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Supprimer le rôle <strong>{deleteConfirm.name}</strong> ? Cette action est irréversible.
            </p>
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

export default Roles;