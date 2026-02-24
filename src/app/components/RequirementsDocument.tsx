import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Download, FileText } from 'lucide-react';

interface RequirementsDocumentProps {
  open: boolean;
  onClose: () => void;
}

export function RequirementsDocument({ open, onClose }: RequirementsDocumentProps) {
  const handlePrint = () => {
    // Abrir em nova aba para impressão completa
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF');
      return;
    }

    const content = document.getElementById('print-content');
    if (!content) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Especificações de Requisitos - Qaracter Talent Flow</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3/dist/tailwind.min.css" rel="stylesheet">
          <style>
            @page { size: A4; margin: 1.5cm 1cm; }
            body { font-family: system-ui, -apple-system, sans-serif; }
            .print-page-break { page-break-before: always; }
            .print-avoid-break { page-break-inside: avoid; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          </style>
        </head>
        <body>
          ${content.innerHTML}
          <script>
            window.onload = () => {
              setTimeout(() => window.print(), 500);
            };
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[90vw] w-[1200px] max-h-[90vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-white print:hidden">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900">
                📋 Especificações de Requisitos do Sistema
              </DialogTitle>
              <DialogDescription>
                Qaracter Talent Flow - Documento Técnico Completo (60+ páginas)
              </DialogDescription>
            </div>
            <div className="flex flex-col gap-2">
              <Button 
                onClick={handlePrint}
                className="bg-orange-600 hover:bg-orange-700 text-white text-base px-6 py-6 h-auto"
              >
                <Download className="w-5 h-5 mr-2" />
                <div className="flex flex-col items-start">
                  <span className="font-bold">Gerar PDF Completo</span>
                  <span className="text-xs font-normal">Todas as 6 telas incluídas</span>
                </div>
              </Button>
              <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-900">
                <strong>📄 Dica:</strong> Na janela de impressão, selecione <strong>"Todas"</strong> as páginas para garantir o documento completo
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 bg-white print:overflow-visible print:p-0" id="print-content">
          <div className="max-w-[900px] mx-auto space-y-8 print:max-w-full print:space-y-6">
            {/* Capa */}
            <div className="text-center py-12 border-b-2 border-gray-300 print-page-break">
              <div className="mb-8">
                <div className="w-20 h-20 bg-orange-600 rounded-full mx-auto flex items-center justify-center mb-4">
                  <FileText className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  ESPECIFICAÇÕES DE REQUISITOS
                </h1>
                <h2 className="text-2xl text-gray-700 mb-8">
                  Sistema ATS - Qaracter Talent Flow
                </h2>
              </div>
              
              <div className="space-y-3 text-left max-w-md mx-auto bg-gray-50 p-6 rounded-lg">
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Cliente:</span>
                  <span>Qaracter do Brasil</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Sistema:</span>
                  <span>Talent Flow ATS</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Versão:</span>
                  <span>1.0.0</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="font-semibold">Data:</span>
                  <span>Fevereiro 2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Tipo:</span>
                  <span>Sistema Web (SaaS)</span>
                </div>
              </div>
            </div>

            {/* 1. INTRODUÇÃO */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                1. INTRODUÇÃO
              </h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">1.1 Propósito</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Este documento descreve as especificações funcionais e técnicas do <strong>Qaracter Talent Flow</strong>, 
                    um sistema ATS (Applicant Tracking System) desenvolvido para a Qaracter do Brasil. O objetivo é 
                    substituir o processo atual de recrutamento feito via email e Microsoft Teams por uma plataforma 
                    estruturada, centralizada e eficiente.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">1.2 Escopo</h3>
                  <p className="text-gray-700 leading-relaxed mb-2">
                    O sistema contempla:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                    <li>Gestão completa de vagas e candidatos</li>
                    <li>Pipeline visual tipo Kanban com etapas customizáveis</li>
                    <li>Busca inteligente com filtros avançados</li>
                    <li>Upload e armazenamento de documentos (currículos, fotos)</li>
                    <li>Histórico completo de movimentações</li>
                    <li>Sistema de aprovação/reprovação com justificativas</li>
                    <li>Controle de acesso por níveis de permissão</li>
                    <li>Compliance com LGPD</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">1.3 Público-Alvo</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                    <li><strong>Recrutadores:</strong> Usuários principais que gerenciam vagas e candidatos</li>
                    <li><strong>Administradores:</strong> Gestores com acesso total ao sistema</li>
                    <li><strong>Visualizadores:</strong> Stakeholders com acesso somente leitura</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 2. REQUISITOS FUNCIONAIS */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                2. REQUISITOS FUNCIONAIS
              </h2>

              <div className="space-y-6">
                {/* RF001 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF001 - Autenticação de Usuários</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> O sistema deve permitir login seguro via email e senha.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Validação de credenciais via Supabase Auth</li>
                    <li>Mensagens de erro contextualizadas</li>
                    <li>Redirecionamento automático após login bem-sucedido</li>
                    <li>Sessão persistente até logout manual</li>
                  </ul>
                </div>

                {/* RF002 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF002 - Gestão de Vagas</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Criar, editar e visualizar vagas de emprego.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Campos obrigatórios: título, cliente, senioridade, status, modelo de trabalho, faixa salarial</li>
                    <li>Customização de etapas do processo seletivo (4 obrigatórias + 4 customizáveis)</li>
                    <li>Visualização em três abas: Vagas Abertas, Por Cliente, Todos os Candidatos</li>
                    <li>Cards visuais com informações resumidas</li>
                  </ul>
                </div>

                {/* RF003 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF003 - Gestão de Candidatos</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Adicionar, editar e excluir candidatos no sistema.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Campos: nome, email, telefone, LinkedIn, cargo, empresa, vaga, pretensão salarial, origem</li>
                    <li>Upload de foto (JPG/PNG, max 5MB)</li>
                    <li>Upload de currículo (PDF/DOC, max 10MB)</li>
                    <li>Validação de email único no sistema</li>
                    <li>Mensagem de erro se candidato já cadastrado</li>
                  </ul>
                </div>

                {/* RF004 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF004 - Pipeline Kanban</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Visualizar candidatos em colunas representando etapas do processo.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Etapas obrigatórias: Talentos Inscritos, Abordados, Oferta, Aprovado</li>
                    <li>Etapas customizáveis: Fit Cultural, Fit Técnico, Gestor Cliente, Background Check</li>
                    <li>Coluna especial "Reprovados" (vermelha)</li>
                    <li>Drag & drop entre colunas</li>
                    <li>Contador de candidatos por coluna</li>
                  </ul>
                </div>

                {/* RF005 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF005 - Aprovação e Reprovação</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Aprovar ou reprovar candidatos com justificativa.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Modal de confirmação com campo de observações obrigatório</li>
                    <li>Aprovação move para próxima etapa automaticamente</li>
                    <li>Reprovação move para coluna "Reprovados"</li>
                    <li>Histórico registra data/hora/ação/observações</li>
                    <li>Toast de confirmação após ação</li>
                  </ul>
                </div>

                {/* RF006 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF006 - Busca Inteligente</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Sistema de busca com filtros avançados.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Média</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Busca por nome, email, telefone</li>
                    <li>Filtro por skills/tecnologias (seleção múltipla)</li>
                    <li>Filtro por faixa salarial (mín-máx)</li>
                    <li>Filtro por score mínimo (1-5)</li>
                    <li>Filtro por origem (Hunting, LinkedIn, Indicação)</li>
                    <li>Filtro por período de cadastro (7/30 dias)</li>
                    <li>Contador de filtros ativos</li>
                    <li>Botão "Limpar Filtros"</li>
                  </ul>
                </div>

                {/* RF007 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF007 - Histórico de Movimentações</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Registrar todas as ações realizadas sobre candidatos.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Armazenar: data/hora, etapa origem, etapa destino, ação, observações, usuário</li>
                    <li>Visualização cronológica</li>
                    <li>Não permitir edição de histórico</li>
                  </ul>
                </div>

                {/* RF008 */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RF008 - Níveis de Permissão</h3>
                  <p className="text-gray-700 mb-2"><strong>Descrição:</strong> Controlar acesso baseado em perfis de usuário.</p>
                  <p className="text-gray-700 mb-2"><strong>Prioridade:</strong> Alta</p>
                  <p className="text-gray-700"><strong>Critérios de Aceite:</strong></p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li><strong>Admin:</strong> Acesso total, incluindo Nuclear Delete</li>
                    <li><strong>Recrutador:</strong> Criar vagas, gerenciar candidatos, aprovar/reprovar</li>
                    <li><strong>Visualizador:</strong> Somente leitura</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 3. DESCRIÇÃO DAS TELAS */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                3. DESCRIÇÃO DAS TELAS
              </h2>

              {/* Tela 1: Login */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50 print-avoid-break">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">1</span>
                  Tela de Login
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Autenticar usuários no sistema via Supabase Auth.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Elementos da Interface:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Logo Qaracter (centralizado)</li>
                      <li>Título: "Talent Flow - Sistema ATS"</li>
                      <li>Campo de entrada: Email (obrigatório)</li>
                      <li>Campo de entrada: Senha (obrigatório, mascarado)</li>
                      <li>Botão: "Entrar" (laranja #FF6B35)</li>
                      <li>Mensagens de erro contextualizadas</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Validação de campos em tempo real</li>
                      <li>Verificação de credenciais no Supabase</li>
                      <li>Redirecionamento para Dashboard se sucesso</li>
                      <li>Exibição de mensagem de erro se falha</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN001: Email deve ser válido e cadastrado no sistema</li>
                      <li>RN002: Senha deve ter no mínimo 6 caracteres</li>
                      <li>RN003: Sessão expira após inatividade</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Tela 2: Dashboard / Gestão de Vagas */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50 print:break-before-page">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">2</span>
                  Dashboard - Gestão de Vagas
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Hub central para visualizar e gerenciar vagas e candidatos.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Elementos da Interface:</h4>
                    
                    {/* Header */}
                    <div className="mb-3 bg-white p-3 rounded border">
                      <h5 className="font-semibold text-gray-800 text-sm mb-2">Header (fixo):</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Logo Qaracter</li>
                        <li>Título: "Talent Flow"</li>
                        <li>Botão "Voltar" (quando em Kanban)</li>
                        <li>Nome e email do usuário logado</li>
                        <li>Botão "Sair"</li>
                      </ul>
                    </div>

                    {/* Aba 1 */}
                    <div className="mb-3 bg-orange-50 p-3 rounded border border-orange-200">
                      <h5 className="font-semibold text-orange-900 text-sm mb-2">Aba 1: Vagas Abertas</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Grid de cards com vagas ativas</li>
                        <li>Card exibe: título, cliente, senioridade, modelo, salário, nº candidatos, data</li>
                        <li>Botão "Nova Vaga" (topo direito)</li>
                        <li>Botão "Editar" em cada card</li>
                        <li>Clicar no card abre Kanban da vaga</li>
                      </ul>
                    </div>

                    {/* Aba 2 */}
                    <div className="mb-3 bg-purple-50 p-3 rounded border border-purple-200">
                      <h5 className="font-semibold text-purple-900 text-sm mb-2">Aba 2: Vagas por Cliente</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Lista agrupada por cliente</li>
                        <li>Expandir/recolher por cliente</li>
                        <li>Contador de vagas por cliente</li>
                        <li>Mesmas ações da Aba 1</li>
                      </ul>
                    </div>

                    {/* Aba 3 */}
                    <div className="mb-3 bg-blue-50 p-3 rounded border border-blue-200">
                      <h5 className="font-semibold text-blue-900 text-sm mb-2">Aba 3: Todos os Candidatos</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Barra de busca (texto livre)</li>
                        <li>Botão "Busca Inteligente" (abre modal de filtros)</li>
                        <li>Lista de todos os candidatos do sistema</li>
                        <li>Card do candidato: foto, nome, email, telefone, vaga, etapa, salário</li>
                        <li>Botão "Editar" em cada candidato</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Carregamento automático de vagas ao entrar</li>
                      <li>Navegação entre abas sem recarregar página</li>
                      <li>Busca em tempo real na Aba 3</li>
                      <li>Modais para criar/editar vagas e candidatos</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN004: Apenas vagas com status "active" aparecem na Aba 1</li>
                      <li>RN005: Aba 3 exibe candidatos de TODAS as vagas</li>
                      <li>RN006: Busca inteligente só disponível na Aba 3</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Tela 3: Kanban Board */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50 print:break-before-page">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">3</span>
                  Kanban Board - Pipeline de Candidatos
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Visualizar e movimentar candidatos pelas etapas do processo seletivo.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Elementos da Interface:</h4>
                    
                    {/* Header Kanban */}
                    <div className="mb-3 bg-white p-3 rounded border">
                      <h5 className="font-semibold text-gray-800 text-sm mb-2">Header do Kanban:</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Título: "Pipeline de Candidatos"</li>
                        <li>Dropdown de seleção de vaga</li>
                        <li>Badge de status da vaga</li>
                        <li>Informações: senioridade, cliente, modelo</li>
                        <li>Botões: "Nova Vaga", "Novo Candidato"</li>
                      </ul>
                    </div>

                    {/* Colunas */}
                    <div className="mb-3 bg-green-50 p-3 rounded border border-green-200">
                      <h5 className="font-semibold text-green-900 text-sm mb-2">Colunas (Etapas):</h5>
                      <div className="space-y-2 text-sm">
                        <div>
                          <strong className="text-gray-800">Obrigatórias (4):</strong>
                          <ul className="list-disc list-inside text-gray-700 ml-4">
                            <li>📥 Talentos Inscritos</li>
                            <li>📞 Abordados</li>
                            <li>💼 Oferta</li>
                            <li>✅ Aprovado</li>
                          </ul>
                        </div>
                        <div>
                          <strong className="text-gray-800">Customizáveis (4):</strong>
                          <ul className="list-disc list-inside text-gray-700 ml-4">
                            <li>🎯 Fit Cultural</li>
                            <li>💻 Fit Técnico</li>
                            <li>👔 Gestor Cliente</li>
                            <li>🔍 Background Check</li>
                          </ul>
                        </div>
                        <div>
                          <strong className="text-red-700">Especial:</strong>
                          <ul className="list-disc list-inside text-red-700 ml-4">
                            <li>❌ Reprovados (sempre visível, fundo vermelho)</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Card do Candidato */}
                    <div className="mb-3 bg-blue-50 p-3 rounded border border-blue-200">
                      <h5 className="font-semibold text-blue-900 text-sm mb-2">Card do Candidato:</h5>
                      <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                        <li>Foto (avatar circular)</li>
                        <li>Nome completo</li>
                        <li>Email</li>
                        <li>Telefone</li>
                        <li>Pretensão salarial</li>
                        <li>Score (1-5 estrelas)</li>
                        <li>Tags/Skills (pills)</li>
                        <li>Ícone de currículo (se anexado)</li>
                        <li>Botões: "Editar", "Aprovar", "Reprovar"</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Arrastar e soltar (drag & drop) entre colunas</li>
                      <li>Clicar em "Aprovar" abre modal de confirmação</li>
                      <li>Clicar em "Reprovar" abre modal de justificativa</li>
                      <li>Contador atualiza automaticamente</li>
                      <li>Scroll horizontal se muitas colunas</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN007: Candidatos iniciam sempre em "Talentos Inscritos"</li>
                      <li>RN008: Aprovação move automaticamente para próxima etapa</li>
                      <li>RN009: Reprovação move sempre para coluna "Reprovados"</li>
                      <li>RN010: Ordem das etapas: Fit Cultural vem ANTES de Fit Técnico</li>
                      <li>RN011: Etapas customizáveis podem ser ativadas/desativadas por vaga</li>
                      <li>RN012: Coluna "Reprovados" sempre ao final</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Tela 4: Modal de Busca Inteligente */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50 print:break-before-page">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">4</span>
                  Modal - Busca Inteligente
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Permitir busca avançada de candidatos com múltiplos filtros combinados.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Elementos da Interface:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Título: "Busca Inteligente de Candidatos"</li>
                      <li>Contador: "X filtros ativos"</li>
                      <li>Total de candidatos no sistema</li>
                      <li><strong>Seção 1 - Informações Básicas:</strong> Nome, Email, Telefone</li>
                      <li><strong>Seção 2 - Skills:</strong> Botões de seleção (React, Node.js, Python, etc.)</li>
                      <li><strong>Seção 3 - Score & Salário:</strong> Score mínimo (1-5), Salário mín/máx</li>
                      <li><strong>Seção 4 - Origem & Período:</strong> Dropdown origem, Radio período</li>
                      <li>Botão "Limpar Filtros" (outline)</li>
                      <li>Botão "Buscar Candidatos" (laranja)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Contador atualiza em tempo real</li>
                      <li>Skills selecionados ficam destacados (laranja)</li>
                      <li>"Limpar Filtros" reseta todos os campos</li>
                      <li>"Buscar" fecha modal e aplica filtros na lista</li>
                      <li>Filtros são combinados com lógica AND</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN013: Busca considera apenas candidatos não excluídos</li>
                      <li>RN014: Skills são case-insensitive</li>
                      <li>RN015: Faixa salarial: salário máx deve ser maior que mín</li>
                      <li>RN016: Período "Últimos 7 dias" considera 168 horas</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Tela 5: Modal de Vaga */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">5</span>
                  Modal - Cadastro/Edição de Vaga
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Criar ou editar informações de uma vaga.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Elementos da Interface:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Título dinâmico: "Nova Vaga" ou "Editar Vaga"</li>
                      <li><strong>Campos obrigatórios (*):</strong></li>
                      <li className="ml-4">- Título da Vaga</li>
                      <li className="ml-4">- Cliente</li>
                      <li className="ml-4">- Senioridade (dropdown: Junior/Pleno/Senior)</li>
                      <li className="ml-4">- Status (dropdown: Ativo/Inativo)</li>
                      <li className="ml-4">- Modelo de Trabalho (dropdown: Remoto/Híbrido/Presencial)</li>
                      <li className="ml-4">- Salário Mínimo (R$)</li>
                      <li className="ml-4">- Salário Máximo (R$)</li>
                      <li><strong>Campos opcionais:</strong> Descrição, Localização</li>
                      <li><strong>Customização de Etapas:</strong> Toggle switches para ativar/desativar</li>
                      <li>Botões: "Salvar" (laranja), "Cancelar"</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Validação de campos obrigatórios ao salvar</li>
                      <li>Máscara de moeda nos campos de salário</li>
                      <li>Toast de sucesso após salvar</li>
                      <li>Modal fecha automaticamente após sucesso</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN017: Salário máximo deve ser maior que mínimo</li>
                      <li>RN018: 4 etapas obrigatórias não podem ser desativadas</li>
                      <li>RN019: Título da vaga deve ser único por cliente</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Tela 6: Modal de Candidato */}
              <div className="mb-8 border border-gray-300 rounded-lg p-6 bg-gray-50 print:break-before-page">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm">6</span>
                  Modal - Cadastro/Edição de Candidato
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Objetivo:</h4>
                    <p className="text-gray-700">Criar ou editar informações de um candidato.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Elementos da Interface:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Título dinâmico: "Novo Candidato" ou "Editar Candidato"</li>
                      <li>Upload de foto (preview circular)</li>
                      <li><strong>Campos obrigatórios (*):</strong></li>
                      <li className="ml-4">- Nome Completo</li>
                      <li className="ml-4">- Email</li>
                      <li className="ml-4">- Telefone</li>
                      <li className="ml-4">- Vaga (dropdown)</li>
                      <li className="ml-4">- Pretensão Salarial (R$)</li>
                      <li><strong>Campos opcionais:</strong></li>
                      <li className="ml-4">- LinkedIn</li>
                      <li className="ml-4">- Cargo Atual</li>
                      <li className="ml-4">- Empresa Atual</li>
                      <li className="ml-4">- Origem (dropdown: Hunting/LinkedIn/Indicação)</li>
                      <li className="ml-4">- Observações</li>
                      <li>Upload de currículo (PDF/DOC)</li>
                      <li>Botões: "Salvar" (verde), "Cancelar", "Excluir Candidato" (vermelho, só edição)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">Comportamento:</h4>
                    <ul className="list-disc list-inside text-gray-700 ml-4 text-sm space-y-1">
                      <li>Preview da foto em tempo real</li>
                      <li>Validação de email único</li>
                      <li>Máscara de telefone brasileiro</li>
                      <li>Máscara de moeda no salário</li>
                      <li>Preview do nome do currículo anexado</li>
                      <li>Confirmação dupla antes de excluir</li>
                      <li>Toast de erro se email duplicado</li>
                    </ul>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <h4 className="font-semibold text-blue-900 mb-1 text-sm">Regras de Negócio:</h4>
                    <ul className="list-disc list-inside text-blue-800 ml-4 text-sm space-y-1">
                      <li>RN020: Email deve ser único no sistema</li>
                      <li>RN021: Candidato duplicado retorna erro 409 com detalhes</li>
                      <li>RN022: Foto máximo 5MB (JPG/PNG)</li>
                      <li>RN023: Currículo máximo 10MB (PDF/DOC/DOCX)</li>
                      <li>RN024: Novo candidato sempre inicia em "Talentos Inscritos"</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. REQUISITOS NÃO-FUNCIONAIS */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                4. REQUISITOS NÃO-FUNCIONAIS
              </h2>

              <div className="space-y-4">
                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF001 - Performance</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Tempo de carregamento da lista de vagas: máximo 2 segundos</li>
                    <li>Busca inteligente: retornar resultados em menos de 1 segundo</li>
                    <li>Drag & drop: resposta visual instantânea (&lt;100ms)</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF002 - Segurança</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Autenticação via Supabase Auth (OAuth 2.0)</li>
                    <li>Comunicação HTTPS obrigatória</li>
                    <li>Tokens JWT para sessões</li>
                    <li>Proteção contra SQL Injection</li>
                    <li>Validação de inputs no backend</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF003 - Usabilidade</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Interface responsiva (desktop, tablet, mobile)</li>
                    <li>Feedback visual para todas as ações</li>
                    <li>Mensagens de erro claras e contextualizadas</li>
                    <li>Ícones intuitivos (Lucide React)</li>
                    <li>Cores acessíveis (contraste WCAG AA)</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF004 - Escalabilidade</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Suportar até 10.000 candidatos simultâneos</li>
                    <li>Paginação automática para listas grandes</li>
                    <li>Lazy loading de imagens</li>
                    <li>Caching de dados frequentes</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF005 - Compatibilidade</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Chrome 90+ (recomendado)</li>
                    <li>Firefox 88+</li>
                    <li>Safari 14+</li>
                    <li>Edge 90+</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF006 - LGPD / Privacidade</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Dados pessoais criptografados em repouso</li>
                    <li>Direito ao esquecimento (exclusão completa)</li>
                    <li>Logs de auditoria de acessos</li>
                    <li>Consentimento para armazenamento de dados</li>
                    <li>Acesso restrito por níveis de permissão</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">RNF007 - Disponibilidade</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 text-sm">
                    <li>Uptime mínimo: 99.5%</li>
                    <li>Manutenções programadas fora do horário comercial</li>
                    <li>Backup automático diário</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 5. FLUXOS DE NAVEGAÇÃO */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                5. FLUXOS DE NAVEGAÇÃO
              </h2>

              <div className="space-y-6">
                {/* Fluxo 1 */}
                <div className="bg-gray-50 border border-gray-300 rounded-lg p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Fluxo 1: Cadastro Completo de Vaga e Candidato</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <span className="text-gray-700 text-sm">Usuário faz login → Tela de Login</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <span className="text-gray-700 text-sm">Sistema valida e redireciona → Dashboard (Aba "Vagas Abertas")</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                      <span className="text-gray-700 text-sm">Clica em "Nova Vaga" → Modal de Vaga</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                      <span className="text-gray-700 text-sm">Preenche campos e customiza etapas → Clica "Salvar"</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
                      <span className="text-gray-700 text-sm">Vaga criada, toast de sucesso → Volta ao Dashboard</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">6</span>
                      <span className="text-gray-700 text-sm">Clica no card da vaga → Abre Kanban Board</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">7</span>
                      <span className="text-gray-700 text-sm">Clica em "Novo Candidato" → Modal de Candidato</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">8</span>
                      <span className="text-gray-700 text-sm">Preenche dados, faz upload de foto e currículo → Clica "Salvar"</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">9</span>
                      <span className="text-gray-700 text-sm">Candidato criado → Aparece em "Talentos Inscritos"</span>
                    </div>
                  </div>
                </div>

                {/* Fluxo 2 */}
                <div className="bg-gray-50 border border-gray-300 rounded-lg p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Fluxo 2: Processar Candidato no Pipeline</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <span className="text-gray-700 text-sm">Usuário abre Kanban da vaga</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <span className="text-gray-700 text-sm">Localiza candidato em "Talentos Inscritos"</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                      <span className="text-gray-700 text-sm">Clica em "Aprovar" → Modal de aprovação</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                      <span className="text-gray-700 text-sm">Insere observações (obrigatório) → Clica "Confirmar"</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
                      <span className="text-gray-700 text-sm">Candidato move para próxima etapa (ex: "Abordados")</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">6</span>
                      <span className="text-gray-700 text-sm">Histórico registra movimentação com data/hora/observações</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">7</span>
                      <span className="text-gray-700 text-sm">Repetir processo até etapa "Aprovado"</span>
                    </div>
                  </div>
                </div>

                {/* Fluxo 3 */}
                <div className="bg-gray-50 border border-gray-300 rounded-lg p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Fluxo 3: Busca Inteligente de Candidatos</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <span className="text-gray-700 text-sm">Usuário vai ao Dashboard → Aba "Todos os Candidatos"</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <span className="text-gray-700 text-sm">Clica em "Busca Inteligente" → Modal abre</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                      <span className="text-gray-700 text-sm">Seleciona skills desejadas (ex: React, Node.js)</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                      <span className="text-gray-700 text-sm">Define faixa salarial (ex: R$ 5.000 - R$ 8.000)</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
                      <span className="text-gray-700 text-sm">Seleciona score mínimo (ex: 4)</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">6</span>
                      <span className="text-gray-700 text-sm">Clica "Buscar Candidatos" → Modal fecha</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">7</span>
                      <span className="text-gray-700 text-sm">Lista filtra candidatos que atendem TODOS os critérios</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">8</span>
                      <span className="text-gray-700 text-sm">Usuário clica em candidato → Modal de edição</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 6. ARQUITETURA TÉCNICA */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                6. ARQUITETURA TÉCNICA
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">6.1 Stack Tecnológica</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">Frontend</h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li>• React 18+ (TypeScript)</li>
                        <li>• Tailwind CSS v4</li>
                        <li>• Shadcn UI Components</li>
                        <li>• Lucide React (ícones)</li>
                        <li>• Sonner (toasts)</li>
                        <li>• React Hook Form</li>
                      </ul>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h4 className="font-semibold text-green-900 mb-2">Backend</h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li>• Supabase Edge Functions</li>
                        <li>• Hono Web Server</li>
                        <li>• PostgreSQL 15+</li>
                        <li>• Supabase Storage</li>
                        <li>• Supabase Auth</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">6.2 Estrutura do Banco de Dados</h3>
                  <div className="bg-gray-50 border border-gray-300 rounded p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Tabela: kv_store_30115ddd</h4>
                    <p className="text-sm text-gray-700 mb-2">Estrutura chave-valor flexível para armazenar:</p>
                    <ul className="space-y-1 text-sm text-gray-700">
                      <li>• <strong>jobs:{'{'}jobId{'}'}</strong> - Dados das vagas</li>
                      <li>• <strong>candidates:{'{'}candidateId{'}'}</strong> - Dados dos candidatos</li>
                      <li>• <strong>history:{'{'}candidateId{'}'}</strong> - Histórico de movimentações</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">6.3 Armazenamento de Arquivos</h3>
                  <div className="bg-gray-50 border border-gray-300 rounded p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Supabase Storage Buckets:</h4>
                    <ul className="space-y-1 text-sm text-gray-700">
                      <li>• <strong>make-30115ddd-avatars</strong> - Fotos dos candidatos (privado)</li>
                      <li>• <strong>make-30115ddd-resumes</strong> - Currículos (privado)</li>
                      <li>• Acesso via Signed URLs (temporárias)</li>
                      <li>• Tamanho máximo: 5MB (fotos), 10MB (currículos)</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">6.4 Endpoints da API</h3>
                  <div className="space-y-2 text-sm">
                    <div className="bg-green-50 border-l-4 border-green-500 p-3">
                      <strong>GET</strong> /make-server-30115ddd/jobs - Lista todas as vagas
                    </div>
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-3">
                      <strong>POST</strong> /make-server-30115ddd/jobs - Cria nova vaga
                    </div>
                    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3">
                      <strong>PUT</strong> /make-server-30115ddd/jobs/{'{'}id{'}'} - Atualiza vaga
                    </div>
                    <div className="bg-green-50 border-l-4 border-green-500 p-3">
                      <strong>GET</strong> /make-server-30115ddd/jobs/{'{'}id{'}'}/candidates - Lista candidatos da vaga
                    </div>
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-3">
                      <strong>POST</strong> /make-server-30115ddd/jobs/{'{'}id{'}'}/candidates - Adiciona candidato
                    </div>
                    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3">
                      <strong>PUT</strong> /make-server-30115ddd/candidates/{'{'}id{'}'} - Atualiza candidato
                    </div>
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-3">
                      <strong>POST</strong> /make-server-30115ddd/candidates/{'{'}id{'}'}/move - Move candidato (aprovar/reprovar)
                    </div>
                    <div className="bg-red-50 border-l-4 border-red-500 p-3">
                      <strong>DELETE</strong> /make-server-30115ddd/candidates/{'{'}id{'}'} - Exclui candidato
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. CONSIDERAÇÕES FINAIS */}
            <section className="print:break-before-page">
              <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-orange-600 pb-2">
                7. CONSIDERAÇÕES FINAIS
              </h2>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">7.1 Funcionalidades Futuras (Roadmap)</h3>
                  <ul className="list-disc list-inside text-gray-700 ml-4 space-y-1">
                    <li>Integração com agenda do gestor (Google Calendar/Outlook)</li>
                    <li>Feedbacks automatizados por email</li>
                    <li>Templates de email personalizáveis</li>
                    <li>Dashboard analítico com gráficos e métricas</li>
                    <li>Exportação de relatórios (PDF/Excel)</li>
                    <li>Integração com LinkedIn Recruiter</li>
                    <li>IA para matching candidato-vaga</li>
                    <li>App mobile (iOS/Android)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">7.2 Manutenção e Suporte</h3>
                  <p className="text-gray-700 mb-2">
                    O sistema requer manutenção periódica incluindo:
                  </p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 space-y-1">
                    <li>Backup diário automático do banco de dados</li>
                    <li>Monitoramento de logs de erro</li>
                    <li>Atualização de dependências (trimestral)</li>
                    <li>Testes de segurança (semestral)</li>
                    <li>Revisão de performance (mensal)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">7.3 Treinamento de Usuários</h3>
                  <p className="text-gray-700">
                    Recomenda-se sessão de treinamento de 2 horas para novos usuários, cobrindo:
                  </p>
                  <ul className="list-disc list-inside text-gray-700 ml-4 space-y-1 mt-2">
                    <li>Navegação básica no sistema</li>
                    <li>Criação e gestão de vagas</li>
                    <li>Adição e movimentação de candidatos</li>
                    <li>Uso da busca inteligente</li>
                    <li>Boas práticas de documentação</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Rodapé */}
            <div className="text-center text-sm text-gray-500 mt-12 pt-8 border-t-2 border-gray-300">
              <p><strong>Qaracter Talent Flow</strong> - Sistema ATS v1.0.0</p>
              <p>Documento gerado em: Fevereiro 2026</p>
              <p className="mt-2">© 2026 Qaracter do Brasil - Todos os direitos reservados</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
