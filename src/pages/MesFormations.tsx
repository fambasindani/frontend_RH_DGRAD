// src/pages/MesFormations.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { agentFormationsService } from '../services/agentFormations.service';
import type { AgentFormation } from '../services/agentFormations.service';
import type { PageResponse } from '../services/agentFormations.service';
import Table from '../components/ui/Table';
import type { Column } from '../components/ui/Table';
import Card, { CardHeader, CardBody } from '../components/ui/Card';
import Toast from '../components/Toast';
import { FaSearch } from 'react-icons/fa';
import { format } from 'date-fns';
import { debounce } from 'lodash';
import { useAuth } from '../hooks/useAuth';

const MesFormations: React.FC = () => {
  const { user } = useAuth();
  const [inscriptions, setInscriptions] = useState<AgentFormation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(10);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searching, setSearching] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadMyFormations = async (page: number = 0, keyword: string = '') => {
    setLoading(true);
    try {
      const response: PageResponse<AgentFormation> = await agentFormationsService.getAll(page, pageSize, keyword);
      setInscriptions(response.content);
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
      loadMyFormations(0, keyword);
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
    loadMyFormations(0, '');
  }, []);

  const columns: Column<AgentFormation>[] = [
    { key: 'id', header: 'ID' },
    { key: 'formationIntitule', header: 'Formation' },
    { key: 'resultat', header: 'Résultat', render: (r) => r || '-' },
    { key: 'observation', header: 'Observation', render: (o) => o || '-' },
    {
      key: 'dateInscription',
      header: "Date d'inscription",
      render: () => format(new Date(), 'dd/MM/yyyy')
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Mes formations</h1>
        <p className="text-sm text-gray-500 mt-1">Formations auxquelles vous êtes inscrit(e)</p>
      </div>

      <div className="mb-4 flex justify-end">
        <div className="relative w-64">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher une formation..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10 pr-4 py-2 w-full border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          {searching && <div className="absolute right-3 top-1/2 animate-spin h-4 w-4 border-b-2 border-blue-600 rounded-full" />}
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Mes inscriptions</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>
          ) : (
            <>
              <Table columns={columns} data={inscriptions} bordered className="w-full" />
              {totalPages > 1 && (
                <div className="flex justify-center gap-4 mt-4">
                  <button
                    onClick={() => loadMyFormations(currentPage - 1, searchTerm)}
                    disabled={currentPage === 0}
                    className="px-3 py-1 rounded border"
                  >
                    Précédent
                  </button>
                  <span>Page {currentPage + 1} / {totalPages}</span>
                  <button
                    onClick={() => loadMyFormations(currentPage + 1, searchTerm)}
                    disabled={currentPage + 1 >= totalPages}
                    className="px-3 py-1 rounded border"
                  >
                    Suivant
                  </button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} duration={4000} />}
    </div>
  );
};

export default MesFormations;