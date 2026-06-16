import React, { useState, useEffect } from 'react';
import { directionService } from '../services/direction.service';
import type{ Direction } from '../services/direction.service';
import Table from '../components/ui/Table';
import type { Column } from '../components/ui/Table';
import Button from '../components/Button';
import Card, { CardHeader, CardBody } from '../components/ui/Card';
import DirectionModal from '../components/modal/DirectionModal';
import Toast from '../components/Toast';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

// Type pour la réponse paginée (identique à celle du service)
interface PageResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
  totalElements: number;
}

const Directions: React.FC = () => {
  const [directions, setDirections] = useState<Direction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDirection, setSelectedDirection] = useState<Direction | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; nom: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadDirections = async (page: number = 0) => {
    setLoading(true);
    try {
      const response: PageResponse<Direction> = await directionService.getAllPaginated(page, pageSize);
      setDirections(response.content || []);
      setCurrentPage(response.page ?? 0);
      setTotalPages(response.totalPages ?? 0);
      setTotalElements(response.totalElements ?? 0);
    } catch (error) {
      console.error(error);
      showToast('Erreur lors du chargement des directions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDirections(0);
  }, []);

  const openAddModal = () => {
    setSelectedDirection(null);
    setIsModalOpen(true);
  };

  const openEditModal = (direction: Direction) => {
    setSelectedDirection(direction);
    setIsModalOpen(true);
  };

  const handleSave = async (directionData: Direction) => {
    if (selectedDirection) {
      await directionService.update(selectedDirection.id, {
        sigle: directionData.sigle,
        nom: directionData.nom,
        statut: directionData.statut,
      });
      showToast('Direction modifiée avec succès', 'success');
    } else {
      await directionService.create({
        sigle: directionData.sigle,
        nom: directionData.nom,
        statut: directionData.statut,
      });
      showToast('Direction ajoutée avec succès', 'success');
    }
    setIsModalOpen(false);
    await loadDirections(currentPage);
  };

  const handleDeleteClick = (id: number, nom: string) => {
    setDeleteConfirm({ id, nom });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await directionService.delete(deleteConfirm.id);
      showToast('Direction supprimée avec succès', 'success');
      await loadDirections(currentPage);
    } catch (error) {
      showToast('Erreur lors de la suppression', 'error');
      console.error(error);
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      loadDirections(newPage);
    }
  };

  const columns: Column<Direction>[] = [
    { key: 'id', header: 'ID' },
    { key: 'sigle', header: 'Sigle' },
    { key: 'nom', header: 'Nom' },
    {
      key: 'statut',
      header: 'Statut',
      render: (statut) => (
        <span className={`px-2 py-1 text-xs rounded-full ${statut ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {statut ? 'Actif' : 'Inactif'}
        </span>
      )
    },
    {
      key: 'id',
      header: 'Actions',
      render: (_, row) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="ghost" onClick={() => openEditModal(row)}>
            <FaEdit className="text-amber-600" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => handleDeleteClick(row.id, row.nom)}>
            <FaTrash className="text-red-600" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestion des directions</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} direction(s) au total</p>
        </div>
        <Button variant="primary" onClick={openAddModal} icon={<FaPlus />}>
          Nouvelle direction
        </Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Liste des directions</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <>
              <Table columns={columns} data={directions} bordered className="w-full" />
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    Précédent
                  </Button>
                  <span className="text-sm text-gray-600">
                    Page {currentPage + 1} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage + 1 >= totalPages}
                  >
                    Suivant
                  </Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      <DirectionModal
        key={selectedDirection?.id || 'new'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        direction={selectedDirection || undefined}
      />

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">
              Voulez-vous vraiment supprimer la direction <strong>"{deleteConfirm.nom}"</strong> ?<br />
              Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Annuler</Button>
              <Button variant="danger" onClick={confirmDelete}>Supprimer</Button>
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

export default Directions;