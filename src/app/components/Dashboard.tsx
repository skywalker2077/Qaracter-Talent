import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Job, Candidate, CandidateWithApplication, CandidateStage, ScoreCard } from '@/app/types';
import { JobsList } from '@/app/components/JobsList';
import { KanbanBoard } from '@/app/components/KanbanBoard';
import { JobForm } from '@/app/components/JobForm';
import { CandidateForm } from '@/app/components/CandidateForm';
import { CandidatePickerModal } from '@/app/components/CandidatePickerModal';
import { SmartSearchModal } from '@/app/components/SmartSearchModal';
import { DocumentationModal } from '@/app/components/DocumentationModal';
import { RequirementsDocument } from '@/app/components/RequirementsDocument';
import { MultiPipelineMetrics } from '@/app/components/MultiPipelineMetrics';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { Plus, LogOut, Briefcase, ArrowLeft, BookOpen, FileText } from 'lucide-react';
import { toast } from 'sonner';
import qaracterLogo from 'figma:asset/f048e4862ca088487e01f74ddc51fd03adf9b08f.png';

// Constante ALL_STAGES para determinar próxima etapa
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

type ViewMode = 'jobs-list' | 'kanban';

export function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<Job | undefined>(undefined);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | undefined>(undefined);
  const [viewMode, setViewMode] = useState<ViewMode>('jobs-list');
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [isCandidateFormOpen, setIsCandidateFormOpen] = useState(false);
  const [isCandidatePickerOpen, setIsCandidatePickerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionValid, setSessionValid] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isMovingCandidate, setIsMovingCandidate] = useState(false);
  const [isAddingCandidate, setIsAddingCandidate] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSmartSearchOpen, setIsSmartSearchOpen] = useState(false);
  const [smartSearchFilters, setSmartSearchFilters] = useState<any>(null);
  const [isDocumentationOpen, setIsDocumentationOpen] = useState(false);
  const [isRequirementsDocOpen, setIsRequirementsDocOpen] = useState(false);

  useEffect(() => {
    console.log('[DASHBOARD] Component mounted');
    checkAndLoadSession();

    // Secret keyboard shortcut: Ctrl+Shift+N to access Nuclear Delete
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'N') {
        e.preventDefault();
        window.history.pushState({}, '', '/admin/nuclear-delete');
        window.location.reload();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  const checkAndLoadSession = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (!session) {
      console.error('[DASHBOARD] No active session found');
      setIsLoading(false);
      return;
    }

    console.log('[DASHBOARD] 🔍 Session user object:', session.user);
    console.log('[DASHBOARD] 🔍 User metadata:', session.user.user_metadata);
    console.log('[DASHBOARD] 🔍 User email:', session.user.email);
    
    setUser(session.user);
    await loadJobs();
  };

  useEffect(() => {
    if (selectedJob) {
      loadCandidates(selectedJob);
    }
  }, [selectedJob]);

  const loadJobs = async () => {
    try {
      // Test server health
      try {
        await fetch(`${API_BASE_URL}/health`);
      } catch (healthError: any) {
        console.error('[DASHBOARD] Server health check failed:', healthError.message);
        toast.error('Servidor não está respondendo. Verifique se o backend está rodando.');
        setServerError('Servidor não está respondendo. Verifique se o backend está rodando.');
        setIsLoading(false);
        return;
      }
      
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs`, { headers });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[DASHBOARD] Jobs response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      const validJobs = (data.jobs || []).filter((j: any) => j && j.id);
      
      setJobs(validJobs);
      if (validJobs.length > 0 && !selectedJob) {
        setSelectedJob(validJobs[0].id);
      }
    } catch (error: any) {
      console.error('Error loading jobs:', error);
      
      // If session error, force logout
      if (error.message?.includes('No active session')) {
        toast.error('Sessão expirada. Redirecionando para login...');
        await supabase.auth.signOut();
        window.location.reload();
        return;
      }
      
      toast.error(`Erro ao carregar vagas: ${error.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCandidates = async (jobId: string) => {
    try {
      console.log('[LOAD-CANDIDATES] 🔵 Loading candidates for job:', jobId);
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/candidates`, { headers });
      const data = await response.json();
      
      if (!response.ok) {
        const errorMsg = data.error || `HTTP ${response.status}`;
        throw new Error(errorMsg);
      }
      
      console.log('[LOAD-CANDIDATES] ✅ Loaded candidates:', data.candidates?.length || 0);
      
      setCandidates(data.candidates || []);
    } catch (error: any) {
      console.error('Error loading candidates:', error);
      toast.error(`Erro ao carregar candidatos: ${error.message || error}`);
    }
  };

  const handleCreateJob = async (jobData: Partial<Job>) => {
    try {
      const isEditing = !!editingJob?.id;
      console.log(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] Starting with data:`, jobData);
      
      const headers = await getAuthHeaders();
      const url = isEditing 
        ? `${API_BASE_URL}/jobs/${editingJob.id}` 
        : `${API_BASE_URL}/jobs`;
      const method = isEditing ? 'PUT' : 'POST';
      
      console.log(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] URL:`, url);
      console.log(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] Method:`, method);
      
      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(jobData),
      });
      
      console.log(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] Response status:`, response.status);
      
      const data = await response.json();
      console.log(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] Response data:`, data);
      
      if (!response.ok) {
        console.error(`[${isEditing ? 'UPDATE' : 'CREATE'}-JOB] Request failed:`, data.error);
        throw new Error(data.error || `HTTP ${response.status}`);
      }
      
      toast.success(isEditing ? 'Vaga atualizada com sucesso!' : 'Vaga criada com sucesso!');
      loadJobs();
    } catch (error: any) {
      console.error('[CREATE/UPDATE-JOB] Error:', error);
      toast.error(`Erro ao ${editingJob ? 'atualizar' : 'criar'} vaga: ${error.message || error}`);
      throw error;
    }
  };

  const handleCreateCandidate = async (candidateData: Partial<Candidate>) => {
    // Se não houver selectedJob no Dashboard, o candidateData virá com jobId do form
    const jobId = selectedJob || candidateData.jobId;
    if (!jobId) {
      toast.error('Selecione uma vaga para o candidato');
      throw new Error('No job selected');
    }
    
    try {
      console.log('[CREATE-CANDIDATE] 🔵 Candidate data received:', candidateData);
      console.log('[CREATE-CANDIDATE] 🔵 Avatar URL:', candidateData.avatarUrl);
      
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/candidates`, {
        method: 'POST',
        headers,
        body: JSON.stringify(candidateData),
      });
      
      const data = await response.json();
      
      // Verificar se é erro de duplicação (409 Conflict)
      if (response.status === 409) {
        console.info('[CREATE-CANDIDATE] ℹ️ Duplicate candidate detected - validation working correctly');
        toast.error('❌ Candidato já cadastrado no sistema', {
          description: `O email ${candidateData.email} já está cadastrado na vaga "${data.duplicateCandidate?.jobTitle}"`,
          duration: 6000
        });
        // Lançar erro para impedir que modal feche
        throw new Error(data.error);
      }
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao adicionar candidato');
      }
      
      toast.success('✅ Candidato adicionado com sucesso!');
      if (selectedJob) {
        loadCandidates(selectedJob);
      }
      
      // Fechar o modal apenas se sucesso (será feito no CandidateForm)
      setIsCandidateFormOpen(false);
    } catch (error: any) {
      // Se for erro de duplicação, não mostrar como erro técnico nos logs
      if (error.message?.includes('já cadastrado')) {
        console.info('[CREATE-CANDIDATE] ℹ️ Duplicate validation prevented candidate creation');
        // Toast já foi mostrado acima, não mostrar novamente
      } else {
        // Apenas erros técnicos devem aparecer como error
        console.error('[CREATE-CANDIDATE] ❌ Technical error:', error.message);
        toast.error('Erro ao adicionar candidato', {
          description: error.message || 'Tente novamente'
        });
      }
      
      // Re-lançar erro para impedir que modal feche
      throw error;
    }
  };

  const handleMoveCandidate = async (candidateId: string, updates: Partial<Candidate>) => {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updates),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      toast.success('Candidato movido com sucesso!');
      if (selectedJob) {
        loadCandidates(selectedJob);
      }
    } catch (error: any) {
      console.error('Error moving candidate:', error);
      toast.error('Erro ao mover candidato');
    }
  };

  const handleMoveCandidateWithAction = async (candidateId: string, action: 'approve' | 'reject', observations: string) => {
    try {
      console.log('[DASHBOARD] 🔵 handleMoveCandidateWithAction called');
      setIsMovingCandidate(true);
      const currentJob = jobs.find((j) => j?.id === selectedJob);
      
      console.log('[MOVE-CANDIDATE] Moving candidate with action:', { candidateId, action, observations });
      console.log('[MOVE-CANDIDATE] Current job:', currentJob);
      console.log('[MOVE-CANDIDATE] Job customStages:', currentJob?.customStages);
      
      // 🚀 ATUALIZAÇÃO OTIMISTA: Atualizar estado imediatamente antes da chamada ao backend
      const candidateToMove = candidates.find(c => c.id === candidateId);
      if (candidateToMove && currentJob) {
        // Determinar a próxima etapa
        // ✅ IMPORTANTE: Sempre incluir 'approved' e 'rejected' no final, mesmo em customStages
        let stages;
        if (currentJob.customStages) {
          // Remove duplicatas e garante que approved/rejected estejam no final
          const customWithoutFinal = ALL_STAGES.filter(stage => 
            currentJob.customStages!.includes(stage.key) && 
            stage.key !== 'approved' && 
            stage.key !== 'rejected'
          );
          const finalStages = ALL_STAGES.filter(stage => stage.key === 'approved' || stage.key === 'rejected');
          stages = [...customWithoutFinal, ...finalStages];
        } else {
          stages = ALL_STAGES;
        }
        
        console.log('[MOVE-CANDIDATE] 🎯 Stages for this job (with approved/rejected):', stages.map(s => s.key));
        
        const currentIndex = stages.findIndex(s => s.key === candidateToMove.stage);
        let newStage: string;
        
        if (action === 'approve') {
          // Mover para a próxima etapa ou 'approved' se for a última
          newStage = currentIndex < stages.length - 1 
            ? stages[currentIndex + 1].key 
            : 'approved';
          console.log('[MOVE-CANDIDATE] 🎯 Approving: currentIndex =', currentIndex, ', newStage =', newStage);
        } else {
          // Rejeitar
          newStage = 'rejected';
        }
        
        console.log('[MOVE-CANDIDATE] 🎯 Optimistic update: Moving from', candidateToMove.stage, 'to', newStage);
        
        // Preparar as notas otimistas
        const actionLabel = action === 'approve' ? 'Aprovação' : 'Reprovação';
        const timestamp = new Date().toLocaleString('pt-BR', { 
          dateStyle: 'short', 
          timeStyle: 'short' 
        });
        const newNote = `[${actionLabel} - ${timestamp}]\n${observations}`;
        const existingNotes = candidateToMove.notes || '';
        const updatedNotes = existingNotes 
          ? `${existingNotes}\n\n${newNote}` 
          : newNote;
        
        // Atualizar estado local imediatamente com stage E notes
        setCandidates(prevCandidates => 
          prevCandidates.map(c => 
            c.id === candidateId 
              ? { 
                  ...c, 
                  stage: newStage as any, 
                  notes: updatedNotes, // ✅ Atualizar notes otimisticamente
                  updatedAt: new Date().toISOString() 
                }
              : c
          )
        );
        
        console.log('[MOVE-CANDIDATE] 🚀 Optimistic update applied to state');
      }
      
      const headers = await getAuthHeaders();
      console.log('[MOVE-CANDIDATE] 🔵 Sending request to backend...');
      
      // Obter nome do usuário autenticado
      const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Usuário';
      console.log('[MOVE-CANDIDATE] 📝 User performing action:', userName);
      console.log('[MOVE-CANDIDATE] 📝 User object:', user);
      console.log('[MOVE-CANDIDATE] 📝 User object FULL:', JSON.stringify(user, null, 2));
      console.log('[MOVE-CANDIDATE] 📝 user.user_metadata:', user?.user_metadata);
      console.log('[MOVE-CANDIDATE] 📝 user.email:', user?.email);
      console.log('[MOVE-CANDIDATE] 📝 user.email.split:', user?.email?.split('@'));
      console.log('[MOVE-CANDIDATE] 📝 Payload:', { action, observations, userName });
      
      const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}/move`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          action, 
          observations,
          userName // ✅ Enviar nome do usuário para o backend
        }),
      });
      
      const data = await response.json();
      console.log('[MOVE-CANDIDATE] 🟢 Response from server:', data);
      
      if (!response.ok) {
        console.error('[MOVE-CANDIDATE] ❌ Server error:', data.error);
        // ⚠️ Reverter atualização otimista em caso de erro
        if (selectedJob) {
          await loadCandidates(selectedJob);
        }
        throw new Error(data.error);
      }
      
      console.log('[MOVE-CANDIDATE] ✅ Candidate after move:', data.candidate);
      console.log('[MOVE-CANDIDATE] ✅ New stage:', data.candidate?.stage);
      console.log('[MOVE-CANDIDATE] ✅ History from server:', data.candidate?.history);
      
      // 🔥 CRITICAL FIX: Atualizar estado com o candidato completo do servidor (incluindo histórico!)
      if (data.candidate) {
        console.log('[MOVE-CANDIDATE] 🔄 Updating state with full candidate data from server');
        console.log('[MOVE-CANDIDATE] 🔄 Candidate data:', data.candidate);
        console.log('[MOVE-CANDIDATE] 🔄 Previous candidates count:', candidates.length);
        
        setCandidates(prevCandidates => {
          const updated = prevCandidates.map(c => 
            c.id === candidateId ? data.candidate : c
          );
          console.log('[MOVE-CANDIDATE] 🔄 Updated candidates count:', updated.length);
          console.log('[MOVE-CANDIDATE] 🔄 Updated candidate found:', updated.find(c => c.id === candidateId));
          return updated;
        });
        
        console.log('[MOVE-CANDIDATE] ✅ State update completed!');
      }
      
      // 🔔 Se aprovado, verificar se candidato está em outras vagas
      if (action === 'approve' && data.candidate?.stage === 'approved') {
        const checkOtherApplications = async () => {
          try {
            const headers = await getAuthHeaders();
            const response = await fetch(
              `${API_BASE_URL}/candidates/by-email/${encodeURIComponent(data.candidate.email)}`,
              { headers }
            );
            
            if (response.ok) {
              const result = await response.json();
              const otherApplications = (result.candidates || [])
                .filter((c: any) => c.jobId !== data.candidate.jobId && c.stage !== 'approved' && c.stage !== 'rejected');
              
              if (otherApplications.length > 0) {
                toast.success(
                  `🎉 Candidato aprovado!`,
                  {
                    description: `⚠️ Atenção: ${data.candidate.name} está em mais ${otherApplications.length} vaga(s): ${otherApplications.map((c: any) => c.jobTitle).slice(0, 2).join(', ')}`,
                    duration: 8000,
                  }
                );
              } else {
                toast.success('Candidato aprovado com sucesso!');
              }
            } else {
              toast.success('Candidato aprovado com sucesso!');
            }
          } catch (error) {
            toast.success('Candidato aprovado com sucesso!');
          }
        };
        
        checkOtherApplications();
      } else if (action === 'reject') {
        // Para rejeição, mostrar mensagem de sucesso imediatamente
        toast.success('Candidato reprovado com sucesso!');
      } else {
        toast.success('Candidato movido com sucesso!');
      }
      
      // ✅ Não fazer reload - a atualização otimista já atualizou o estado local
      console.log('[MOVE-CANDIDATE] ✅ Atualização otimista concluída, sem necessidade de reload');
    } catch (error: any) {
      console.error('[MOVE-CANDIDATE] ❌ Error:', error);
      toast.error('Erro ao processar candidato');
    } finally {
      console.log('[MOVE-CANDIDATE] 🏁 Finally block - resetting loading state');
      setIsMovingCandidate(false);
    }
  };

  const handleEditCandidate = async (candidate: Candidate) => {
    // Abrir modal de edição com o candidato selecionado
    setEditingCandidate(candidate);
    setIsCandidateFormOpen(true);
  };

  const handleUpdateCandidate = async (candidateData: Partial<Candidate>) => {
    // Atualizar candidato existente
    try {
      const candidateId = editingCandidate?.id;
      if (!candidateId) {
        toast.error('Candidato não encontrado');
        throw new Error('No candidate ID');
      }

      console.log('[UPDATE-CANDIDATE] 🔵 Candidate data received:', candidateData);
      console.log('[UPDATE-CANDIDATE] 🔵 Avatar URL:', candidateData.avatarUrl);

      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(candidateData),
      });
      
      const data = await response.json();
      
      console.log('[UPDATE-CANDIDATE] 🟢 Response data:', data);
      console.log('[UPDATE-CANDIDATE] 🟢 Updated avatar URL:', data.candidate?.avatarUrl);
      
      if (!response.ok) throw new Error(data.error);
      
      toast.success('Candidato atualizado com sucesso!');
      if (selectedJob) {
        loadCandidates(selectedJob);
      }
      setIsCandidateFormOpen(false);
      setEditingCandidate(undefined);
    } catch (error: any) {
      console.error('Error updating candidate:', error);
      toast.error('Erro ao atualizar candidato');
      throw error;
    }
  };

  const handleSelectCandidateFromDatabase = async (candidate: any) => {
    if (!selectedJob) {
      toast.error('Selecione uma vaga primeiro');
      return;
    }
    
    try {
      setIsAddingCandidate(true);
      console.log('[ADD-FROM-DATABASE] Adding candidate to job:', selectedJob);
      console.log('[ADD-FROM-DATABASE] Candidate:', candidate);
      
      // Criar nova aplicação com dados do candidato existente na coluna "Talentos inscritos"
      const applicationData = {
        // Dados pessoais do candidato existente
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        name: candidate.name,
        email: candidate.email,
        phone: candidate.phone,
        linkedIn: candidate.linkedIn,
        avatarUrl: candidate.avatarUrl,
        currentRole: candidate.currentRole,
        currentCompany: candidate.currentCompany,
        resumeUrl: candidate.resumeUrl,
        resumeName: candidate.resumeName,
        // Nova aplicação começa em "Talentos inscritos"
        stage: 'screening',
        source: 'database',
        notes: `Adicionado do banco de dados em ${new Date().toLocaleDateString('pt-BR')}`
      };
      
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${selectedJob}/candidates`, {
        method: 'POST',
        headers,
        body: JSON.stringify(applicationData),
      });
      
      const data = await response.json();
      
      if (response.status === 409) {
        toast.error('Candidato já está nesta vaga');
        return;
      }
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao adicionar candidato');
      }
      
      toast.success(`✅ ${candidate.name} adicionado à vaga com sucesso!`, {
        description: 'Candidato está agora na coluna "Talentos inscritos"'
      });
      
      // Recarregar candidatos
      await loadCandidates(selectedJob);
      
      // Fechar modal
      setIsCandidatePickerOpen(false);
    } catch (error: any) {
      console.error('[ADD-FROM-DATABASE] Error:', error);
      toast.error('Erro ao adicionar candidato');
    } finally {
      setIsAddingCandidate(false);
    }
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    try {
      console.log('[DELETE-CANDIDATE] Starting deletion for:', candidateId);
      
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'DELETE',
        headers,
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      console.log('[DELETE-CANDIDATE] ✅ Candidate deleted successfully');
      toast.success('Candidato removido com sucesso!');
      
      // Recarregar candidatos
      if (selectedJob) {
        await loadCandidates(selectedJob);
      }
      
      // Fechar modal se estiver aberto
      setIsCandidateFormOpen(false);
      setEditingCandidate(undefined);
    } catch (error: any) {
      console.error('[DELETE-CANDIDATE] Error:', error);
      toast.error('Erro ao remover candidato');
      throw error;
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload()
  };
  
  const currentJob = jobs.find((j) => j?.id === selectedJob);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header com identidade visual da Qaracter */}
      <header className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Logo Qaracter */}
              <div className="flex items-center gap-3">
                <img 
                  src={qaracterLogo} 
                  alt="Qaracter" 
                  className="h-12 w-auto"
                />
              </div>
              
              {/* Divisor vertical */}
              <div className="h-8 w-px bg-gray-300"></div>
              
              {/* Título do Sistema */}
              <div className="flex items-center gap-3">
                {/* Botão voltar para lista de vagas */}
                {viewMode === 'kanban' && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setViewMode('jobs-list')}
                    className="text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                )}
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Talent Flow</h1>
                  <p className="text-xs text-gray-500">Sistema de Recrutamento ATS</p>
                </div>
              </div>
            </div>
            
            {/* Usuário e Logout */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.user_metadata?.name || user?.email?.split('@')[0]}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.email}
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {viewMode === 'jobs-list' ? (
        <div className="h-[calc(100vh-73px)]">
          <JobsList
            jobs={jobs}
            onSelectJob={(job) => {
              setSelectedJob(job.id);
              setViewMode('kanban');
              // loadCandidates será chamado pelo useEffect
            }}
            onCreateJob={() => {
              setEditingJob(undefined);
              setIsJobFormOpen(true);
            }}
            onCreateCandidate={() => setIsCandidateFormOpen(true)}
            onEditJob={(job) => {
              setEditingJob(job);
              setIsJobFormOpen(true);
            }}
            onEditCandidate={(candidate) => {
              setEditingCandidate(candidate);
              setIsCandidateFormOpen(true);
            }}
            onOpenSmartSearch={() => setIsSmartSearchOpen(true)}
          />
        </div>
      ) : (
        <div className="container mx-auto px-4 pb-8 pt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <CardTitle>Pipeline de Candidatos</CardTitle>
                  {jobs.length > 0 && (
                    <Select value={selectedJob || ''} onValueChange={(jobId) => {
                      setSelectedJob(jobId);
                      // loadCandidates será chamado pelo useEffect
                    }}>
                      <SelectTrigger className="w-80">
                        <SelectValue placeholder="Selecione uma vaga" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobs.map((job) => (
                          <SelectItem key={job.id} value={job.id}>
                            {job.title} - {job.client}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={() => setIsJobFormOpen(true)}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Vaga
                  </Button>
                  <Button 
                    onClick={() => {
                      setEditingCandidate(undefined);
                      setIsCandidateFormOpen(true);
                    }} 
                    disabled={!selectedJob}
                    className="bg-orange-500 hover:bg-orange-600 text-white disabled:bg-gray-300"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Candidato
                  </Button>
                </div>
              </div>
              
              {currentJob && (
                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <Badge variant={currentJob.status === 'active' ? 'default' : 'secondary'}>
                    {currentJob.status}
                  </Badge>
                  <span>
                    {currentJob.seniority === 'junior' ? 'Junior' : currentJob.seniority === 'pleno' ? 'Pleno' : 'Senior'}
                  </span>
                  <span>
                    Cliente: {currentJob.client}
                  </span>
                  <span>
                    Modelo: {currentJob.workModel === 'remote' ? 'Remoto' : currentJob.workModel === 'hybrid' ? 'Híbrido' : 'Presencial'}
                  </span>
                </div>
              )}
            </CardHeader>
            
            <CardContent>
              {!selectedJob ? (
                <div className="text-center py-12">
                  <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Nenhuma vaga selecionada</p>
                  <Button 
                    onClick={() => setIsJobFormOpen(true)}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Primeira Vaga
                  </Button>
                </div>
              ) : (
                <>
                  {/* Kanban Board */}
                  <KanbanBoard
                    candidates={candidates}
                    currentJob={currentJob}
                    onMoveCandidateWithAction={handleMoveCandidateWithAction}
                    onEditCandidate={handleEditCandidate}
                    onAddCandidate={() => {
                      // Abrir modal de seleção de candidatos
                      setIsCandidatePickerOpen(true);
                    }}
                    isLoadingAction={isMovingCandidate}
                    searchTerm={searchTerm}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <JobForm
        open={isJobFormOpen}
        onClose={() => {
          setIsJobFormOpen(false);
          setEditingJob(undefined);
        }}
        onSubmit={handleCreateJob}
        job={editingJob}
      />
      
      <CandidateForm
        open={isCandidateFormOpen}
        onClose={() => {
          setIsCandidateFormOpen(false);
          setEditingCandidate(undefined);
        }}
        onSubmit={editingCandidate ? handleUpdateCandidate : handleCreateCandidate}
        onDelete={handleDeleteCandidate}
        jobs={jobs}
        selectedJobId={selectedJob}
        candidate={editingCandidate}
      />

      <CandidatePickerModal
        open={isCandidatePickerOpen}
        onClose={() => setIsCandidatePickerOpen(false)}
        currentJob={currentJob!}
        onSelectCandidate={handleSelectCandidateFromDatabase}
        isLoading={isAddingCandidate}
      />

      <SmartSearchModal
        open={isSmartSearchOpen}
        onClose={() => setIsSmartSearchOpen(false)}
        onSearch={(filters) => {
          console.log('[SMART-SEARCH] Filters applied:', filters);
          setSmartSearchFilters(filters);
          
          // Construir string de busca combinada
          const searchParts: string[] = [];
          if (filters.name) searchParts.push(filters.name);
          if (filters.email) searchParts.push(filters.email);
          if (filters.phone) searchParts.push(filters.phone);
          
          setSearchTerm(searchParts.join(' '));
          
          toast.success('Filtros aplicados com sucesso!');
        }}
        allCandidates={candidates}
      />

      <DocumentationModal
        open={isDocumentationOpen}
        onClose={() => setIsDocumentationOpen(false)}
      />

      <RequirementsDocument
        open={isRequirementsDocOpen}
        onClose={() => setIsRequirementsDocOpen(false)}
      />

      {/* Botões flutuantes */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50 print:hidden">
        {/* Botão de Documentação */}
        <button
          onClick={() => setIsDocumentationOpen(true)}
          className="w-14 h-14 bg-orange-600 hover:bg-orange-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 group relative"
          title="Documentação do Sistema"
        >
          <BookOpen className="w-6 h-6" />
          <span className="absolute right-16 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Documentação
          </span>
        </button>
      </div>
    </div>
  );
}