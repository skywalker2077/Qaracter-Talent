import { Candidate } from '@/app/types';
import { Mail, Phone, Linkedin, Briefcase, User, Calendar, Pencil } from 'lucide-react';
import { CandidateDetailsModal } from '@/app/components/CandidateDetailsModal';
import { useState } from 'react';

interface CandidatesListProps {
  candidates: Candidate[];
  onEditCandidate?: (candidate: Candidate) => void;
}

export function CandidatesList({ candidates, onEditCandidate }: CandidatesListProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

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

  // Formata data
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Formata moeda
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Badge de etapa
  const getStageBadge = (stage: string) => {
    const styles = {
      hunting: 'bg-gray-100 text-gray-700',
      approach: 'bg-blue-100 text-blue-700',
      screening: 'bg-yellow-100 text-yellow-700',
      technical: 'bg-orange-100 text-orange-700',
      manager_interview: 'bg-purple-100 text-purple-700',
      client_interview: 'bg-indigo-100 text-indigo-700',
      background_check: 'bg-pink-100 text-pink-700',
      offer: 'bg-green-100 text-green-700',
      approved: 'bg-green-600 text-white',
      rejected: 'bg-red-100 text-red-700',
    };

    const labels = {
      hunting: 'Hunting',
      approach: 'Abordados',
      screening: 'Talentos inscritos',
      technical: 'Fit Técnico',
      manager_interview: 'Fit Cultural',
      client_interview: 'Gestor Cliente',
      background_check: 'Background Check',
      offer: 'Oferta',
      approved: 'Aprovado',
      rejected: 'Rejeitado',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[stage as keyof typeof styles] || 'bg-gray-100 text-gray-700'}`}>
        {labels[stage as keyof typeof labels] || stage}
      </span>
    );
  };

  // Card de candidato
  const CandidateCard = ({ candidate }: { candidate: Candidate & { jobTitle?: string; jobClient?: string } }) => {
    const candidateName = candidate.name || `${candidate.firstName || ''} ${candidate.lastName || ''}`.trim();
    const initials = getInitials(candidateName);
    const avatarColor = getAvatarColor(candidateName);

    return (
      <div 
        className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-lg hover:border-purple-300 transition-all relative group cursor-pointer"
        onClick={() => setSelectedCandidate(candidate)}
      >
        {/* Botão Editar no canto superior direito */}
        {onEditCandidate && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEditCandidate(candidate);
            }}
            className="absolute top-3 right-3 p-2 rounded-lg bg-gray-50 text-gray-500 hover:bg-purple-600 hover:text-white transition-all shadow-sm z-10"
            title="Editar candidato"
          >
            <Pencil className="size-4" />
          </button>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-3 pr-10">{/* Adicionado pr-10 para não sobrepor o botão */}
          <div className="flex items-start gap-3 flex-1">
            {candidate.avatarUrl ? (
              <img 
                src={candidate.avatarUrl} 
                alt={candidateName}
                className="w-12 h-12 rounded-full object-cover border-2 border-purple-200"
              />
            ) : (
              <div className={`w-12 h-12 rounded-full ${avatarColor} flex items-center justify-center text-white font-semibold text-base`}>
                {initials}
              </div>
            )}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                {candidateName}
              </h3>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                <Briefcase className="size-4" />
                <span>{candidate.jobTitle || 'Vaga não identificada'}</span>
                <span className="text-gray-400">•</span>
                <span>{candidate.jobClient || 'Cliente não informado'}</span>
              </div>
            </div>
          </div>
          <div>
            {getStageBadge(candidate.stage)}
          </div>
        </div>

        {/* Contato */}
        <div className="space-y-2 mb-4">
          {candidate.email && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Mail className="size-4 text-gray-400" />
              <span>{candidate.email}</span>
            </div>
          )}
          {candidate.phone && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="size-4 text-gray-400" />
              <span>{candidate.phone}</span>
            </div>
          )}
          {candidate.linkedIn && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Linkedin className="size-4 text-gray-400" />
              <a 
                href={candidate.linkedIn} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline truncate max-w-xs"
              >
                LinkedIn
              </a>
            </div>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">Pretensão Salarial</p>
            <p className="text-sm font-semibold text-gray-900">
              {candidate.expectedSalary ? formatCurrency(candidate.expectedSalary) : 'Não informado'}
            </p>
          </div>
          {candidate.agreedSalary && (
            <div>
              <p className="text-xs text-gray-500">Valor Acordado</p>
              <p className="text-sm font-semibold text-green-700">
                {formatCurrency(candidate.agreedSalary)}
              </p>
            </div>
          )}
        </div>

        {/* Data de cadastro */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="size-4" />
          <span>Cadastrado em {formatDate(candidate.createdAt)}</span>
        </div>
      </div>
    );
  };

  if (candidates.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="size-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum candidato cadastrado</h3>
        <p className="text-sm text-gray-600">
          Os candidatos aparecem aqui conforme forem cadastrados nas vagas
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {candidates.map(candidate => (
          <CandidateCard key={candidate.id} candidate={candidate} />
        ))}
      </div>

      {/* Modal de detalhes */}
      <CandidateDetailsModal
        candidate={selectedCandidate}
        open={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </>
  );
}