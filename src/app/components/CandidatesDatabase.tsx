import { useState, useEffect, useMemo, useCallback } from 'react';
import { Users, Search, Mail, Phone, Briefcase, Building, Layers, TrendingUp, Calendar, ExternalLink, Eye, Filter, X, DollarSign, Award } from 'lucide-react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';
import { CandidateCard } from '@/app/components/CandidateCard';
import { EditCandidateModal } from '@/app/components/EditCandidateModal';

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

interface DatabaseStats {
  totalCandidates: number;
  totalApplications: number;
  multiPipelineCandidates: number;
  averageApplicationsPerCandidate: string;
  candidatesByStage: Record<string, number>;
  candidatesBySource: Record<string, number>;
}

const STAGE_LABELS: Record<string, string> = {
  hunting: 'Hunting',
  screening: 'Talentos inscritos',
  approach: 'Abordados',
  cultural_fit: 'Fit Cultural',
  technical: 'Fit Técnico',
  manager_interview: 'Gestor Cliente',
  background_check: 'Background Check',
  offer: 'Oferta',
  approved: 'Aprovado',
  rejected: 'Reprovado'
};

const STAGE_COLORS: Record<string, string> = {
  hunting: 'bg-gray-100 text-gray-700',
  screening: 'bg-blue-100 text-blue-700',
  approach: 'bg-purple-100 text-purple-700',
  cultural_fit: 'bg-indigo-100 text-indigo-700',
  technical: 'bg-cyan-100 text-cyan-700',
  manager_interview: 'bg-teal-100 text-teal-700',
  background_check: 'bg-yellow-100 text-yellow-700',
  offer: 'bg-orange-100 text-orange-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700'
};

export function CandidatesDatabase() {
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<CandidateRecord[]>([]);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCandidate, setExpandedCandidate] = useState<string | null>(null);
  
  // 🆕 Estados do modal de edição
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [candidateToEdit, setCandidateToEdit] = useState<CandidateRecord | null>(null);
  
  // 🎯 Estados dos filtros avançados
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    stages: [] as string[],
    sources: [] as string[],
    salaryMin: '',
    salaryMax: '',
    skills: '',
  });
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  useEffect(() => {
    loadDatabase();
  }, []);

  // 🎯 Atualizar contagem de filtros ativos
  useEffect(() => {
    let count = 0;
    if (filters.stages.length > 0) count++;
    if (filters.sources.length > 0) count++;
    if (filters.salaryMin || filters.salaryMax) count++;
    if (filters.skills.trim()) count++;
    setActiveFiltersCount(count);
  }, [filters]);

  // 🎯 Aplicar filtros combinados (busca + filtros avançados)
  useEffect(() => {
    let filtered = [...candidates];

    // Filtro de busca
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(candidate => 
        candidate.name.toLowerCase().includes(term) ||
        candidate.email.toLowerCase().includes(term) ||
        candidate.phone?.toLowerCase().includes(term) ||
        candidate.currentRole?.toLowerCase().includes(term) ||
        candidate.currentCompany?.toLowerCase().includes(term) ||
        candidate.applications.some(app => 
          app.jobTitle.toLowerCase().includes(term) ||
          app.jobClient.toLowerCase().includes(term)
        )
      );
    }

    // Filtro de etapas
    if (filters.stages.length > 0) {
      filtered = filtered.filter(candidate =>
        candidate.applications.some(app => filters.stages.includes(app.stage))
      );
    }

    // Filtro de fontes
    if (filters.sources.length > 0) {
      filtered = filtered.filter(candidate =>
        candidate.applications.some(app => app.source && filters.sources.includes(app.source))
      );
    }

    // Filtro de faixa salarial
    if (filters.salaryMin || filters.salaryMax) {
      const min = filters.salaryMin ? parseFloat(filters.salaryMin) : 0;
      const max = filters.salaryMax ? parseFloat(filters.salaryMax) : Infinity;
      
      filtered = filtered.filter(candidate =>
        candidate.applications.some(app => {
          const salary = app.expectedSalary || 0;
          return salary >= min && salary <= max;
        })
      );
    }

    // Filtro de skills (busca em cargo e empresa)
    if (filters.skills.trim()) {
      const skillTerms = filters.skills.toLowerCase().split(',').map(s => s.trim());
      filtered = filtered.filter(candidate => {
        const searchableText = [
          candidate.currentRole,
          candidate.currentCompany,
          ...candidate.applications.map(app => `${app.jobTitle} ${app.jobClient}`)
        ].join(' ').toLowerCase();

        return skillTerms.some(term => searchableText.includes(term));
      });
    }

    setFilteredCandidates(filtered);
  }, [searchTerm, candidates, filters]);

  const clearFilters = useCallback(() => {
    setFilters({
      stages: [],
      sources: [],
      salaryMin: '',
      salaryMax: '',
      skills: '',
    });
  }, []);

  const toggleStageFilter = useCallback((stage: string) => {
    setFilters(prev => ({
      ...prev,
      stages: prev.stages.includes(stage)
        ? prev.stages.filter(s => s !== stage)
        : [...prev.stages, stage]
    }));
  }, []);

  const toggleSourceFilter = useCallback((source: string) => {
    setFilters(prev => ({
      ...prev,
      sources: prev.sources.includes(source)
        ? prev.sources.filter(s => s !== source)
        : [...prev.sources, source]
    }));
  }, []);

  const loadDatabase = useCallback(async () => {
    try {
      setLoading(true);
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/search`, { headers }); // ✅ FIX: Rota correta
      
      console.log('[CANDIDATES-DATABASE] Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[CANDIDATES-DATABASE] Error response:', errorText);
        throw new Error('Erro ao carregar banco de dados');
      }
      
      const data = await response.json();
      
      console.log('[CANDIDATES-DATABASE] Raw data from server:', data.candidates?.length, 'records');
      
      // DEDUPLICAÇÃO AGRESSIVA: Usar email como chave única
      const candidatesByEmail = new Map<string, CandidateRecord>();
      
      (data.candidates || []).forEach((candidate: CandidateRecord, index: number) => {
        const email = candidate.email.toLowerCase().trim();
        
        console.log(`[CANDIDATES-DATABASE] Processing candidate ${index}:`, {
          id: candidate.id,
          email: email,
          name: candidate.name,
          applications: candidate.applications.length
        });
        
        const existing = candidatesByEmail.get(email);
        
        if (!existing) {
          // Novo candidato - PRESERVAR ID ORIGINAL
          candidatesByEmail.set(email, {
            ...candidate,
            id: candidate.id // ✅ MANTER ID ORIGINAL DO BANCO
          });
          console.log(`[CANDIDATES-DATABASE] ✅ Added new candidate with ID:`, candidate.id);
        } else {
          // Candidato duplicado - merge applications
          console.warn(`[CANDIDATES-DATABASE] ⚠️ Duplicate email detected:`, email, 'merging applications');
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
        console.error('[CANDIDATES-DATABASE] ❌ DUPLICATE IDs FOUND:', duplicateIds);
      } else {
        console.log('[CANDIDATES-DATABASE] ✅ All IDs are unique');
      }
      
      setCandidates(uniqueCandidates);
      setFilteredCandidates(uniqueCandidates);
      setStats(data.stats || null);
      
      console.log('[CANDIDATES-DATABASE] Final unique candidates:', uniqueCandidates.length);
      console.log('[CANDIDATES-DATABASE] Candidate IDs:', ids);
    } catch (error: any) {
      console.error('[CANDIDATES-DATABASE] Error:', error);
      toast.error('Erro ao carregar banco de dados de candidatos');
    } finally {
      setLoading(false);
    }
  }, []);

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

  const formatCurrency = (value?: number) => {
    if (!value) return 'Não informado';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleEditCandidate = useCallback((candidate: CandidateRecord) => {
    console.log('[CANDIDATES-DATABASE] Editing candidate:', candidate.id);
    setCandidateToEdit(candidate);
    setEditModalOpen(true);
  }, []);

  const handleEditSuccess = useCallback(() => {
    setEditModalOpen(false);
    setCandidateToEdit(null);
    loadDatabase();
  }, [loadDatabase]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando banco de dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com Estatísticas */}
      <div className="bg-purple-50 rounded-lg p-6 border-2 border-purple-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-purple-900">Banco de Dados de Candidatos</h2>
            <p className="text-purple-700 text-sm mt-1">
              Todos os talentos cadastrados no sistema
            </p>
          </div>
          <Users className="w-12 h-12 text-purple-400" />
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-medium text-gray-700">Total de Candidatos</span>
              </div>
              <p className="text-3xl font-bold text-purple-900">{stats.totalCandidates}</p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-medium text-gray-700">Total de Aplicações</span>
              </div>
              <p className="text-3xl font-bold text-purple-900">{stats.totalApplications}</p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Layers className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-medium text-gray-700">Multi-Pipeline</span>
              </div>
              <p className="text-3xl font-bold text-purple-900">{stats.multiPipelineCandidates}</p>
            </div>

            <div className="bg-white rounded-lg p-4 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-medium text-gray-700">Média Aplicações</span>
              </div>
              <p className="text-3xl font-bold text-purple-900">{stats.averageApplicationsPerCandidate}</p>
            </div>
          </div>
        )}
      </div>

      {/* Barra de Busca */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, email, telefone, cargo, empresa ou vaga..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant={showFilters ? "default" : "outline"}
            className={`relative ${showFilters ? 'bg-purple-600 text-white' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filtros
            {activeFiltersCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-white text-purple-600 rounded-full text-xs font-bold">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>

        {/* Painel de Filtros Avançados */}
        {showFilters && (
          <div className="border-t pt-4 mt-1 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Filtro de Etapas */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Etapas do Processo
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(STAGE_LABELS).map(([key, label]) => (
                    <Badge
                      key={key}
                      onClick={() => toggleStageFilter(key)}
                      className={`cursor-pointer transition-all ${
                        filters.stages.includes(key)
                          ? STAGE_COLORS[key]
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Filtro de Fontes */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Fonte de Recrutamento
                </label>
                <div className="flex flex-wrap gap-2">
                  {['hunting', 'linkedin', 'indicacao'].map((source) => (
                    <Badge
                      key={source}
                      onClick={() => toggleSourceFilter(source)}
                      className={`cursor-pointer transition-all capitalize ${
                        filters.sources.includes(source)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {source === 'indicacao' ? 'Indicação' : source}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Filtro de Faixa Salarial */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Pretensão Salarial
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    placeholder="Mínimo"
                    value={filters.salaryMin}
                    onChange={(e) => setFilters(prev => ({ ...prev, salaryMin: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  />
                  <span className="text-gray-500">até</span>
                  <input
                    type="number"
                    placeholder="Máximo"
                    value={filters.salaryMax}
                    onChange={(e) => setFilters(prev => ({ ...prev, salaryMax: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  />
                </div>
              </div>

              {/* Filtro de Skills */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Skills / Palavras-chave
                </label>
                <input
                  type="text"
                  placeholder="Ex: React, Python, Senior (separe por vírgulas)"
                  value={filters.skills}
                  onChange={(e) => setFilters(prev => ({ ...prev, skills: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">Busca em cargos, empresas e vagas</p>
              </div>
            </div>

            {/* Ações dos Filtros */}
            {activeFiltersCount > 0 && (
              <div className="flex items-center justify-between pt-3 border-t">
                <p className="text-sm text-gray-600">
                  {activeFiltersCount} filtro{activeFiltersCount > 1 ? 's' : ''} ativo{activeFiltersCount > 1 ? 's' : ''}
                </p>
                <Button
                  onClick={clearFilters}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <X className="w-4 h-4 mr-1" />
                  Limpar Filtros
                </Button>
              </div>
            )}
          </div>
        )}

        <div className="mt-3 text-sm text-gray-600">
          Mostrando <span className="font-semibold">{filteredCandidates.length}</span> de {candidates.length} candidatos
        </div>
      </div>

      {/* Lista de Candidatos */}
      <div className="space-y-3">
        {filteredCandidates.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'Nenhum candidato encontrado' : 'Nenhum candidato cadastrado'}
            </h3>
            <p className="text-sm text-gray-600">
              {searchTerm 
                ? 'Tente ajustar os termos de busca' 
                : 'Adicione candidatos às vagas para vê-los aqui'}
            </p>
          </div>
        ) : (
          filteredCandidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              isExpanded={expandedCandidate === candidate.id}
              onToggleExpanded={() => setExpandedCandidate(
                expandedCandidate === candidate.id ? null : candidate.id
              )}
              STAGE_LABELS={STAGE_LABELS}
              STAGE_COLORS={STAGE_COLORS}
              getAvatarColor={getAvatarColor}
              getInitials={getInitials}
              formatCurrency={formatCurrency}
              onEdit={handleEditCandidate}
            />
          ))
        )}
      </div>

      {/* Modal de Edição de Candidato */}
      <EditCandidateModal
        isOpen={editModalOpen}
        candidate={candidateToEdit}
        onClose={() => {
          setEditModalOpen(false);
          setCandidateToEdit(null);
        }}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}