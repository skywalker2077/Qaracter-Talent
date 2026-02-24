import { Candidate } from '@/app/types';
import type { Interview } from '@/app/types';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Mail, Phone, DollarSign, FileText, Calendar, Briefcase, TrendingUp, Edit } from 'lucide-react';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import { useState, useEffect } from 'react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';

interface CandidateDetailsModalProps {
  candidate: Candidate | null;
  open: boolean;
  onClose: () => void;
  onEdit?: (candidate: Candidate) => void;
}

const STAGE_LABELS: Record<string, string> = {
  'hunting': 'Hunting',
  'approach': 'Abordados',
  'screening': 'Talentos inscritos',
  'technical': 'Fit Técnico',
  'manager_interview': 'Fit Cultural',
  'client_interview': 'Gestor Cliente',
  'background_check': 'Background Check',
  'offer': 'Oferta',
  'approved': 'Aprovado',
  'rejected': 'Rejeitado',
};

const INTERVIEW_TYPE_LABELS: Record<string, string> = {
  'cultural': 'Fit Cultural',
  'technical': 'Fit Técnico',
  'manager': 'Gestor Cliente',
};

export function CandidateDetailsModal({ candidate, open, onClose, onEdit }: CandidateDetailsModalProps) {
  const [otherApplications, setOtherApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loadingInterviews, setLoadingInterviews] = useState(false);
  
  // Buscar outras vagas do candidato quando o modal abrir
  useEffect(() => {
    if (open && candidate) {
      loadOtherApplications();
      loadInterviews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, candidate?.id]);

  const loadOtherApplications = async () => {
    if (!candidate?.email) return;
    
    try {
      setLoadingApplications(true);
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_BASE_URL}/candidates/by-email/${encodeURIComponent(candidate.email)}`,
        { headers }
      );
      
      if (response.ok) {
        const data = await response.json();
        // Filtrar apenas aplicações de outras vagas
        const others = (data.candidates || []).filter((c: any) => c.jobId !== candidate.jobId);
        setOtherApplications(others);
      }
    } catch (error) {
      console.error('Error loading other applications:', error);
    } finally {
      setLoadingApplications(false);
    }
  };

  const loadInterviews = async () => {
    if (!candidate?.id) return;
    
    try {
      setLoadingInterviews(true);
      console.log('[LOAD-INTERVIEWS] Buscando entrevistas para candidato:', candidate.id);
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_BASE_URL}/interviews/candidate/${candidate.id}`,
        { headers }
      );
      
      console.log('[LOAD-INTERVIEWS] Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('[LOAD-INTERVIEWS] Entrevistas encontradas:', data.interviews?.length || 0);
        console.log('[LOAD-INTERVIEWS] 📦 Dados completos recebidos:', data.interviews);
        setInterviews(data.interviews || []);
        console.log('[LOAD-INTERVIEWS] ✅ Estado atualizado com', data.interviews?.length || 0, 'entrevistas');
      }
    } catch (error) {
      console.error('[LOAD-INTERVIEWS] Error loading interviews:', error);
    } finally {
      setLoadingInterviews(false);
    }
  };

  const formatCurrency = (value?: number) => {
    if (!value) return 'Não informado';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Data não informada';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const handleDownloadCV = () => {
    if (candidate.resumeUrl) {
      window.open(candidate.resumeUrl, '_blank');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0" aria-describedby="candidate-details-description">
        {!candidate ? (
          <>
            <DialogTitle className="sr-only">Detalhes do Candidato</DialogTitle>
            <DialogDescription id="candidate-details-description" className="sr-only">
              Nenhum candidato selecionado
            </DialogDescription>
          </>
        ) : (
          <>
            {/* Accessibility - Hidden description for screen readers */}
            <DialogTitle className="sr-only">Detalhes do Candidato {candidate.name}</DialogTitle>
            <DialogDescription id="candidate-details-description" className="sr-only">
              Visualize informações detalhadas do candidato incluindo dados pessoais, experiência profissional e histórico de aplicações
            </DialogDescription>
            
            {/* Header com fundo branco */}
            <div className="p-6 pb-4">
              <div className="flex items-start gap-3 mb-2">
                <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                  {candidate.avatarUrl ? (
                    <ImageWithFallback
                      src={candidate.avatarUrl}
                      alt={candidate.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-purple-600 text-white font-semibold text-xl">
                      {candidate.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <DialogTitle className="text-xl font-bold text-gray-900 mb-1">
                    {candidate.name}
                  </DialogTitle>
                  <p className="text-sm text-gray-600">
                    {STAGE_LABELS[candidate.stage] || candidate.stage}
                  </p>
                </div>
              </div>
              <DialogDescription className="text-sm text-gray-500">
                Informações completas do candidato, histórico e avaliação
              </DialogDescription>
            </div>

            {/* Conteúdo com scroll */}
            <div className="px-6 pb-6 space-y-4">
              {/* Botão de editar candidato */}
              {onEdit && (
                <Button
                  onClick={() => {
                    onEdit(candidate);
                    onClose();
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Editar Candidato
                </Button>
              )}

              {/* Currículo */}
              {candidate.resumeUrl && (
                <div className="bg-purple-50 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Currículo Anexado</p>
                      <p className="text-xs text-gray-600">{candidate.resumeName || 'Profile (13).pdf'}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleDownloadCV}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Baixar CV
                  </Button>
                </div>
              )}

              {/* Email */}
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{candidate.email}</span>
              </div>

              {/* Telefone */}
              {candidate.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700">{candidate.phone}</span>
                </div>
              )}

              {/* Pretensão Salarial */}
              <div className="flex items-center gap-3 text-sm">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">
                  Pretensão Salarial: {formatCurrency(candidate.expectedSalary)}
                </span>
              </div>

              {/* Histórico */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Histórico do Processo</h4>
                <div className="space-y-3">
                  {/* Histórico de mudanças */}
                  {candidate.history && candidate.history.length > 0 ? (
                    candidate.history.map((item, index) => {
                      console.log('[HISTORY-ITEM]', index, ':', item);
                      console.log('[HISTORY-ITEM] by:', item.by);
                      
                      return (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3 text-sm text-gray-600 mb-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{formatDate(item.timestamp)}</span>
                          <span>—</span>
                          <span className="font-medium text-gray-900">
                            {STAGE_LABELS[item.stage] || item.stage}
                          </span>
                          {item.action && (
                            <span className={`ml-auto px-2 py-0.5 rounded text-xs font-medium ${
                              item.action === 'approved' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {item.action === 'approved' ? 'Aprovado' : 'Reprovado'}
                            </span>
                          )}
                        </div>
                        
                        {/* Nome do responsável pela ação */}
                        {item.by && item.by !== 'system' && item.by !== 'Sistema' && (
                          <div className="flex items-center gap-2 mt-2 pl-7">
                            <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-orange-700">
                                {item.by.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                              </span>
                            </div>
                            <span className="text-xs font-medium text-gray-700">
                              Por: {item.by}
                            </span>
                          </div>
                        )}
                        
                        {item.observations && (
                          <div className="mt-3 pl-7 pt-2 border-t border-gray-200">
                            <p className="text-xs font-medium text-gray-700 mb-1">Observações:</p>
                            <p className="text-xs text-gray-600 whitespace-pre-wrap">{item.observations}</p>
                          </div>
                        )}
                        {item.notes && !item.observations && (
                          <p className="text-xs text-gray-600 mt-2 pl-7">
                            <span className="font-medium">Notas:</span> {item.notes}
                          </p>
                        )}
                      </div>
                      );
                    })
                  ) : (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center gap-3 text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{formatDate(candidate.createdAt)}</span>
                        <span>—</span>
                        <span className="font-medium text-gray-900">
                          Talentos inscritos
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Entrevistas */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Entrevistas Agendadas
                </h4>
                {console.log('[RENDER-INTERVIEWS] 🎨 Renderizando seção de entrevistas')}
                {console.log('[RENDER-INTERVIEWS] loadingInterviews:', loadingInterviews)}
                {console.log('[RENDER-INTERVIEWS] interviews:', interviews)}
                {console.log('[RENDER-INTERVIEWS] interviews.length:', interviews?.length)}
                <div className="space-y-3">
                  {loadingInterviews ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                      <p className="text-sm text-gray-500 mt-2">Carregando entrevistas...</p>
                    </div>
                  ) : interviews && interviews.length > 0 ? (
                    interviews.map((interview, index) => {
                      const isPast = new Date(`${interview.date}T${interview.time}`) < new Date();
                      
                      return (
                        <div 
                          key={interview.id || index} 
                          className={`p-4 rounded-lg border-2 ${
                            isPast ? 'bg-gray-100 border-gray-300' : 'bg-blue-50 border-blue-300'
                          }`}
                        >
                          {/* Header da entrevista */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className={`p-2 rounded-lg ${
                                isPast ? 'bg-gray-300' : 'bg-blue-500'
                              }`}>
                                <Calendar className="w-4 h-4 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-gray-900">
                                  {INTERVIEW_TYPE_LABELS[interview.type] || interview.type}
                                </p>
                                <p className="text-xs text-gray-600">{interview.jobTitle}</p>
                              </div>
                            </div>
                            <Badge variant={isPast ? 'secondary' : 'default'} className={isPast ? 'bg-gray-400' : 'bg-green-500'}>
                              {interview.status === 'scheduled' ? (isPast ? 'Realizada' : 'Agendada') : interview.status}
                            </Badge>
                          </div>
                          
                          {/* Detalhes */}
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-700">
                              <Calendar className="w-4 h-4 text-blue-600" />
                              <span className="font-medium">{formatDate(interview.date)}</span>
                              <span className="text-gray-500">às</span>
                              <span className="font-medium">{interview.time}</span>
                              <span className="text-gray-500">({interview.duration} min)</span>
                            </div>
                            
                            {interview.meetingLink && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs truncate">
                                  {interview.meetingLink}
                                </a>
                              </div>
                            )}
                            
                            {interview.location && (
                              <div className="flex items-center gap-2 text-gray-700">
                                <svg className="w-4 h-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>{interview.location}</span>
                              </div>
                            )}
                            
                            {interview.notes && (
                              <div className="mt-3 pt-3 border-t border-gray-300">
                                <p className="text-xs font-medium text-gray-700 mb-1">Observações:</p>
                                <p className="text-xs text-gray-600 whitespace-pre-wrap">{interview.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="bg-gray-100 p-4 rounded-lg text-center">
                      <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 font-medium">Nenhuma entrevista agendada</p>
                      <p className="text-xs text-gray-500 mt-1">As entrevistas agendadas aparecerão aqui</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notas (se houver) */}
              {candidate.notes && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Observações</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{candidate.notes}</p>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}