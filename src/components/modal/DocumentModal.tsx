import React, { useState, useRef, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../Button';
import { FaFile, FaImage, FaFilePdf, FaTrash } from 'react-icons/fa';

// Types
export interface DocumentDto {
  id: number;
  intitule: string;
  cheminFichier: string;
}

export interface DocumentPayload {
  idAgent: number;
  intitule: string;
  fichier?: File;
}

interface DocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: DocumentPayload) => void;
  document?: DocumentDto;
  agentId: number;
}

const DocumentModal: React.FC<DocumentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  document,
  agentId
}) => {

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ Initialisation directe depuis props
  const [intitule, setIntitule] = useState<string>(document?.intitule || '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<{
    intitule?: string;
    fichier?: string;
  }>({});

  // ✅ Reset DOM file input uniquement (pas de setState)
  useEffect(() => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [isOpen]);

  // Cleanup preview
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/') && selectedFile.type !== 'application/pdf') {
      setErrors(prev => ({ ...prev, fichier: 'Seuls les images et PDF sont autorisés' }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);

    if (selectedFile.type.startsWith('image/')) {
      setPreview(objectUrl);
    } else {
      setPreview(null);
    }

    setErrors(prev => ({ ...prev, fichier: undefined }));
  };

  const handleRemoveFile = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);

    setErrors(prev => ({ ...prev, fichier: undefined }));

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: typeof errors = {};

    if (!intitule.trim()) {
      newErrors.intitule = 'L’intitulé est obligatoire';
    }

    if (!document && !file) {
      newErrors.fichier = 'Veuillez sélectionner un fichier';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const payload: DocumentPayload = {
      idAgent: agentId,
      intitule,
      fichier: file || undefined,
    };

    onSave(payload);
    onClose();
  };

  const getFileIcon = () => {
    if (!file) return <FaFile className="text-gray-400" />;
    if (file.type.startsWith('image/')) return <FaImage className="text-blue-500" />;
    if (file.type === 'application/pdf') return <FaFilePdf className="text-red-500" />;
    return <FaFile className="text-gray-500" />;
  };

  return (
    <Modal
      key={document?.id || 'new'} // ✅ remount complet
      isOpen={isOpen}
      onClose={onClose}
      title={document ? 'Modifier document' : 'Ajouter document'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Intitulé */}
        <div>
          <Input
            label="Intitulé"
            value={intitule}
            onChange={(e) => setIntitule(e.target.value)}
            required
            className={errors.intitule ? 'border border-red-500' : ''}
          />
          {errors.intitule && (
            <p className="text-red-500 text-sm mt-1">{errors.intitule}</p>
          )}
        </div>

        {/* Fichier */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fichier
          </label>

          <div className="flex items-center space-x-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className={`block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 ${
                errors.fichier ? 'border border-red-500' : ''
              }`}
            />

            {file && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleRemoveFile}
              >
                <FaTrash className="text-red-500" />
              </Button>
            )}
          </div>

          {errors.fichier && (
            <p className="text-red-500 text-sm mt-1">{errors.fichier}</p>
          )}
        </div>

        {/* Preview image */}
        {preview && file?.type.startsWith('image/') && (
          <div className="mt-2">
            <p className="text-sm text-gray-500 mb-1">Aperçu :</p>
            <img
              src={preview}
              alt="Aperçu"
              className="max-h-40 rounded-lg border border-gray-200"
            />
          </div>
        )}

        {/* Preview PDF */}
        {file && file.type === 'application/pdf' && (
          <div className="mt-2">
            <p className="text-sm text-gray-500 mb-1">Aperçu PDF :</p>
            <embed
              src={URL.createObjectURL(file)}
              type="application/pdf"
              width="100%"
              height="200"
              className="rounded-lg border border-gray-200"
            />
          </div>
        )}

        {/* Fichier non image/pdf */}
        {file && !file.type.startsWith('image/') && file.type !== 'application/pdf' && (
          <div className="mt-2 flex items-center p-2 bg-gray-50 rounded-lg">
            {getFileIcon()}
            <span className="ml-2 text-sm text-gray-700">{file.name}</span>
            <span className="ml-2 text-xs text-gray-500">
              ({(file.size / 1024).toFixed(1)} Ko)
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>

          <Button type="submit" variant="primary">
            Enregistrer
          </Button>
        </div>

      </form>
    </Modal>
  );
};

export default DocumentModal;