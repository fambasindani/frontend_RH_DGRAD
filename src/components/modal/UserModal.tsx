// src/components/modal/UserModal.tsx
import React, { useState, useEffect, useCallback } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../Button';
import SearchableSelect from '../SearchableSelect';
import { agentService } from '../../services/agents.service';
import { roleService } from '../../services/roles.service';
import type { Role } from '../../types/role';
import { debounce } from 'lodash';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UserPayload) => Promise<void>;
  initialData?: {
    id?: number;
    agentId?: number;
    roleIds?: number[];
    actif?: boolean;
  };
}

interface UserPayload {
  agentId: number;
  roleIds: number[];
  actif: boolean;
  password?: string;
}

const UserModal: React.FC<UserModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [agentId, setAgentId] = useState<number | null>(initialData?.agentId || null);
  const [roleIds, setRoleIds] = useState<number[]>(initialData?.roleIds || []);
  const [actif, setActif] = useState<boolean>(initialData?.actif ?? true);
  const [password, setPassword] = useState('');
  const [agentOptions, setAgentOptions] = useState<{ value: number; label: string }[]>([]);
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // ✅ Réinitialisation du formulaire quand le modal s'ouvre ou que initialData change
  useEffect(() => {
    if (isOpen) {
      setAgentId(initialData?.agentId || null);
      setRoleIds(initialData?.roleIds || []);
      setActif(initialData?.actif ?? true);
      setPassword('');
      setFieldErrors({});
    }
  }, [isOpen, initialData]);

  // Charger les rôles à l'ouverture
  useEffect(() => {
    if (isOpen && roleOptions.length === 0) {
      roleService.getAllRoles()
        .then(roles => setRoleOptions(roles))
        .catch(console.error);
    }
  }, [isOpen, roleOptions.length]);

  // Charger les agents par défaut
  useEffect(() => {
    if (isOpen && agentOptions.length === 0) {
      agentService.searchAgents({ page: 0, size: 20 })
        .then(response => {
          const opts = response.content.map(a => ({
            value: a.id,
            label: `${a.nom} ${a.prenom} (${a.matricule})`
          }));
          setAgentOptions(opts);
        })
        .catch(console.error);
    }
  }, [isOpen, agentOptions.length]);

  const searchAgents = useCallback(
    debounce(async (keyword: string) => {
      if (!keyword || keyword.length < 2) return;
      setSearching(true);
      try {
        const response = await agentService.searchAgents({ keyword, page: 0, size: 20 });
        const opts = response.content.map(a => ({
          value: a.id,
          label: `${a.nom} ${a.prenom} (${a.matricule})`
        }));
        setAgentOptions(opts);
      } catch (error) {
        console.error(error);
      } finally {
        setSearching(false);
      }
    }, 500),
    []
  );

  const handleAgentSearch = (input: string) => {
    searchAgents(input);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!agentId) errors.agentId = 'L\'agent est obligatoire';
    if (roleIds.length === 0) errors.roleIds = 'Au moins un rôle est requis';
    if (!initialData?.id && !password) errors.password = 'Le mot de passe est obligatoire pour la création';
    if (password && password.length < 6) errors.password = 'Le mot de passe doit faire au moins 6 caractères';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload: UserPayload = {
        agentId: agentId!,
        roleIds,
        actif,
        password: password || undefined,
      };
      await onSave(payload);
      onClose();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Une erreur est survenue';
      setFieldErrors({ _global: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleToggle = (roleId: number) => {
    setRoleIds(prev =>
      prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData?.id ? 'Modifier utilisateur' : 'Ajouter utilisateur'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {fieldErrors._global && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200">
            {fieldErrors._global}
          </div>
        )}

        <SearchableSelect
          label="Agent"
          options={agentOptions}
          value={agentId}
          onChange={(val) => setAgentId(val)}
          isLoading={searching}
          required
          error={fieldErrors.agentId}
          placeholder="Tapez au moins 2 lettres..."
          onInputChange={handleAgentSearch}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rôles</label>
          <div className="flex flex-wrap gap-2 p-3 border rounded-lg border-gray-300">
            {roleOptions.map(role => (
              <label key={role.id} className="inline-flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={roleIds.includes(role.id)}
                  onChange={() => handleRoleToggle(role.id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">{role.nomRole}</span>
              </label>
            ))}
          </div>
          {fieldErrors.roleIds && <p className="mt-1 text-sm text-red-600">{fieldErrors.roleIds}</p>}
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="actif"
            checked={actif}
            onChange={(e) => setActif(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="actif" className="text-sm font-medium text-gray-700">Compte actif</label>
        </div>

        <Input
          label={initialData?.id ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe'}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required={!initialData?.id}
          error={fieldErrors.password}
          placeholder="••••••••"
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            {initialData?.id ? 'Mettre à jour' : 'Créer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default UserModal;