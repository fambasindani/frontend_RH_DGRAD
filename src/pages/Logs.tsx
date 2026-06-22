// src/pages/Logs.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { FaEye } from 'react-icons/fa';
import { logsService } from '../services/logs.service';
import type { LogResponse } from '../types/log';
import Input from '../components/ui/Input';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import Button from '../components/Button';
import Modal from '../components/ui/Modal';
import { debounce } from 'lodash';
import Toast from '../components/Toast';

const Logs: React.FC = () => {
  const [logs, setLogs] = useState<LogResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // État pour le modal de détails
  const [selectedLog, setSelectedLog] = useState<LogResponse | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchLogs = async (keyword = searchKeyword, pageNum = page) => {
    setLoading(true);
    try {
      const response = await logsService.getLogs({
        page: pageNum,
        size: pageSize,
        keyword: keyword || undefined,
      });
      setLogs(response.content || []);
      setTotalElements(response.totalElements || 0);
      setTotalPages(response.totalPages || 0);
    } catch (error) {
      console.error(error);
      showToast('Erreur lors du chargement des logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((keyword: string) => {
      setPage(0);
      fetchLogs(keyword, 0);
    }, 400),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchKeyword(value);
    debouncedSearch(value);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
      fetchLogs(searchKeyword, newPage);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const openDetails = (log: LogResponse) => {
    setSelectedLog(log);
    setDetailsModalOpen(true);
  };

  const closeDetails = () => {
    setDetailsModalOpen(false);
    setSelectedLog(null);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Journal des logs</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} entrée(s)</p>
        </div>
      </div>

      <div className="mb-4 flex justify-end">
        <div className="relative w-72">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Rechercher par action, IP, description..."
            value={searchKeyword}
            onChange={handleSearchChange}
            className="pl-10 pr-4"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Historique des événements</h2>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucun log trouvé</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Utilisateur</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">IP</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, index) => {
                      const rowIndex = page * pageSize + index + 1;
                      return (
                        <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">{rowIndex}</td>
                          <td className="px-4 py-3 font-medium">{log.username}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                              log.action === 'LOGIN' ? 'bg-green-100 text-green-800' :
                              log.action === 'LOGIN_FAILED' ? 'bg-red-100 text-red-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {log.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-500 max-w-xs truncate" title={log.description}>
                            {log.description}
                          </td>
                          <td className="px-4 py-3 text-gray-500">{log.ipAddress}</td>
                          <td className="px-4 py-3 text-gray-500">{formatDate(log.createdAt)}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => openDetails(log)}
                              className="p-2 rounded-lg hover:bg-blue-50 transition"
                              title="Voir les détails"
                            >
                              <FaEye className="text-blue-600 h-4 w-4" />
                            </button>
                          </td>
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

      {/* Modal de détails */}
      <Modal
        isOpen={detailsModalOpen}
        onClose={closeDetails}
        title="Détails du log"
        size="lg"
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">ID</p>
                <p className="text-sm text-gray-900">{selectedLog.id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Utilisateur</p>
                <p className="text-sm text-gray-900">{selectedLog.username}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Action</p>
                <p className="text-sm text-gray-900">{selectedLog.action}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">IP</p>
                <p className="text-sm text-gray-900">{selectedLog.ipAddress}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-gray-500">Description</p>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded border border-gray-200">
                  {selectedLog.description}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-gray-500">User Agent</p>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded border border-gray-200 break-all">
                  {selectedLog.userAgent}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-gray-500">Date</p>
                <p className="text-sm text-gray-900">{formatDate(selectedLog.createdAt)}</p>
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={closeDetails}>Fermer</Button>
            </div>
          </div>
        )}
      </Modal>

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

export default Logs;