import { Job, Candidate } from '@/app/types';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Calendar, DollarSign, Users, Plus, Briefcase, User, Eye, UserPlus, Edit, Database } from 'lucide-react';
import { useState, useEffect } from 'react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { toast } from 'sonner';
import { CandidatesList } from '@/app/components/CandidatesList';
import { CandidatesDatabase } from '@/app/components/CandidatesDatabase';

interface JobsListProps {
  jobs: Job[];
  onSelectJob: (job: Job) => void;
  onCreateJob: () => void;
  onCreateCandidate: () => void;
  onEditJob: (job: Job) => void;
  onEditCandidate: (candidate: Candidate) => void;
  onOpenSmartSearch?: () => void;
}

export function JobsList({ jobs, onSelectJob, onCreateJob, onCreateCandidate, onEditJob, onEditCandidate, onOpenSmartSearch }: JobsListProps) {
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(true);
  const [viewMode, setViewMode] = useState<'active' | 'by-client' | 'all-candidates'>('active');

  useEffect(() => {
    loadAllCandidates();
  }, []);

  const loadAllCandidates = async () => {
    try {
      setIsLoadingCandidates(true);
      console.log('[JOBS-LIST] Loading all candidates...');
      
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/search`, { headers }); // ✅ FIX: Rota correta
      
      console.log('[JOBS-LIST] Response status:', response.status);
      console.log('[JOBS-LIST] Response headers:', response.headers.get('content-type'));
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('[JOBS-LIST] Non-JSON response:', text);
        throw new Error('Servidor retornou resposta inválida');
      }
      
      const data = await response.json();
      
      console.log('[JOBS-LIST] All candidates loaded:', data.candidates?.length || 0);
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar candidatos');
      }
      
      setAllCandidates(data.candidates || []);
    } catch (error: any) {
      console.error('[JOBS-LIST] Error loading candidates:', error);
      toast.error('Erro ao carregar candidatos');
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const handleRefresh = () => {
    toast.info('Recarregando candidatos...');
    loadAllCandidates();
  };

  // Filtrar vagas abertas (active)
  const activeJobs = jobs.filter(job => job.status === 'active');

  // Agrupar vagas por cliente
  const jobsByClient = jobs.reduce((acc, job) => {
    const client = job.client || 'Sem Cliente';
    if (!acc[client]) {
      acc[client] = [];
    }
    acc[client].push(job);
    return acc;
  }, {} as Record<string, Job[]>);

  // Formata moeda
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Formata data
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Badge de status
  const getStatusBadge = (status: Job['status']) => {
    const styles = {
      draft: 'bg-gray-100 text-gray-700',
      active: 'bg-green-100 text-green-700',
      paused: 'bg-yellow-100 text-yellow-700',
      closed: 'bg-red-100 text-red-700',
    };

    const labels = {
      draft: 'Rascunho',
      active: 'Ativa',
      paused: 'Pausada',
      closed: 'Encerrada',
    };

    return (
      <Badge className={styles[status]}>
        {labels[status]}
      </Badge>
    );
  };

  // Badge de modelo de trabalho
  const getWorkModelBadge = (workModel: Job['workModel']) => {
    const styles = {
      remote: 'bg-blue-100 text-blue-700',
      hybrid: 'bg-purple-100 text-purple-700',
      onsite: 'bg-orange-100 text-orange-700',
    };

    const labels = {
      remote: 'Remoto',
      hybrid: 'Híbrido',
      onsite: 'Presencial',
    };

    return (
      <Badge className={styles[workModel]}>
        {labels[workModel]}
      </Badge>
    );
  };

  // Badge de senioridade
  const getSeniorityBadge = (seniority: Job['seniority']) => {
    const labels = {
      junior: 'Júnior',
      pleno: 'Pleno',
      senior: 'Sênior',
    };

    return (
      <Badge className="bg-indigo-100 text-indigo-700">
        {labels[seniority]}
      </Badge>
    );
  };

  // Card de vaga
  const JobCard = ({ job }: { job: Job }) => (
    <Card
      className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-lg hover:border-purple-300 transition-all group relative"
    >
      {/* Botão Editar no canto superior direito */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEditJob(job);
        }}
        className="absolute top-3 right-3 p-2 rounded-lg bg-gray-50 text-gray-500 hover:bg-orange-500 hover:text-white transition-all shadow-sm"
        title="Editar vaga"
      >
        <Edit className="size-4" />
      </button>

      {/* Card clicável para ver Kanban */}
      <div onClick={() => onSelectJob(job)} className="cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 pr-10">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
              {job.title}
            </h3>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
              <Users className="size-4" />
              <span>{job.client || 'Cliente não informado'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(job.status)}
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 mb-4">
          {getSeniorityBadge(job.seniority)}
          {getWorkModelBadge(job.workModel)}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <DollarSign className="size-4 text-gray-400" />
            <span>
              {formatCurrency(job.salaryRange.min)} - {formatCurrency(job.salaryRange.max)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="size-4 text-gray-400" />
            <span>{formatDate(job.createdAt)}</span>
          </div>
        </div>

        {/* Etapas customizadas */}
        <div className="pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">Pipeline customizado:</p>
          <p className="text-xs text-gray-600">{job.customStages?.length || 8} etapas configuradas</p>
        </div>

        {/* Hover Action */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
            <Eye className="size-4 mr-1" />
            Ver Kanban
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestão de Vagas</h1>
              <p className="text-sm text-gray-600 mt-1">
                Visualize e gerencie todas as vagas do sistema
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={onCreateCandidate} 
                className="bg-orange-500 text-white hover:bg-orange-600"
                disabled={jobs.length === 0}
              >
                <UserPlus className="size-4 mr-2" />
                Novo Candidato
              </Button>
              <Button 
                onClick={onCreateJob} 
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Plus className="size-4 mr-2" />
                Criar Vaga
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setViewMode('active')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                viewMode === 'active'
                  ? 'bg-orange-600 text-white border-orange-600 hover:bg-orange-700'
                  : 'border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300'
              }`}
            >
              <Briefcase className="size-4 inline-block mr-2" />
              Vagas Abertas ({activeJobs.length})
            </button>
            <button
              onClick={() => setViewMode('by-client')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                viewMode === 'by-client'
                  ? 'bg-orange-600 text-white border-orange-600 hover:bg-orange-700'
                  : 'border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300'
              }`}
            >
              <Users className="size-4 inline-block mr-2" />
              Por Cliente ({Object.keys(jobsByClient).length})
            </button>
            <button
              onClick={() => setViewMode('all-candidates')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                viewMode === 'all-candidates'
                  ? 'bg-orange-600 text-white border-orange-600 hover:bg-orange-700'
                  : 'border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300'
              }`}
            >
              <User className="size-4 inline-block mr-2" />
              Todos os Candidatos ({allCandidates.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {viewMode === 'active' && (
          <div>
            {activeJobs.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="size-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma vaga ativa</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Crie sua primeira vaga para começar a gerenciar candidatos
                </p>
                <Button onClick={onCreateJob} className="bg-purple-600 hover:bg-purple-700">
                  <Plus className="size-4 mr-2" />
                  Criar Vaga
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Grid de Vagas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeJobs.map(job => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {viewMode === 'by-client' && (
          <div className="space-y-6">
            {Object.keys(jobsByClient).length === 0 ? (
              <div className="text-center py-12">
                <Users className="size-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cliente cadastrado</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Crie vagas associadas a clientes para visualizá-las aqui
                </p>
              </div>
            ) : (
              Object.entries(jobsByClient).map(([client, clientJobs]) => (
                <div key={client}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center size-10 rounded-lg bg-purple-100">
                      <Users className="size-5 text-purple-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{client}</h2>
                      <p className="text-sm text-gray-600">{clientJobs.length} vaga{clientJobs.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clientJobs.map(job => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {viewMode === 'all-candidates' && (
          <div>
            {isLoadingCandidates ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-sm text-gray-600">Carregando candidatos...</p>
              </div>
            ) : (
              <CandidatesDatabase />
            )}
          </div>
        )}
      </div>
    </div>
  );
}