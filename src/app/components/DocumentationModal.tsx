import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { FileText, Download, X, BookOpen, Users, Briefcase, Search, Settings, Shield, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface DocumentationModalProps {
  open: boolean;
  onClose: () => void;
}

export function DocumentationModal({ open, onClose }: DocumentationModalProps) {
  const [activeSection, setActiveSection] = useState('overview');

  const handlePrint = () => {
    window.print();
  };

  const sections = [
    { id: 'overview', label: 'Visão Geral', icon: BookOpen },
    { id: 'screens', label: 'Telas', icon: FileText },
    { id: 'features', label: 'Funcionalidades', icon: Settings },
    { id: 'permissions', label: 'Permissões', icon: Shield },
    { id: 'flows', label: 'Fluxos', icon: TrendingUp },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-orange-600" />
                Documentação do Sistema
              </DialogTitle>
              <DialogDescription className="mt-1">
                Qaracter Talent Flow - Sistema ATS completo
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handlePrint}
                variant="outline"
                className="border-orange-200 text-orange-600 hover:bg-orange-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Imprimir/PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar de navegação */}
          <div className="w-48 border-r bg-gray-50 p-4 overflow-y-auto">
            <nav className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                      activeSection === section.id
                        ? 'bg-orange-100 text-orange-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {section.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Conteúdo principal */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeSection === 'overview' && <OverviewSection />}
            {activeSection === 'screens' && <ScreensSection />}
            {activeSection === 'features' && <FeaturesSection />}
            {activeSection === 'permissions' && <PermissionsSection />}
            {activeSection === 'flows' && <FlowsSection />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OverviewSection() {
  return (
    <div className="space-y-6 print:space-y-4">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">🎯 Visão Geral</h2>
        <p className="text-gray-600">Sistema ATS desenvolvido para Qaracter do Brasil</p>
      </div>

      <div className="bg-gradient-to-r from-orange-50 to-purple-50 rounded-lg p-6 border border-orange-200">
        <h3 className="text-xl font-bold text-gray-900 mb-3">Objetivo Principal</h3>
        <p className="text-gray-700 leading-relaxed">
          O <strong>Qaracter Talent Flow</strong> substitui o processo de recrutamento tradicional 
          feito via email e Microsoft Teams por uma plataforma estruturada e centralizada, permitindo 
          gerenciar todo o ciclo de vida de vagas e candidatos.
        </p>
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">🏗️ Arquitetura Técnica</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Frontend</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• React + TypeScript</li>
              <li>• Tailwind CSS v4</li>
              <li>• Shadcn UI Components</li>
            </ul>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Backend</h4>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Supabase Edge Functions</li>
              <li>• Hono Web Server</li>
              <li>• PostgreSQL Database</li>
            </ul>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">🎨 Identidade Visual</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#FF6B35' }}>
            <div className="text-white font-semibold">Laranja Qaracter</div>
            <div className="text-white text-xs mt-1">#FF6B35</div>
          </div>
          <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#8B5CF6' }}>
            <div className="text-white font-semibold">Roxo</div>
            <div className="text-white text-xs mt-1">#8B5CF6</div>
          </div>
          <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#10B981' }}>
            <div className="text-white font-semibold">Verde</div>
            <div className="text-white text-xs mt-1">#10B981</div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">📊 Estatísticas do Sistema</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">6</div>
            <div className="text-sm text-gray-600">Telas Principais</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">8</div>
            <div className="text-sm text-gray-600">Etapas Kanban</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">3</div>
            <div className="text-sm text-gray-600">Níveis de Acesso</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScreensSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">📱 Telas do Sistema</h2>
        <p className="text-gray-600">Descrição detalhada de cada tela</p>
      </div>

      {/* Tela 1: Login */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">1. Tela de Login</h3>
        </div>
        <p className="text-gray-600 mb-3">Autenticação segura via Supabase Auth</p>
        <div className="bg-gray-50 rounded p-3 text-sm">
          <strong>Campos:</strong>
          <ul className="mt-2 space-y-1 text-gray-700">
            <li>• Email (obrigatório)</li>
            <li>• Senha (obrigatória)</li>
          </ul>
        </div>
      </div>

      {/* Tela 2: Dashboard */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">2. Gestão de Vagas (Dashboard)</h3>
        </div>
        <p className="text-gray-600 mb-3">Hub central com 3 abas de visualização</p>
        
        <div className="space-y-3">
          <div className="bg-orange-50 border border-orange-200 rounded p-3">
            <h4 className="font-semibold text-gray-900 mb-1">📊 Aba 1: Vagas Abertas</h4>
            <p className="text-sm text-gray-700">Lista todas as vagas com status "ativo" em cards visuais</p>
            <ul className="mt-2 text-sm text-gray-600 space-y-1">
              <li>• Título, cliente, senioridade</li>
              <li>• Modelo de trabalho</li>
              <li>• Faixa salarial</li>
              <li>• Número de candidatos</li>
            </ul>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded p-3">
            <h4 className="font-semibold text-gray-900 mb-1">🏢 Aba 2: Vagas por Cliente</h4>
            <p className="text-sm text-gray-700">Agrupa vagas pelo campo cliente com visualização hierárquica</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-semibold text-gray-900 mb-1">👥 Aba 3: Todos os Candidatos</h4>
            <p className="text-sm text-gray-700">Lista consolidada de TODOS os candidatos com busca inteligente</p>
            <div className="mt-2 bg-white rounded p-2 text-xs">
              <strong>🔍 Busca Inteligente:</strong>
              <ul className="mt-1 space-y-0.5 text-gray-600">
                <li>• Filtros por skills (React, Node.js, Python...)</li>
                <li>• Score mínimo e faixa salarial</li>
                <li>• Origem (Hunting, LinkedIn, Indicação)</li>
                <li>• Período de cadastro (7/30 dias)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Tela 3: Kanban */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">3. Kanban Board - Pipeline de Candidatos</h3>
        </div>
        <p className="text-gray-600 mb-3">Visualização em colunas do processo seletivo</p>
        
        <div className="bg-gray-50 rounded p-3">
          <h4 className="font-semibold text-gray-900 mb-2">Etapas do Processo:</h4>
          
          <div className="space-y-2">
            <div className="bg-green-50 border border-green-200 rounded p-2 text-sm">
              <strong className="text-green-800">Etapas Obrigatórias (4):</strong>
              <div className="mt-1 text-gray-700">
                📥 Talentos Inscritos → 📞 Abordados → 💼 Oferta → ✅ Aprovado
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-2 text-sm">
              <strong className="text-blue-800">Etapas Customizáveis (4):</strong>
              <div className="mt-1 text-gray-700">
                🎯 Fit Cultural → 💻 Fit Técnico → 👔 Gestor Cliente → 🔍 Background Check
              </div>
              <p className="text-xs text-gray-600 mt-1">*Podem ser ativadas/desativadas por vaga</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded p-2 text-sm">
              <strong className="text-red-800">Etapa Especial:</strong>
              <div className="mt-1 text-gray-700">
                ❌ Reprovados - Coluna automática para candidatos não aprovados
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded p-3 text-sm">
          <strong>📋 Informações no Card do Candidato:</strong>
          <div className="grid grid-cols-2 gap-2 mt-2 text-gray-700">
            <div>• Foto (avatar)</div>
            <div>• Nome completo</div>
            <div>• Email</div>
            <div>• Telefone</div>
            <div>• Pretensão salarial</div>
            <div>• Score (1-5)</div>
            <div>• Tags/Skills</div>
            <div>• Ícone de currículo</div>
          </div>
        </div>
      </div>

      {/* Modais */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">4. Modais de Cadastro</h3>
        </div>
        
        <div className="space-y-3">
          <div className="bg-gray-50 rounded p-3">
            <h4 className="font-semibold text-gray-900 mb-2">📝 Modal de Vaga:</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Título, cliente, descrição, localização</li>
              <li>• Senioridade (Junior/Pleno/Senior)</li>
              <li>• Status (Ativo/Inativo)</li>
              <li>• Modelo de trabalho (Remoto/Híbrido/Presencial)</li>
              <li>• Faixa salarial (mín-máx)</li>
              <li>• Customização de etapas (toggles)</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded p-3">
            <h4 className="font-semibold text-gray-900 mb-2">👤 Modal de Candidato:</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Foto (upload de imagem)</li>
              <li>• Dados pessoais (nome, email, telefone, LinkedIn)</li>
              <li>• Cargo e empresa atual</li>
              <li>• Vaga (dropdown)</li>
              <li>• Pretensão salarial</li>
              <li>• Upload de currículo (PDF/DOC)</li>
              <li>• Origem (Hunting/LinkedIn/Indicação)</li>
              <li>• Observações</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturesSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">⚡ Funcionalidades</h2>
        <p className="text-gray-600">Recursos principais do sistema</p>
      </div>

      <div className="grid gap-4">
        <FeatureCard
          icon={Search}
          title="Busca Inteligente"
          description="Sistema avançado de filtros para encontrar candidatos ideais"
          features={[
            'Busca por múltiplas skills simultaneamente',
            'Filtro por faixa salarial e score',
            'Filtro por origem (Hunting, LinkedIn, Indicação)',
            'Filtro por período de cadastro',
            'Contador de filtros ativos',
            'Resultados em tempo real'
          ]}
        />

        <FeatureCard
          icon={TrendingUp}
          title="Gestão de Pipeline"
          description="Acompanhamento visual do processo seletivo"
          features={[
            'Kanban board interativo',
            'Drag & drop entre etapas',
            'Aprovação/reprovação com justificativa',
            'Histórico completo de movimentações',
            'Observações em cada etapa',
            'Contador de candidatos por coluna'
          ]}
        />

        <FeatureCard
          icon={Settings}
          title="Customização por Vaga"
          description="Adapte o processo para cada cliente"
          features={[
            '4 etapas obrigatórias',
            '4 etapas customizáveis',
            'Ativar/desativar etapas por vaga',
            'Ordem personalizada das etapas',
            'Fit Cultural antes de Fit Técnico',
            'Flexibilidade total no processo'
          ]}
        />

        <FeatureCard
          icon={FileText}
          title="Gestão de Documentos"
          description="Upload e armazenamento seguro"
          features={[
            'Upload de currículos (PDF/DOC)',
            'Upload de fotos dos candidatos',
            'Preview de imagens',
            'Armazenamento seguro (Supabase Storage)',
            'Tamanho máximo: 10MB (currículos), 5MB (fotos)',
            'Acesso controlado aos arquivos'
          ]}
        />

        <FeatureCard
          icon={Shield}
          title="Segurança e LGPD"
          description="Conformidade com proteção de dados"
          features={[
            'Autenticação obrigatória',
            'Criptografia em trânsito (HTTPS)',
            'Níveis de permissão',
            'Logs de auditoria',
            'Direito ao esquecimento (exclusão)',
            'Dados sensíveis protegidos'
          ]}
        />

        <FeatureCard
          icon={Users}
          title="Validações Inteligentes"
          description="Prevenção de erros e duplicações"
          features={[
            'Email único no sistema',
            'Validação de formato de email',
            'Validação de telefone brasileiro',
            'Validação de faixa salarial',
            'Confirmação antes de excluir',
            'Mensagens de erro contextualizadas'
          ]}
        />
      </div>
    </div>
  );
}

function PermissionsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">👥 Níveis de Permissão</h2>
        <p className="text-gray-600">Controle de acesso ao sistema</p>
      </div>

      <div className="space-y-4">
        <div className="border-2 border-orange-300 rounded-lg p-5 bg-orange-50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center text-white text-xl">
              👑
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Administrador</h3>
              <p className="text-sm text-gray-600">Acesso total ao sistema</p>
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <PermissionItem text="✅ Criar, editar e excluir vagas" />
            <PermissionItem text="✅ Gerenciar todos os candidatos" />
            <PermissionItem text="✅ Aprovar/reprovar em qualquer etapa" />
            <PermissionItem text="✅ Acesso a todos os filtros e buscas" />
            <PermissionItem text="✅ Gerenciar usuários e permissões" />
            <PermissionItem text="✅ Acesso ao Nuclear Delete (Ctrl+Shift+N)" />
            <PermissionItem text="✅ Ver histórico completo" />
          </div>
        </div>

        <div className="border-2 border-blue-300 rounded-lg p-5 bg-blue-50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl">
              🔧
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Recrutador</h3>
              <p className="text-sm text-gray-600">Gerenciamento de vagas e candidatos</p>
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <PermissionItem text="✅ Criar e editar vagas" />
            <PermissionItem text="✅ Adicionar candidatos" />
            <PermissionItem text="✅ Movimentar candidatos no pipeline" />
            <PermissionItem text="✅ Aprovar/reprovar candidatos" />
            <PermissionItem text="✅ Usar busca inteligente" />
            <PermissionItem text="✅ Adicionar observações" />
            <PermissionItem text="❌ Excluir vagas de outros usuários" />
            <PermissionItem text="❌ Acesso ao Nuclear Delete" />
          </div>
        </div>

        <div className="border-2 border-gray-300 rounded-lg p-5 bg-gray-50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gray-600 rounded-lg flex items-center justify-center text-white text-xl">
              👁️
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Visualizador</h3>
              <p className="text-sm text-gray-600">Acesso somente leitura</p>
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <PermissionItem text="✅ Visualizar vagas" />
            <PermissionItem text="✅ Visualizar candidatos" />
            <PermissionItem text="✅ Ver histórico de movimentações" />
            <PermissionItem text="✅ Usar busca e filtros" />
            <PermissionItem text="❌ Criar ou editar vagas" />
            <PermissionItem text="❌ Adicionar candidatos" />
            <PermissionItem text="❌ Movimentar candidatos" />
            <PermissionItem text="❌ Aprovar/reprovar" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FlowsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">🔄 Fluxos de Trabalho</h2>
        <p className="text-gray-600">Processos principais do sistema</p>
      </div>

      {/* Fluxo 1 */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold">1</span>
          Criar Vaga e Adicionar Candidatos
        </h3>
        <div className="space-y-2">
          <FlowStep number="1" text="Login no sistema" />
          <FlowStep number="2" text="Clicar em 'Nova Vaga' no Dashboard" />
          <FlowStep number="3" text="Preencher formulário da vaga (título, cliente, senioridade...)" />
          <FlowStep number="4" text="Customizar etapas do processo (opcional)" />
          <FlowStep number="5" text="Salvar vaga" />
          <FlowStep number="6" text="Clicar na vaga para abrir o Kanban" />
          <FlowStep number="7" text="Clicar em 'Novo Candidato'" />
          <FlowStep number="8" text="Preencher dados do candidato" />
          <FlowStep number="9" text="Upload de foto e currículo" />
          <FlowStep number="10" text="Salvar candidato" />
          <FlowStep number="11" text="Candidato aparece na coluna 'Talentos Inscritos'" />
        </div>
      </div>

      {/* Fluxo 2 */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">2</span>
          Processar Candidato no Pipeline (Aprovar)
        </h3>
        <div className="space-y-2">
          <FlowStep number="1" text="Abrir Kanban da vaga" />
          <FlowStep number="2" text="Localizar candidato na etapa atual" />
          <FlowStep number="3" text="Clicar em botão 'Aprovar' no card" />
          <FlowStep number="4" text="Modal abre solicitando observações" />
          <FlowStep number="5" text="Inserir observações sobre a aprovação" />
          <FlowStep number="6" text="Confirmar ação" />
          <FlowStep number="7" text="Candidato move para próxima etapa automaticamente" />
          <FlowStep number="8" text="Histórico é registrado com data/hora/observações" />
          <FlowStep number="9" text="Repetir até etapa 'Aprovado'" />
        </div>
      </div>

      {/* Fluxo 3 */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold">3</span>
          Reprovar Candidato
        </h3>
        <div className="space-y-2">
          <FlowStep number="1" text="Abrir Kanban da vaga" />
          <FlowStep number="2" text="Localizar candidato em qualquer etapa" />
          <FlowStep number="3" text="Clicar em botão 'Reprovar' no card" />
          <FlowStep number="4" text="Modal abre solicitando motivo da reprovação" />
          <FlowStep number="5" text="Inserir motivo detalhado (obrigatório)" />
          <FlowStep number="6" text="Confirmar ação" />
          <FlowStep number="7" text="Candidato move para coluna 'Reprovados'" />
          <FlowStep number="8" text="Histórico registra reprovação com motivo" />
        </div>
      </div>

      {/* Fluxo 4 */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">4</span>
          Buscar Candidatos com Filtros Avançados
        </h3>
        <div className="space-y-2">
          <FlowStep number="1" text="Ir para 'Gestão de Vagas' (Dashboard)" />
          <FlowStep number="2" text="Clicar na aba 'Todos os Candidatos'" />
          <FlowStep number="3" text="Clicar em 'Busca Inteligente'" />
          <FlowStep number="4" text="Modal abre com filtros avançados" />
          <FlowStep number="5" text="Selecionar skills necessárias (React, Node.js...)" />
          <FlowStep number="6" text="Definir faixa salarial (mín-máx)" />
          <FlowStep number="7" text="Selecionar score mínimo (1-5)" />
          <FlowStep number="8" text="Filtrar por origem (Hunting/LinkedIn/Indicação)" />
          <FlowStep number="9" text="Filtrar por período (7/30 dias ou todos)" />
          <FlowStep number="10" text="Clicar em 'Buscar Candidatos'" />
          <FlowStep number="11" text="Sistema filtra e exibe resultados" />
          <FlowStep number="12" text="Clicar em candidato para ver detalhes ou editar" />
        </div>
      </div>

      {/* Info adicional */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
        <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
          💡 Dica de Uso
        </h4>
        <p className="text-sm text-blue-800">
          <strong>Atalho secreto:</strong> Pressione <kbd className="px-2 py-1 bg-white rounded border border-blue-300 font-mono text-xs">Ctrl + Shift + N</kbd> para 
          acessar o painel Nuclear Delete (apenas administradores). Use com cautela, pois esta ação é irreversível!
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, features }: any) {
  return (
    <div className="border border-gray-200 rounded-lg p-5 bg-white">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
          <Icon className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
      <ul className="space-y-1.5 mt-3">
        {features.map((feature: string, index: number) => (
          <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
            <span className="text-orange-600 mt-0.5">•</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PermissionItem({ text }: { text: string }) {
  return (
    <div className="text-sm text-gray-700 font-medium">{text}</div>
  );
}

function FlowStep({ number, text }: { number: string; text: string }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs">
        {number}
      </span>
      <span className="text-gray-700 pt-0.5">{text}</span>
    </div>
  );
}
