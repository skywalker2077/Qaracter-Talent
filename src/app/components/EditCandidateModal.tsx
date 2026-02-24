import { useState, useEffect } from 'react';
import { X, Save, Loader2, User, Mail, Phone, Briefcase, Building, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';

// Aceita qualquer objeto que tenha pelo menos id, name e email
interface CandidateRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  linkedIn?: string;
  currentRole?: string;
  currentCompany?: string;
  avatarUrl?: string;
  [key: string]: any; // Permite propriedades extras como jobId, stage, etc.
}

interface EditCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: CandidateRecord | null;
  onSuccess: () => void;
}

export function EditCandidateModal({ isOpen, onClose, candidate, onSuccess }: EditCandidateModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    linkedIn: '',
    currentRole: '',
    currentCompany: '',
  });
  const [saving, setSaving] = useState(false);

  // Preencher formulário quando candidato mudar
  useEffect(() => {
    if (candidate) {
      setFormData({
        name: candidate.name || '',
        email: candidate.email || '',
        phone: candidate.phone || '',
        linkedIn: candidate.linkedIn || '',
        currentRole: candidate.currentRole || '',
        currentCompany: candidate.currentCompany || '',
      });
    }
  }, [candidate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!candidate) return;

    // Validações
    if (!formData.name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('Email é obrigatório');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Email inválido');
      return;
    }

    setSaving(true);

    try {
      console.log('[EDIT-CANDIDATE] Updating candidate:', candidate.id);
      console.log('[EDIT-CANDIDATE] Original email:', candidate.email);
      console.log('[EDIT-CANDIDATE] New data:', formData);

      // ✅ AWAIT para getAuthHeaders()
      const headers = await getAuthHeaders();
      console.log('[EDIT-CANDIDATE] Headers:', headers);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || undefined,
        linkedIn: formData.linkedIn.trim() || undefined,
        currentRole: formData.currentRole.trim() || undefined,
        currentCompany: formData.currentCompany.trim() || undefined,
      };
      
      console.log('[EDIT-CANDIDATE] Payload to send:', payload);
      console.log('[EDIT-CANDIDATE] Payload stringified:', JSON.stringify(payload));

      const response = await fetch(`${API_BASE_URL}/candidates/${candidate.id}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(payload),
      });

      console.log('[EDIT-CANDIDATE] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[EDIT-CANDIDATE] Error response:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          throw new Error('Erro ao atualizar candidato');
        }
        
        throw new Error(errorData.error || 'Erro ao atualizar candidato');
      }

      const data = await response.json();
      console.log('[EDIT-CANDIDATE] ✅ Success response:', data);

      toast.success(`✅ ${data.message || 'Candidato atualizado com sucesso!'}`);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('[EDIT-CANDIDATE] Error:', error);
      toast.error(error.message || 'Erro ao atualizar candidato');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !candidate) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-purple-700">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <User className="w-6 h-6" />
              Editar Candidato
            </h2>
            <p className="text-purple-100 text-sm mt-1">Atualize as informações do candidato</p>
          </div>
          <button
            onClick={onClose}
            disabled={saving}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nome Completo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-purple-600" />
              Nome Completo *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: João da Silva"
              required
              disabled={saving}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600" />
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: joao@email.com"
              required
              disabled={saving}
            />
            <p className="text-xs text-gray-500 mt-1">
              ⚠️ Alterar o email não afetará candidaturas existentes
            </p>
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Phone className="w-4 h-4 text-purple-600" />
              Telefone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: (11) 98765-4321"
              disabled={saving}
            />
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-purple-600" />
              LinkedIn
            </label>
            <input
              type="url"
              value={formData.linkedIn}
              onChange={(e) => setFormData({ ...formData, linkedIn: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: https://linkedin.com/in/joaosilva"
              disabled={saving}
            />
          </div>

          {/* Cargo Atual */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-purple-600" />
              Cargo Atual
            </label>
            <input
              type="text"
              value={formData.currentRole}
              onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: Desenvolvedor Full Stack"
              disabled={saving}
            />
          </div>

          {/* Empresa Atual */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Building className="w-4 h-4 text-purple-600" />
              Empresa Atual
            </label>
            <input
              type="text"
              value={formData.currentCompany}
              onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              placeholder="Ex: Tech Corp"
              disabled={saving}
            />
          </div>

          {/* Aviso */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-900">
              <strong>📝 Observação:</strong> As alterações serão aplicadas em todas as candidaturas deste candidato no sistema.
            </p>
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Alterações
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}