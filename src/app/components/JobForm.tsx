import { useState, useEffect } from 'react';
import { Job, CandidateStage } from '@/app/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Checkbox } from '@/app/components/ui/checkbox';

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (job: Partial<Job>) => Promise<void>;
  job?: Job;
}

// Todas as etapas disponíveis
const AVAILABLE_STAGES: { key: CandidateStage; label: string; description: string }[] = [
  { key: 'screening', label: 'Talentos inscritos', description: 'Candidatos que se inscreveram' },
  { key: 'approach', label: 'Abordados', description: 'Candidatos contatados pela equipe' },
  { key: 'manager_interview', label: 'Fit Cultural', description: 'Entrevista com gestor Qaracter' },
  { key: 'technical', label: 'Fit Técnico', description: 'Avaliação de competências técnicas' },
  { key: 'client_interview', label: 'Gestor Cliente', description: 'Entrevista com cliente final' },
  { key: 'background_check', label: 'Background Check', description: 'Verificação de antecedentes' },
  { key: 'offer', label: 'Oferta', description: 'Proposta enviada ao candidato' },
  { key: 'approved', label: 'Aprovado', description: 'Candidato aprovado' },
  { key: 'rejected', label: 'Rejeitado', description: 'Candidato rejeitado' },
];

// Etapas obrigatórias (não podem ser removidas)
const MANDATORY_STAGES: CandidateStage[] = ['screening', 'approach', 'offer', 'approved'];

// Etapas customizáveis (podem ser incluídas ou não)
const CUSTOMIZABLE_STAGES: CandidateStage[] = ['manager_interview', 'technical', 'client_interview', 'background_check'];

// Etapas padrão quando nenhuma é selecionada
const DEFAULT_STAGES: CandidateStage[] = ['screening', 'approach', 'manager_interview', 'technical', 'client_interview', 'background_check', 'offer', 'approved'];

// Formata valor para moeda brasileira (movido para fora do componente para uso no useEffect)
function formatCurrency(value: number): string {
  if (!value) return '';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value);
}

export function JobForm({ open, onClose, onSubmit, job }: JobFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState(job?.title || '');
  const [seniority, setSeniority] = useState<'junior' | 'pleno' | 'senior'>(job?.seniority || 'pleno');
  const [client, setClient] = useState(job?.client || '');
  const [description, setDescription] = useState(job?.description || '');
  const [requirements, setRequirements] = useState(job?.requirements?.join('\n') || '');
  const [minSalary, setMinSalary] = useState(job?.salaryRange?.min || 0);
  const [maxSalary, setMaxSalary] = useState(job?.salaryRange?.max || 0);
  const [minSalaryDisplay, setMinSalaryDisplay] = useState(formatCurrency(job?.salaryRange?.min || 0));
  const [maxSalaryDisplay, setMaxSalaryDisplay] = useState(formatCurrency(job?.salaryRange?.max || 0));
  const [workModel, setWorkModel] = useState<'remote' | 'hybrid' | 'onsite'>(job?.workModel || 'remote');
  const [status, setStatus] = useState<'draft' | 'active' | 'paused' | 'closed'>(job?.status || 'active');
  
  // Estado para armazenar nomes customizados das etapas
  const [customStageNames, setCustomStageNames] = useState<Record<CandidateStage, string>>({
    screening: 'Talentos inscritos',
    approach: 'Abordados',
    manager_interview: 'Fit Cultural',
    technical: 'Fit Técnico',
    client_interview: 'Gestor Cliente',
    background_check: 'Background Check',
    offer: 'Oferta',
    approved: 'Aprovado',
    rejected: 'Rejeitado',
  });
  
  // Garante que as etapas obrigatórias sempre estejam incluídas
  const initialStages = job?.customStages || DEFAULT_STAGES;
  const stagesWithMandatory = [...new Set([...MANDATORY_STAGES, ...initialStages])];
  const orderedStages = AVAILABLE_STAGES
    .filter(stage => stagesWithMandatory.includes(stage.key))
    .map(stage => stage.key);
  const [selectedStages, setSelectedStages] = useState<CandidateStage[]>(orderedStages);

  // Atualiza estados quando a prop 'job' muda (para edição)
  useEffect(() => {
    if (job) {
      console.log('[JobForm] Loading job data:', job);
      setTitle(job.title || '');
      setSeniority(job.seniority || 'pleno');
      setClient(job.client || '');
      setDescription(job.description || '');
      setRequirements(job.requirements?.join('\n') || '');
      setMinSalary(job.salaryRange?.min || 0);
      setMaxSalary(job.salaryRange?.max || 0);
      setMinSalaryDisplay(formatCurrency(job.salaryRange?.min || 0));
      setMaxSalaryDisplay(formatCurrency(job.salaryRange?.max || 0));
      setWorkModel(job.workModel || 'remote');
      setStatus(job.status || 'active');
      
      // Atualiza etapas customizadas
      const jobStages = job.customStages || DEFAULT_STAGES;
      const stagesWithMandatory = [...new Set([...MANDATORY_STAGES, ...jobStages])];
      const orderedStages = AVAILABLE_STAGES
        .filter(stage => stagesWithMandatory.includes(stage.key))
        .map(stage => stage.key);
      setSelectedStages(orderedStages);
    } else {
      // Reseta para valores padrão quando criar nova vaga
      console.log('[JobForm] Resetting to default values');
      setTitle('');
      setSeniority('pleno');
      setClient('');
      setDescription('');
      setRequirements('');
      setMinSalary(0);
      setMaxSalary(0);
      setMinSalaryDisplay('');
      setMaxSalaryDisplay('');
      setWorkModel('remote');
      setStatus('active');
      setSelectedStages(DEFAULT_STAGES);
    }
  }, [job]);

  // Remove formatação e retorna apenas números
  function parseCurrency(value: string): number {
    const numbers = value.replace(/[^\d]/g, '');
    return numbers ? parseInt(numbers, 10) / 100 : 0;
  }

  // Handler para salário mínimo
  function handleMinSalaryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;
    const numericValue = parseCurrency(rawValue);
    setMinSalary(numericValue);
    setMinSalaryDisplay(formatCurrency(numericValue));
  }

  // Handler para salário máximo
  function handleMaxSalaryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;
    const numericValue = parseCurrency(rawValue);
    setMaxSalary(numericValue);
    setMaxSalaryDisplay(formatCurrency(numericValue));
  }

  // Handler para toggle de etapas
  function toggleStage(stageKey: CandidateStage) {
    // Etapas obrigatórias não podem ser removidas
    if (MANDATORY_STAGES.includes(stageKey)) {
      return;
    }
    
    if (selectedStages.includes(stageKey)) {
      // Remove a etapa customizável
      setSelectedStages(selectedStages.filter(s => s !== stageKey));
    } else {
      // Adiciona na ordem correta
      const newStages = [...selectedStages, stageKey];
      // Ordena de acordo com a ordem em AVAILABLE_STAGES
      const orderedStages = AVAILABLE_STAGES
        .filter(stage => newStages.includes(stage.key))
        .map(stage => stage.key);
      setSelectedStages(orderedStages);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await onSubmit({
        title,
        seniority,
        client,
        description,
        requirements: requirements.split('\n').filter(r => r.trim()),
        salaryRange: {
          min: minSalary,
          max: maxSalary,
          currency: 'BRL',
        },
        workModel,
        status,
        customStages: selectedStages,
      });
      onClose();
    } catch (error) {
      console.error('Error submitting job:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{job ? 'Editar Vaga' : 'Nova Vaga'}</DialogTitle>
          <DialogDescription>
            {job ? 'Atualize os detalhes da vaga' : 'Crie uma nova vaga para sua empresa'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título da Vaga</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex: Desenvolvedor Full Stack"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="seniority">Nível de Senioridade</Label>
              <Select value={seniority} onValueChange={(v: any) => setSeniority(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior</SelectItem>
                  <SelectItem value="pleno">Pleno</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="client">Cliente</Label>
              <Input
                id="client"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="ex: Empresa ABC"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva as responsabilidades e expectativas para a vaga..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Requisitos</Label>
            <Textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Adicione os requisitos, um por linha"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minSalary">Salário Mínimo (R$)</Label>
              <Input
                id="minSalary"
                type="text"
                value={minSalaryDisplay}
                onChange={handleMinSalaryChange}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxSalary">Salário Máximo (R$)</Label>
              <Input
                id="maxSalary"
                type="text"
                value={maxSalaryDisplay}
                onChange={handleMaxSalaryChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workModel">Modelo de Trabalho</Label>
              <Select value={workModel} onValueChange={(v: any) => setWorkModel(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="remote">Remoto</SelectItem>
                  <SelectItem value="hybrid">Híbrido</SelectItem>
                  <SelectItem value="onsite">Presencial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(v: any) => setStatus(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="active">Ativa</SelectItem>
                  <SelectItem value="paused">Pausada</SelectItem>
                  <SelectItem value="closed">Fechada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Etapas do Pipeline (Kanban)</Label>
            <p className="text-sm text-gray-500">Personalize as etapas intermediárias do processo seletivo</p>
            
            {/* Etapas Obrigatórias */}
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
              <p className="text-xs font-medium text-gray-700 mb-2">Etapas Obrigatórias (sempre incluídas)</p>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_STAGES.filter(stage => MANDATORY_STAGES.includes(stage.key)).map(stage => (
                  <div key={stage.key} className="flex items-start space-x-2 opacity-60">
                    <Checkbox
                      id={`stage-${stage.key}`}
                      checked={true}
                      disabled={true}
                    />
                    <div className="grid gap-1 leading-none">
                      <label
                        htmlFor={`stage-${stage.key}`}
                        className="text-sm font-medium leading-none"
                      >
                        {stage.label}
                      </label>
                      <p className="text-xs text-gray-500">{stage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Etapas Customizáveis */}
            <div className="mt-3 p-3 bg-white rounded-lg border">
              <p className="text-xs font-medium text-gray-700 mb-2">Etapas Customizáveis (opcionais)</p>
              <p className="text-xs text-gray-500 mb-3">Você pode renomear as etapas customizáveis conforme necessário</p>
              <div className="space-y-3">
                {AVAILABLE_STAGES.filter(stage => CUSTOMIZABLE_STAGES.includes(stage.key)).map(stage => (
                  <div key={stage.key} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <Checkbox
                      id={`stage-${stage.key}`}
                      checked={selectedStages.includes(stage.key)}
                      onCheckedChange={() => toggleStage(stage.key)}
                      className="mt-2"
                    />
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Input
                          value={customStageNames[stage.key]}
                          onChange={(e) => setCustomStageNames({
                            ...customStageNames,
                            [stage.key]: e.target.value
                          })}
                          placeholder={stage.label}
                          className="h-8 text-sm font-medium"
                          disabled={!selectedStages.includes(stage.key)}
                        />
                      </div>
                      <p className="text-xs text-gray-500 pl-1">{stage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <p className="text-xs text-gray-400 pt-2">
              Total: {selectedStages.length} etapa{selectedStages.length !== 1 ? 's' : ''} (4 obrigatórias + {selectedStages.length - 4} customizáveis)
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : job ? 'Salvar' : 'Criar Vaga'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}