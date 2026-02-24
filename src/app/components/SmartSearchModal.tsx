import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Candidate } from '@/app/types';
import { Search, X, Sparkles } from 'lucide-react';

interface SmartSearchFilters {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  minScore?: number;
  maxSalary?: number;
  minSalary?: number;
  dateRange?: '7days' | '30days' | 'all';
  source?: 'hunting' | 'linkedin' | 'indicacao' | 'all';
}

interface SmartSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSearch: (filters: SmartSearchFilters) => void;
  allCandidates: Candidate[];
}

const AVAILABLE_SKILLS = [
  'React',
  'Node.js',
  'TypeScript',
  'Python',
  'Flutter',
  'Dart',
  'PostgreSQL',
  'Firebase',
  'AWS',
  'Docker',
  'Kubernetes',
  'GraphQL',
  'MongoDB',
  'Redis',
];

export function SmartSearchModal({ open, onClose, onSearch, allCandidates }: SmartSearchModalProps) {
  const [filters, setFilters] = useState<SmartSearchFilters>({
    name: '',
    email: '',
    phone: '',
    skills: [],
    minScore: undefined,
    maxSalary: undefined,
    minSalary: undefined,
    dateRange: 'all',
    source: 'all',
  });

  const handleSkillToggle = (skill: string) => {
    setFilters(prev => ({
      ...prev,
      skills: prev.skills?.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...(prev.skills || []), skill]
    }));
  };

  const handleSearch = () => {
    onSearch(filters);
    onClose();
  };

  const handleClear = () => {
    setFilters({
      name: '',
      email: '',
      phone: '',
      skills: [],
      minScore: undefined,
      maxSalary: undefined,
      minSalary: undefined,
      dateRange: 'all',
      source: 'all',
    });
  };

  // Conta quantos filtros estão ativos
  const activeFiltersCount = 
    (filters.name ? 1 : 0) +
    (filters.email ? 1 : 0) +
    (filters.phone ? 1 : 0) +
    (filters.skills && filters.skills.length > 0 ? 1 : 0) +
    (filters.minScore ? 1 : 0) +
    (filters.maxSalary ? 1 : 0) +
    (filters.minSalary ? 1 : 0) +
    (filters.dateRange !== 'all' ? 1 : 0) +
    (filters.source !== 'all' ? 1 : 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-5 h-5 text-orange-600" />
            Busca Inteligente
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Use filtros avançados para encontrar os candidatos ideais
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Informações básicas */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
              📋 Informações Básicas
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  placeholder="Ex: João Silva"
                  value={filters.name || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Ex: joao@example.com"
                  value={filters.email || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  placeholder="Ex: (11) 99999-9999"
                  value={filters.phone || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Skills/Tecnologias */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
              💻 Skills & Tecnologias
            </h3>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SKILLS.map(skill => (
                <button
                  key={skill}
                  onClick={() => handleSkillToggle(skill)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    filters.skills?.includes(skill)
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
            {filters.skills && filters.skills.length > 0 && (
              <p className="text-xs text-gray-500">
                {filters.skills.length} skill{filters.skills.length > 1 ? 's' : ''} selecionada{filters.skills.length > 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Score e Salário */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
              📊 Score & Pretensão Salarial
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="minScore">Score Mínimo</Label>
                <Input
                  id="minScore"
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  placeholder="Ex: 3.5"
                  value={filters.minScore || ''}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    minScore: e.target.value ? parseFloat(e.target.value) : undefined 
                  }))}
                />
                <p className="text-xs text-gray-500 mt-1">De 1 a 5</p>
              </div>

              <div>
                <Label htmlFor="minSalary">Salário Mínimo (R$)</Label>
                <Input
                  id="minSalary"
                  type="number"
                  placeholder="Ex: 5000"
                  value={filters.minSalary || ''}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    minSalary: e.target.value ? parseInt(e.target.value) : undefined 
                  }))}
                />
              </div>

              <div>
                <Label htmlFor="maxSalary">Salário Máximo (R$)</Label>
                <Input
                  id="maxSalary"
                  type="number"
                  placeholder="Ex: 15000"
                  value={filters.maxSalary || ''}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    maxSalary: e.target.value ? parseInt(e.target.value) : undefined 
                  }))}
                />
              </div>
            </div>
          </div>

          {/* Fonte e Data */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
              🎯 Origem & Período
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="source">Fonte do Candidato</Label>
                <select
                  id="source"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  value={filters.source || 'all'}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    source: e.target.value as any 
                  }))}
                >
                  <option value="all">Todas as fontes</option>
                  <option value="hunting">Hunting</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="indicacao">Indicação</option>
                </select>
              </div>

              <div>
                <Label htmlFor="dateRange">Período de Cadastro</Label>
                <select
                  id="dateRange"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  value={filters.dateRange || 'all'}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    dateRange: e.target.value as any 
                  }))}
                >
                  <option value="all">Todos os períodos</option>
                  <option value="7days">Últimos 7 dias</option>
                  <option value="30days">Últimos 30 dias</option>
                </select>
              </div>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900">
                  {activeFiltersCount > 0 ? (
                    <>
                      {activeFiltersCount} filtro{activeFiltersCount > 1 ? 's' : ''} ativo{activeFiltersCount > 1 ? 's' : ''}
                    </>
                  ) : (
                    'Nenhum filtro aplicado'
                  )}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Total de {allCandidates.length} candidato{allCandidates.length !== 1 ? 's' : ''} no sistema
                </p>
              </div>
              <Search className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Botões de ação */}
        <div className="flex gap-3 mt-6 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClear}
            className="flex-1"
            disabled={activeFiltersCount === 0}
          >
            <X className="w-4 h-4 mr-2" />
            Limpar Filtros
          </Button>
          <Button
            onClick={handleSearch}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
          >
            <Search className="w-4 h-4 mr-2" />
            Buscar Candidatos
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}