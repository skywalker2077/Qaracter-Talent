import { memo } from 'react';
import { Mail, Phone, Briefcase, Building, Layers, Calendar, ExternalLink, Eye, Edit } from 'lucide-react';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Helper para formatar datas com segurança
const safeFormatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Data não disponível';
    }
    return formatDistanceToNow(date, { locale: ptBR });
  } catch (error) {
    return 'Data não disponível';
  }
};

const safeFormatDateWithSuffix = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Data não disponível';
    }
    return formatDistanceToNow(date, { locale: ptBR, addSuffix: true });
  } catch (error) {
    return 'Data não disponível';
  }
};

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
  email: string;
  phone?: string;
  linkedIn?: string;
  avatarUrl?: string;
  currentRole?: string;
  currentCompany?: string;
  createdAt: string;
  applications: CandidateApplication[];
  totalApplications: number;
}

interface CandidateCardProps {
  candidate: CandidateRecord;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onEdit?: (candidate: CandidateRecord) => void;
  STAGE_LABELS: Record<string, string>;
  STAGE_COLORS: Record<string, string>;
  getAvatarColor: (name: string) => string;
  getInitials: (name: string) => string;
  formatCurrency: (value?: number) => string;
}

export const CandidateCard = memo(({
  candidate,
  isExpanded,
  onToggleExpanded,
  onEdit,
  STAGE_LABELS,
  STAGE_COLORS,
  getAvatarColor,
  getInitials,
  formatCurrency,
}: CandidateCardProps) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all">
      {/* Card Principal */}
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {candidate.avatarUrl ? (
              <img
                src={candidate.avatarUrl}
                alt={candidate.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
              />
            ) : (
              <div className={`w-16 h-16 rounded-full ${getAvatarColor(candidate.name)} flex items-center justify-center text-white font-bold text-lg`}>
                {getInitials(candidate.name)}
              </div>
            )}
          </div>

          {/* Informações Principais */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  {candidate.name}
                  {candidate.totalApplications > 1 && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded-full flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {candidate.totalApplications} vagas
                    </span>
                  )}
                </h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  {candidate.currentRole && (
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {candidate.currentRole}
                    </span>
                  )}
                  {candidate.currentCompany && (
                    <span className="flex items-center gap-1">
                      <Building className="w-4 h-4" />
                      {candidate.currentCompany}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(candidate)}
                    className="text-purple-600 border-purple-300 hover:bg-purple-50 hover:text-purple-700"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggleExpanded}
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  {isExpanded ? 'Ocultar' : 'Ver Detalhes'}
                </Button>
              </div>
            </div>

            {/* Contatos */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
              <a
                href={`mailto:${candidate.email}`}
                className="flex items-center gap-1 hover:text-purple-600 transition-colors"
              >
                <Mail className="w-4 h-4" />
                {candidate.email}
              </a>
              {candidate.phone && (
                <a
                  href={`tel:${candidate.phone}`}
                  className="flex items-center gap-1 hover:text-purple-600 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  {candidate.phone}
                </a>
              )}
              {candidate.linkedIn && (
                <a
                  href={candidate.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  LinkedIn
                </a>
              )}
            </div>

            {/* Preview de Aplicações (sempre visível) */}
            <div className="flex flex-wrap gap-2">
              {candidate.applications.slice(0, 3).map((app, idx) => (
                <div
                  key={`${candidate.id}-app-preview-${app.jobId}-${app.applicationId}-${idx}`}
                  className="px-3 py-1.5 bg-gray-50 rounded-lg text-xs"
                >
                  <div className="font-medium text-gray-900">{app.jobTitle}</div>
                  <Badge className={`text-[10px] mt-1 ${STAGE_COLORS[app.stage] || 'bg-gray-100 text-gray-700'}`}>
                    {STAGE_LABELS[app.stage] || app.stage}
                  </Badge>
                </div>
              ))}
              {candidate.applications.length > 3 && (
                <div className="px-3 py-1.5 bg-purple-50 rounded-lg text-xs text-purple-700 font-medium flex items-center">
                  +{candidate.applications.length - 3} mais
                </div>
              )}
            </div>

            {/* Data de cadastro */}
            <div className="mt-3 flex items-center gap-1 text-xs text-gray-500">
              <Calendar className="w-3 h-3" />
              Cadastrado há {safeFormatDate(candidate.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes Expandidos */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Todas as Aplicações ({candidate.applications.length})
          </h4>
          <div className="space-y-3">
            {candidate.applications.map((app, idx) => (
              <div
                key={`${candidate.id}-app-full-${app.jobId}-${app.applicationId}-${idx}`}
                className="bg-white rounded-lg p-4 border border-gray-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h5 className="font-medium text-gray-900">{app.jobTitle}</h5>
                    <p className="text-sm text-gray-600">{app.jobClient}</p>
                  </div>
                  <Badge className={STAGE_COLORS[app.stage] || 'bg-gray-100 text-gray-700'}>
                    {STAGE_LABELS[app.stage] || app.stage}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  {app.expectedSalary && (
                    <div>
                      <span className="text-gray-600">Pretensão:</span>
                      <p className="font-medium text-gray-900">{formatCurrency(app.expectedSalary)}</p>
                    </div>
                  )}
                  {app.agreedSalary && (
                    <div>
                      <span className="text-gray-600">Salário Acordado:</span>
                      <p className="font-medium text-green-600">{formatCurrency(app.agreedSalary)}</p>
                    </div>
                  )}
                  {app.source && (
                    <div>
                      <span className="text-gray-600">Fonte:</span>
                      <p className="font-medium text-gray-900 capitalize">{app.source}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-600">Aplicado em:</span>
                    <p className="font-medium text-gray-900">
                      {safeFormatDateWithSuffix(app.createdAt)}
                    </p>
                  </div>
                </div>

                {app.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-600">Observações:</span>
                    <p className="text-sm text-gray-700 mt-1">{app.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return (
    prevProps.candidate.id === nextProps.candidate.id &&
    prevProps.isExpanded === nextProps.isExpanded &&
    prevProps.candidate.applications.length === nextProps.candidate.applications.length
  );
});

CandidateCard.displayName = 'CandidateCard';