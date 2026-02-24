import { useState, useMemo, useEffect } from 'react';
import { Candidate, CandidateStage, Job } from '@/app/types';
import { ExternalLink, TrendingUp, FileText, Pencil, CheckCircle, XCircle, Layers, UserPlus, Mail, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/app/components/ui/badge';
import { ScrollArea } from '@/app/components/ui/scroll-area';
import { CandidateDetailsModal } from '@/app/components/CandidateDetailsModal';
import { CandidateActionModal } from '@/app/components/CandidateActionModal';
import { FeedbackModal } from '@/app/components/FeedbackModal';
import { InterviewScheduleModal } from '@/app/components/InterviewScheduleModal';
import { EditCandidateModal } from '@/app/components/EditCandidateModal';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';

// Helper para formatar datas com segurança
const safeFormatDate = (dateString: string | undefined): string => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return '';
    }
    return formatDistanceToNow(date, { addSuffix: false, locale: ptBR });
  } catch (error) {
    return '';
  }
};

const ALL_STAGES: { key: CandidateStage; label: string; color: string }[] = [
  { key: 'screening', label: 'Talentos inscritos', color: 'bg-purple-50' },
  { key: 'approach', label: 'Abordados', color: 'bg-blue-50' },
  { key: 'manager_interview', label: 'Fit Cultural', color: 'bg-cyan-50' },
  { key: 'technical', label: 'Fit Técnico', color: 'bg-indigo-50' },
  { key: 'client_interview', label: 'Gestor Cliente', color: 'bg-teal-50' },
  { key: 'background_check', label: 'Background Check', color: 'bg-yellow-50' },
  { key: 'offer', label: 'Oferta', color: 'bg-orange-50' },
  { key: 'approved', label: 'Aprovado', color: 'bg-green-50' },
  { key: 'rejected', label: 'Reprovados', color: 'bg-red-50' },
];

// Função para gerar cores de avatar baseadas no nome
function getAvatarColor(name: string): string {
  const colors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-indigo-500',
    'bg-cyan-500',
    'bg-green-500',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

// Função para obter iniciais do nome
function getInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Simula tags de habilidades/status
function getSkillTags(candidate: Candidate): { label: string; color: string }[] {
  const tags: { label: string; color: string }[] = [];
  
  // Tag de prioridade baseada em score
  if (candidate.scores?.overall && candidate.scores.overall >= 4) {
    tags.push({ label: 'Priorizado', color: 'bg-blue-100 text-blue-700' });
  }
  
  // Tag de hunting
  if (candidate.stage === 'hunting' || candidate.stage === 'approach') {
    tags.push({ label: 'Hunting', color: 'bg-orange-100 text-orange-700' });
  }
  
  // Gera skills de forma DETERMINÍSTICA baseado no ID do candidato
  const skills = ['React', 'Node.js', 'Dart', 'Firebase', 'PostgreSQL', 'Flutter', 'Python', 'TypeScript'];
  
  // Usar ID do candidato para gerar um "seed" consistente
  const seed = candidate.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const numSkills = (seed % 3) + 1; // 1 a 3 skills
  const selectedSkills: string[] = [];
  
  for (let i = 0; i < numSkills; i++) {
    const index = (seed + i) % skills.length;
    selectedSkills.push(skills[index]);
  }
  
  selectedSkills.forEach(skill => {
    if (skill === 'React') tags.push({ label: skill, color: 'bg-cyan-100 text-cyan-700' });
    else if (skill === 'Node.js') tags.push({ label: skill, color: 'bg-green-100 text-green-700' });
    else if (skill === 'Dart' || skill === 'Flutter') tags.push({ label: skill, color: 'bg-orange-100 text-orange-700' });
    else if (skill === 'PostgreSQL' || skill === 'Firebase') tags.push({ label: skill, color: 'bg-pink-100 text-pink-700' });
    else tags.push({ label: skill, color: 'bg-gray-100 text-gray-700' });
  });
  
  return tags.slice(0, 4); // Máximo 4 tags
}

interface CandidateCardProps {
  candidate: Candidate;
  isLastStage: boolean;
  onCardClick: (candidate: Candidate) => void;
  onEditClick: (candidate: Candidate) => void;
  onApprove: (candidate: Candidate) => void;
  onReject: (candidate: Candidate) => void;
  onSendFeedback?: (candidate: Candidate) => void;
  onScheduleInterview?: (candidate: Candidate) => void;
}

function CandidateCard({ candidate, isLastStage, onCardClick, onEditClick, onApprove, onReject, onSendFeedback, onScheduleInterview }: CandidateCardProps) {
  const initials = getInitials(candidate.name);
  const avatarColor = getAvatarColor(candidate.name);
  const tags = getSkillTags(candidate);
  const [otherApplicationsCount, setOtherApplicationsCount] = useState(0);
  
  // Buscar número de outras aplicações do candidato
  useEffect(() => {
    const fetchOtherApplications = async () => {
      if (!candidate.email) return;
      
      try {
        const headers = await getAuthHeaders();
        const response = await fetch(
          `${API_BASE_URL}/candidates/by-email/${encodeURIComponent(candidate.email)}`,
          { headers }
        );
        
        if (response.ok) {
          const data = await response.json();
          // Conta todas as aplicações menos a atual
          const others = (data.candidates || []).filter((c: any) => c.jobId !== candidate.jobId);
          setOtherApplicationsCount(others.length);
        }
      } catch (error) {
        // Silenciosamente ignora erro
      }
    };
    
    fetchOtherApplications();
  }, [candidate.email, candidate.jobId]);
  
  // Calcula tempo relativo
  const timeAgo = safeFormatDate(candidate.createdAt);

  // Alto fit se score >= 4
  const isHighFit = candidate.scores?.overall && candidate.scores.overall >= 4;

  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all group relative">
      {/* Badge de múltiplas vagas - canto superior direito */}
      {otherApplicationsCount > 0 && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1 border-2 border-white">
            <Layers className="w-3 h-3" />
            +{otherApplicationsCount}
          </div>
        </div>
      )}
      
      {/* Card clicável para ver detalhes */}
      <div onClick={() => onCardClick(candidate)} className="cursor-pointer p-3">
        {/* Header compacto - iniciais + nome */}
        <div className="flex items-start gap-2 mb-2">
          {/* Avatar pequeno com iniciais */}
          <div className="flex-shrink-0">
            {candidate.avatarUrl ? (
              <img 
                src={candidate.avatarUrl} 
                alt={candidate.name}
                className="w-8 h-8 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white font-semibold text-xs`}>
                {initials}
              </div>
            )}
          </div>
          
          {/* Nome e link */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 group/name">
              <span className="font-medium text-sm text-gray-900 truncate group-hover/name:text-blue-600 transition-colors">
                {candidate.name}
              </span>
              <ExternalLink className="w-3 h-3 text-gray-400 opacity-0 group-hover/name:opacity-100 transition-opacity flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Tag especial de prioridade para multi-pipeline */}
        {otherApplicationsCount > 0 && (
          <div className="mb-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1">
              ⭐ Multi-Pipeline
            </span>
          </div>
        )}

        {/* Tags de habilidades - mais compactas */}
        <div className="flex flex-wrap gap-1 mb-2.5">
          {tags.slice(0, 4).map((tag, idx) => (
            <span
              key={idx}
              className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${tag.color}`}
            >
              {tag.label}
            </span>
          ))}
        </div>

        {/* Informações extras em uma linha */}
        <div className="flex items-center justify-between text-[11px] text-gray-500">
          <span>⏱ {timeAgo}</span>
          {candidate.stage === 'screening' && (
            <span className="text-blue-600 font-medium">Hunting</span>
          )}
          {candidate.linkedIn && (
            <span className="text-blue-600 font-medium">LinkedIn</span>
          )}
        </div>
      </div>

      {/* Link "Duvidar" - inspirado na referência */}
      <div className="px-3 pb-2">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onCardClick(candidate);
          }}
          className="text-[11px] text-blue-600 hover:text-blue-700 font-medium hover:underline"
        >
          Visualizar
        </button>
      </div>

      {/* Botões de ação - mais discretos */}
      {!isLastStage && candidate.stage !== 'approved' && candidate.stage !== 'rejected' && (
        <div className="border-t border-gray-100 p-2 flex gap-1.5 bg-gray-50/50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReject(candidate);
            }}
            className="flex-1 px-2 py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-50 rounded border border-red-200 transition-colors flex items-center justify-center gap-1"
          >
            <XCircle className="w-3 h-3" />
            Reprovar
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onApprove(candidate);
            }}
            className="flex-1 px-2 py-1.5 text-[11px] font-medium text-white bg-green-600 hover:bg-green-700 rounded transition-colors flex items-center justify-center gap-1"
          >
            <CheckCircle className="w-3 h-3" />
            Aprovar
          </button>
        </div>
      )}
      
      {/* Botão de feedback para candidatos reprovados */}
      {candidate.stage === 'rejected' && onSendFeedback && (
        <div className="border-t border-gray-100 p-2 bg-red-50/50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSendFeedback(candidate);
            }}
            className="w-full px-2 py-1.5 text-[11px] font-medium text-white bg-purple-600 hover:bg-purple-700 rounded transition-colors flex items-center justify-center gap-1"
          >
            <Mail className="w-3 h-3" />
            Enviar Feedback
          </button>
        </div>
      )}
      
      {/* Botão de agendar entrevista APENAS para Fit Cultural, Fit Técnico e Gestor Cliente */}
      {(candidate.stage === 'manager_interview' || candidate.stage === 'technical' || candidate.stage === 'client_interview') && onScheduleInterview && (
        <div className="border-t border-gray-100 p-2 bg-blue-50/50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onScheduleInterview(candidate);
            }}
            className="w-full px-2 py-1.5 text-[11px] font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors flex items-center justify-center gap-1"
          >
            <Calendar className="w-3 h-3" />
            Agendar Entrevista
          </button>
        </div>
      )}
    </div>
  );
}

interface KanbanColumnProps {
  stage: { key: CandidateStage; label: string; color: string };
  candidates: Candidate[];
  isLastStage: boolean;
  onCardClick: (candidate: Candidate) => void;
  onEditClick: (candidate: Candidate) => void;
  onApprove: (candidate: Candidate) => void;
  onReject: (candidate: Candidate) => void;
  onAddCandidate: () => void;
  onSendFeedback?: (candidate: Candidate) => void;
  onScheduleInterview?: (candidate: Candidate) => void;
}

function KanbanColumn({ stage, candidates, isLastStage, onCardClick, onEditClick, onApprove, onReject, onAddCandidate, onSendFeedback, onScheduleInterview }: KanbanColumnProps) {
  return (
    <div className="flex-shrink-0 w-64 bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header da coluna - mais compacto */}
      <div className="px-3 py-2.5 border-b border-gray-200 bg-gray-50/80">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm text-gray-800">{stage.label}</h3>
          <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs font-semibold min-w-[24px] text-center">
            {candidates.length}
          </span>
        </div>
        
        {/* Botão Adicionar Candidato */}
        {stage.key !== 'approved' && stage.key !== 'rejected' && (
          <button
            onClick={onAddCandidate}
            className="w-full px-2 py-1.5 text-[11px] font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 transition-colors flex items-center justify-center gap-1"
          >
            <UserPlus className="w-3 h-3" />
            Adicionar Candidato
          </button>
        )}
      </div>

      {/* Lista de candidatos com scroll */}
      <ScrollArea className="h-[calc(100vh-380px)]">
        <div className="p-2 space-y-2">
          {candidates.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8 italic">Nenhum candidato</p>
          ) : (
            candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                isLastStage={isLastStage}
                onCardClick={onCardClick}
                onEditClick={onEditClick}
                onApprove={onApprove}
                onReject={onReject}
                onSendFeedback={onSendFeedback}
                onScheduleInterview={onScheduleInterview}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

interface KanbanBoardProps {
  candidates: Candidate[];
  currentJob?: Job; // Vaga atual para pegar as etapas customizadas
  onMoveCandidateWithAction: (candidateId: string, action: 'approve' | 'reject', observations: string) => void;
  onEditCandidate: (candidate: Candidate) => void;
  onAddCandidate: () => void; // Novo callback para adicionar candidato
  isLoadingAction?: boolean;
  searchTerm?: string; // Termo de busca para filtrar candidatos
}

export function KanbanBoard({ candidates, currentJob, onMoveCandidateWithAction, onEditCandidate, onAddCandidate, isLoadingAction = false, searchTerm = '' }: KanbanBoardProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [actionCandidate, setActionCandidate] = useState<Candidate | null>(null);
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [feedbackCandidate, setFeedbackCandidate] = useState<Candidate | null>(null);
  const [interviewCandidate, setInterviewCandidate] = useState<Candidate | null>(null);
  const [interviewType, setInterviewType] = useState<'cultural' | 'technical' | 'manager'>('cultural');

  // Função para determinar o tipo de entrevista baseado no stage
  const getInterviewType = (stage: CandidateStage): 'cultural' | 'technical' | 'manager' => {
    if (stage === 'manager_interview') return 'cultural';
    if (stage === 'technical') return 'technical';
    if (stage === 'client_interview') return 'manager';
    return 'cultural';
  };

  const handleScheduleInterview = (candidate: Candidate) => {
    const type = getInterviewType(candidate.stage);
    setInterviewType(type);
    setInterviewCandidate(candidate);
  };

  const handleEditCandidate = (candidate: Candidate) => {
    setEditingCandidate(candidate);
  };

  const handleEditSuccess = () => {
    setEditingCandidate(null);
    onEditCandidate(editingCandidate!);
  };

  // Usa etapas customizadas da vaga ou todas as etapas disponíveis
  const STAGES = useMemo(() => {
    if (currentJob?.customStages) {
      // Filtra apenas as customStages, mas SEMPRE inclui 'approved' e 'rejected' no final
      const customFiltered = ALL_STAGES.filter(stage => 
        currentJob.customStages!.includes(stage.key) || 
        stage.key === 'approved' || 
        stage.key === 'rejected'
      );
      return customFiltered;
    }
    return ALL_STAGES;
  }, [currentJob]);

  // Memoizar a filtragem de candidatos por stage
  const candidatesByStage = useMemo(() => {
    // Filtrar candidatos pelo termo de busca
    const filteredCandidates = searchTerm 
      ? candidates.filter(c => {
          const searchLower = searchTerm.toLowerCase();
          return (
            c.name.toLowerCase().includes(searchLower) ||
            c.email.toLowerCase().includes(searchLower) ||
            c.phone?.toLowerCase().includes(searchLower) ||
            c.currentRole?.toLowerCase().includes(searchLower) ||
            c.currentCompany?.toLowerCase().includes(searchLower)
          );
        })
      : candidates;

    return STAGES.map(stage => ({
      stage,
      candidates: filteredCandidates.filter(c => c.stage === stage.key)
    }));
  }, [candidates, STAGES, searchTerm]);

  const handleApprove = (candidate: Candidate) => {
    console.log('[KANBAN] Approve button clicked for:', candidate.name);
    setActionCandidate(candidate);
    setAction('approve');
  };

  const handleReject = (candidate: Candidate) => {
    console.log('[KANBAN] Reject button clicked for:', candidate.name);
    setActionCandidate(candidate);
    setAction('reject');
  };

  const handleConfirmAction = async (candidateId: string, confirmedAction: 'approve' | 'reject', observations: string) => {
    console.log('[KANBAN] Confirming action:', { candidateId, confirmedAction, observations });
    await onMoveCandidateWithAction(candidateId, confirmedAction, observations);
    // Só fecha o modal após a operação completar (sucesso ou erro)
    setActionCandidate(null);
    setAction(null);
  };

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {candidatesByStage.map(({ stage, candidates: stageCandidates }, index) => (
          <KanbanColumn
            key={stage.key}
            stage={stage}
            candidates={stageCandidates}
            isLastStage={index === STAGES.length - 1}
            onCardClick={setSelectedCandidate}
            onEditClick={handleEditCandidate}
            onApprove={handleApprove}
            onReject={handleReject}
            onAddCandidate={onAddCandidate}
            onSendFeedback={setFeedbackCandidate}
            onScheduleInterview={handleScheduleInterview}
          />
        ))}
      </div>

      {/* Modal de detalhes do candidato */}
      <CandidateDetailsModal
        candidate={selectedCandidate}
        open={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        onEdit={handleEditCandidate}
      />

      {/* Modal de aprovação/reprovação */}
      <CandidateActionModal
        candidate={actionCandidate}
        action={action}
        stageName={ALL_STAGES.find(s => s.key === actionCandidate?.stage)?.label || ''}
        open={!!actionCandidate && !!action}
        onClose={() => {
          setActionCandidate(null);
          setAction(null);
        }}
        onConfirm={handleConfirmAction}
        isLoading={isLoadingAction}
      />

      {/* Modal de feedback por email */}
      <FeedbackModal
        candidate={feedbackCandidate}
        jobTitle={currentJob?.title}
        open={!!feedbackCandidate}
        onClose={() => setFeedbackCandidate(null)}
        onFeedbackSent={() => {
          console.log('[KANBAN] Feedback enviado com sucesso');
        }}
      />

      {/* Modal de agendamento de entrevista */}
      <InterviewScheduleModal
        candidate={interviewCandidate}
        jobId={currentJob?.id}
        applicationId={interviewCandidate?.id}
        jobTitle={currentJob?.title}
        open={!!interviewCandidate}
        onClose={() => setInterviewCandidate(null)}
        onInterviewScheduled={() => {
          console.log('[KANBAN] Entrevista agendada com sucesso');
        }}
        interviewType={interviewType}
      />

      {/* Modal de edição de candidato */}
      <EditCandidateModal
        isOpen={!!editingCandidate}
        candidate={editingCandidate}
        onClose={() => setEditingCandidate(null)}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}