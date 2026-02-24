import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { Search, Users, Mail, Phone, Briefcase, Building, Layers, ExternalLink, UserPlus, X } from 'lucide-react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { toast } from 'sonner';
import { Job } from '@/app/types';

interface CandidateApplication {
  applicationId: string;
  jobId: string;
  jobTitle: string;
  jobClient: string;
  stage: string;
  source?: string;
  expectedSalary?: number;
  agreedSalary?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface CandidateRecord {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  linkedIn?: string;
  avatarUrl?: string;
  currentRole?: string;
  currentCompany?: string;
  resumeUrl?: string;
  resumeName?: string;
  createdAt: string;
  applications: CandidateApplication[];
  totalApplications: number;
}

interface CandidatePickerModalProps {
  open: boolean;
  onClose: () => void;
  currentJob: Job;
  onSelectCandidate: (candidate: CandidateRecord) => void;
  isLoading?: boolean;
}

export function CandidatePickerModal({ 
  open, 
  onClose, 
  currentJob, 
  onSelectCandidate,
  isLoading = false 
}: CandidatePickerModalProps) {
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<CandidateRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadCandidates();
    }
  }, [open]);

  useEffect(() => {
    // Filtrar candidatos com base no termo de busca
    if (!searchTerm.trim()) {
      setFilteredCandidates(candidates);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = candidates.filter(candidate => 
      candidate.name.toLowerCase().includes(term) ||
      candidate.email.toLowerCase().includes(term) ||
      candidate.phone?.toLowerCase().includes(term) ||
      candidate.currentRole?.toLowerCase().includes(term) ||
      candidate.currentCompany?.toLowerCase().includes(term)
    );
    setFilteredCandidates(filtered);
  }, [searchTerm, candidates]);

  const loadCandidates = async () => {
    try {
      setLoading(true);
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/search`, { headers }); // ✅ FIX: Rota correta
      
      console.log('[CANDIDATE-PICKER] Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[CANDIDATE-PICKER] Error response:', errorText);
        throw new Error('Erro ao carregar candidatos');
      }
      
      const data = await response.json();
      
      console.log('[CANDIDATE-PICKER] Raw data from server:', data.candidates?.length, 'records');
      
      // DEDUPLICAÇÃO AGRESSIVA: Usar email como chave única
      const candidatesByEmail = new Map<string, CandidateRecord>();
      
      (data.candidates || []).forEach((candidate: CandidateRecord, index: number) => {
        const email = candidate.email.toLowerCase().trim();
        
        console.log(`[CANDIDATE-PICKER] Processing candidate ${index}:`, {
          id: candidate.id,
          email: email,
          name: candidate.name,
          applications: candidate.applications.length
        });
        
        const existing = candidatesByEmail.get(email);
        
        if (!existing) {
          // Novo candidato - forçar ID único baseado no email
          const hashId = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0).toString(36);
          candidatesByEmail.set(email, {
            ...candidate,
            id: `candidate-${hashId}` // Forçar ID único
          });
          console.log(`[CANDIDATE-PICKER] ✅ Added new candidate with ID: candidate-${hashId}`);
        } else {
          // Candidato duplicado - merge applications
          console.warn(`[CANDIDATE-PICKER] ⚠️ Duplicate email detected:`, email, 'merging applications');
          existing.applications = [...existing.applications, ...candidate.applications];
          existing.totalApplications = existing.applications.length;
          candidatesByEmail.set(email, existing);
        }
      });
      
      const uniqueCandidates = Array.from(candidatesByEmail.values());
      
      // Verificar IDs finais
      const ids = uniqueCandidates.map(c => c.id);
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      
      if (duplicateIds.length > 0) {
        console.error('[CANDIDATE-PICKER] ❌ DUPLICATE IDs FOUND:', duplicateIds);
      } else {
        console.log('[CANDIDATE-PICKER] ✅ All IDs are unique');
      }
      
      setCandidates(uniqueCandidates);
      setFilteredCandidates(uniqueCandidates);
      
      console.log('[CANDIDATE-PICKER] Final unique candidates:', uniqueCandidates.length);
      console.log('[CANDIDATE-PICKER] Candidate IDs:', ids);
    } catch (error: any) {
      console.error('[CANDIDATE-PICKER] Error:', error);
      toast.error('Erro ao carregar banco de dados de candidatos');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-red-500',
      'bg-orange-500',
      'bg-yellow-500',
      'bg-green-500',
      'bg-teal-500',
      'bg-blue-500',
      'bg-indigo-500',
      'bg-purple-500',
      'bg-pink-500',
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isAlreadyInJob = (candidate: CandidateRecord) => {
    return candidate.applications.some(app => app.jobId === currentJob.id);
  };

  const handleSelectCandidate = (candidate: CandidateRecord) => {
    if (isAlreadyInJob(candidate)) {
      toast.error(`${candidate.name} já está participando desta vaga`);
      return;
    }
    onSelectCandidate(candidate);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Users className="w-6 h-6 text-purple-600" />
            Adicionar Candidato do Banco de Dados
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600 mt-2">
            Selecione um candidato existente para adicionar à vaga{' '}
            <span className="font-semibold text-gray-900">"{currentJob.title}"</span>
          </DialogDescription>
        </DialogHeader>

        {/* Barra de Busca */}
        <div className="px-6 py-3 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar por nome, email, telefone, cargo ou empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="mt-2 text-sm text-gray-600">
            {loading ? (
              <span>Carregando candidatos...</span>
            ) : (
              <span>
                Mostrando <span className="font-semibold">{filteredCandidates.length}</span> de {candidates.length} candidatos
              </span>
            )}
          </div>
        </div>

        {/* Lista de Candidatos */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando candidatos...</p>
              </div>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'Nenhum candidato encontrado' : 'Nenhum candidato no banco de dados'}
              </h3>
              <p className="text-sm text-gray-600">
                {searchTerm 
                  ? 'Tente ajustar os termos de busca' 
                  : 'Cadastre candidatos em vagas para vê-los aqui'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCandidates.map((candidate) => {
                const alreadyInJob = isAlreadyInJob(candidate);
                
                return (
                  <div
                    key={candidate.id}
                    className={`bg-white rounded-lg border-2 transition-all ${
                      alreadyInJob 
                        ? 'border-gray-200 opacity-50 cursor-not-allowed' 
                        : 'border-gray-200 hover:border-purple-300 hover:shadow-md cursor-pointer'
                    }`}
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                          {candidate.avatarUrl ? (
                            <img
                              src={candidate.avatarUrl}
                              alt={candidate.name}
                              className="w-14 h-14 rounded-full object-cover border-2 border-gray-200"
                            />
                          ) : (
                            <div className={`w-14 h-14 rounded-full ${getAvatarColor(candidate.name)} flex items-center justify-center text-white font-bold text-lg`}>
                              {getInitials(candidate.name)}
                            </div>
                          )}
                        </div>

                        {/* Informações */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                                {candidate.name}
                                {candidate.totalApplications > 1 && (
                                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded-full flex items-center gap-1">
                                    <Layers className="w-3 h-3" />
                                    {candidate.totalApplications}
                                  </span>
                                )}
                              </h3>
                              <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                                {candidate.currentRole && (
                                  <span className="flex items-center gap-1">
                                    <Briefcase className="w-3.5 h-3.5" />
                                    {candidate.currentRole}
                                  </span>
                                )}
                                {candidate.currentCompany && (
                                  <span className="flex items-center gap-1">
                                    <Building className="w-3.5 h-3.5" />
                                    {candidate.currentCompany}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Contatos */}
                          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5" />
                              {candidate.email}
                            </span>
                            {candidate.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5" />
                                {candidate.phone}
                              </span>
                            )}
                            {candidate.linkedIn && (
                              <a
                                href={candidate.linkedIn}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                LinkedIn
                              </a>
                            )}
                          </div>

                          {/* Status e Ação */}
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              {alreadyInJob ? (
                                <Badge className="bg-yellow-100 text-yellow-700">
                                  Já está nesta vaga
                                </Badge>
                              ) : (
                                <span className="text-green-600 font-medium">
                                  ✓ Disponível para adicionar
                                </span>
                              )}
                            </div>
                            <Button
                              onClick={() => handleSelectCandidate(candidate)}
                              disabled={alreadyInJob || isLoading}
                              size="sm"
                              className={
                                alreadyInJob 
                                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                  : 'bg-purple-600 hover:bg-purple-700 text-white'
                              }
                            >
                              {isLoading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Adicionando...
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-4 h-4 mr-1" />
                                  Adicionar à Vaga
                                </>
                              )}
                            </Button>
                          </div>

                          {/* Preview de outras vagas */}
                          {candidate.applications.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              <p className="text-xs text-gray-500 mb-2">Participando de:</p>
                              <div className="flex flex-wrap gap-1.5">
                                {candidate.applications.slice(0, 3).map((app, idx) => (
                                  <span
                                    key={`${candidate.id}-app-picker-${app.jobId}-${app.applicationId}-${idx}`}
                                    className={`px-2 py-1 text-xs rounded ${
                                      app.jobId === currentJob.id 
                                        ? 'bg-yellow-100 text-yellow-700 font-medium' 
                                        : 'bg-gray-100 text-gray-700'
                                    }`}
                                  >
                                    {app.jobTitle}
                                  </span>
                                ))}
                                {candidate.applications.length > 3 && (
                                  <span className="px-2 py-1 text-xs bg-purple-50 text-purple-700 rounded">
                                    +{candidate.applications.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              💡 Candidatos já participando desta vaga não podem ser adicionados novamente
            </p>
            <Button
              onClick={onClose}
              variant="outline"
              disabled={isLoading}
            >
              <X className="w-4 h-4 mr-1" />
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}