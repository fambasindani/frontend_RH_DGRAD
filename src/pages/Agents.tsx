import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { agentService } from '../services/agents.service';
import type { Agent } from '../types/agent';
import Table from '../components/ui/Table';
import type { Column } from '../components/ui/Table';
import Button from '../components/Button';
import Card, { CardHeader, CardBody } from '../components/ui/Card';
import { FaEye, FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import api from '../types/api';

const BACKEND_URL = api.defaults.baseURL?.replace(/\/api$/, '');

const Agents: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // Récupérer l'utilisateur connecté
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const isAgent = user?.roles?.includes('AGENT') ?? false;
  const isAdminOrRH = user?.roles?.some(r => r === 'ADMIN' || r === 'RH') ?? false;

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const data = await agentService.getAllAgents();
        setAgents(data);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les agents.');
      } finally {
        setLoading(false);
      }
    };
    fetchAgents();
  }, []);

  // Filtrage par recherche + restriction selon le rôle
  const filteredAgents = agents
    .filter(a =>
      `${a.nom} ${a.postnom} ${a.prenom} ${a.matricule}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .filter(a => {
      if (isAgent) {
        // L'agent ne voit que son propre profil
        return a.id === user?.agentId;
      }
      return true; // Admin/RH voient tout
    });

  const columns: Column<Agent>[] = [
    {
      key: 'nom',
      header: 'Agent',
      render: (_, row) => {
        const initials = `${row.nom[0]}${row.prenom[0]}`.toUpperCase();
        return (
          <div className="flex items-center space-x-3">
            {row.photo ? (
              <img
                src={`${BACKEND_URL}${row.photo}`}
                alt="avatar"
                className="h-10 w-10 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white flex items-center justify-center font-semibold shadow">
                {initials}
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-gray-900">
                {row.nom} {row.postnom} {row.prenom}
              </p>
              <p className="text-xs text-gray-500">{row.matricule}</p>
            </div>
          </div>
        );
      }
    },
    {
      key: 'fonction',
      header: 'Fonction',
      render: (_, row) => (
        <span className="text-sm text-gray-700">{row.fonction?.nom || '-'}</span>
      )
    },
    {
      key: 'direction',
      header: 'Direction',
      render: (_, row) => (
        <span className="text-sm text-gray-700">{row.direction?.sigle || '-'}</span>
      )
    },
    {
      key: 'grade',
      header: 'Grade',
      render: (_, row) => (
        <span className="px-2 py-1 text-xs bg-gray-100 rounded-md font-medium">
          {row.grade?.sigle || '-'}
        </span>
      )
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (_, row) => (
        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
          row.statut
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
        }`}>
          {row.statut ? 'Actif' : 'Inactif'}
        </span>
      )
    },
    {
      key: 'id',
      header: '',
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate(`/agents/${row.id}`)}
            className="p-2 rounded-lg hover:bg-blue-50 transition"
            title="Voir détails"
          >
            <FaEye className="text-blue-600" />
          </button>
          {/* Afficher les actions (modifier/supprimer) uniquement pour Admin/RH */}
          {isAdminOrRH && (
            <>
              <button
                onClick={() => navigate(`/agents/edit/${row.id}`)}
                className="p-2 rounded-lg hover:bg-amber-50 transition"
                title="Modifier"
              >
                <FaEdit className="text-amber-600" />
              </button>
              <button
                className="p-2 rounded-lg hover:bg-red-50 transition"
                title="Supprimer"
              >
                <FaTrash className="text-red-600" />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-md">
        {error}
      </div>
    );
  }

  const activeCount = filteredAgents.filter(a => a.statut).length;
  const inactiveCount = filteredAgents.length - activeCount;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Gestion des agents
          </h1>
          <p className="text-sm text-gray-500">
            {filteredAgents.length} agents enregistrés
          </p>
        </div>
        {isAdminOrRH && (
          <Button
            variant="primary"
            onClick={() => navigate('/formagent')}
            icon={<FaPlus />}
            className="shadow-md"
          >
            Nouvel agent
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-xl font-bold">{filteredAgents.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Actifs</p>
          <p className="text-xl font-bold text-green-600">{activeCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Inactifs</p>
          <p className="text-xl font-bold text-red-600">{inactiveCount}</p>
        </div>
      </div>

      <Card className="shadow-md border-0">
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Liste des agents
          </h2>
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, prénom, matricule..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64"
            />
          </div>
        </CardHeader>
        <CardBody>
          <Table
            columns={columns}
            data={filteredAgents}
            bordered
            className="w-full"
          />
        </CardBody>
      </Card>
    </div>
  );
};

export default Agents;