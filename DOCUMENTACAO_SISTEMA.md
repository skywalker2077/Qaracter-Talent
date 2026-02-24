# 📋 DOCUMENTAÇÃO DO SISTEMA - QARACTER TALENT FLOW

## 🎯 VISÃO GERAL

O **Qaracter Talent Flow** é um sistema ATS (Applicant Tracking System) personalizado desenvolvido para a Qaracter do Brasil. O sistema substitui o processo de recrutamento tradicional feito via email e Microsoft Teams por uma plataforma estruturada e centralizada.

### Objetivo Principal
Gerenciar todo o ciclo de vida de vagas e candidatos, desde a criação da vaga até a aprovação final do candidato, com rastreamento completo de todas as etapas do processo seletivo.

---

## 🏗️ ARQUITETURA DO SISTEMA

### Stack Tecnológica
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase Edge Functions (Hono)
- **Database**: PostgreSQL (Supabase)
- **Storage**: Supabase Storage (arquivos e imagens)
- **Auth**: Supabase Authentication

### Arquitetura
```
Frontend (React) → Server (Hono) → Database (PostgreSQL)
```

---

## 👥 NÍVEIS DE PERMISSÃO

O sistema suporta três níveis de acesso:

1. **👑 Admin**
   - Acesso completo ao sistema
   - Criar, editar e excluir vagas
   - Gerenciar candidatos
   - Acesso ao painel Nuclear Delete (emergência)

2. **🔧 Recrutador**
   - Criar e gerenciar vagas
   - Adicionar e movimentar candidatos
   - Aprovar/reprovar candidatos

3. **👁️ Visualizador**
   - Visualizar vagas e candidatos
   - Acesso somente leitura

---

## 📱 TELAS DO SISTEMA

### 1. 🔐 TELA DE LOGIN

**Funcionalidades:**
- Login com email e senha
- Autenticação via Supabase Auth
- Validação de sessão
- Mensagens de erro contextualizadas
- Design com identidade visual Qaracter (laranja #FF6B35)

**Campos:**
- Email
- Senha

**Fluxo:**
1. Usuário insere credenciais
2. Sistema valida com Supabase
3. Redireciona para Dashboard principal

---

### 2. 🏠 DASHBOARD PRINCIPAL / GESTÃO DE VAGAS

**Localização:** Tela inicial após login

#### 2.1 **ABAS DE NAVEGAÇÃO**

##### 📊 Aba 1: VAGAS ABERTAS

**Funcionalidades:**
- Lista todas as vagas com status "active"
- Card visual para cada vaga
- Informações rápidas:
  - Título da vaga
  - Cliente
  - Senioridade (Junior/Pleno/Senior)
  - Modelo de trabalho (Remoto/Híbrido/Presencial)
  - Faixa salarial (min-max)
  - Número de candidatos
  - Data de criação

**Ações disponíveis:**
- ✏️ **Editar Vaga** - Abre modal de edição
- 👁️ **Ver Detalhes** - Abre o Kanban da vaga
- ➕ **Nova Vaga** - Botão principal no topo

**Visual:**
- Cards em grid responsivo
- Badge de status (ativo/inativo)
- Cores da Qaracter
- Ícones intuitivos (Briefcase, MapPin, DollarSign, Users)

---

##### 🏢 Aba 2: VAGAS POR CLIENTE

**Funcionalidades:**
- Agrupa vagas pelo campo "cliente"
- Expande/colapsa por cliente
- Visualização hierárquica

**Informações exibidas:**
- Nome do cliente
- Número de vagas abertas
- Lista de vagas do cliente
- Detalhes de cada vaga

**Ações:**
- Expandir/recolher grupo de cliente
- Clicar em vaga específica
- Editar vagas

---

##### 👥 Aba 3: TODOS OS CANDIDATOS

**Funcionalidades:**
- Lista TODOS os candidatos de TODAS as vagas
- Busca e filtros avançados
- Visão consolidada

**🔍 Barra de Busca:**
- Campo de texto grande e destacado
- Busca em tempo real
- Placeholder: "Descubra o que você procura..."
- Ícone de lupa

**Busca por:**
- Nome do candidato
- Email
- Telefone
- Tags/Skills

**✨ BUSCA INTELIGENTE:**

Botão laranja que abre modal com filtros avançados:

**Filtros disponíveis:**

1. **📋 Informações Básicas:**
   - Nome
   - Email
   - Telefone

2. **💻 Skills & Tecnologias:**
   - React
   - Node.js
   - TypeScript
   - Python
   - Flutter
   - Dart
   - PostgreSQL
   - Firebase
   - AWS
   - Docker
   - Kubernetes
   - GraphQL
   - MongoDB
   - Redis
   - *Seleção múltipla por botões clicáveis*

3. **📊 Score & Pretensão Salarial:**
   - Score mínimo (1 a 5)
   - Salário mínimo (R$)
   - Salário máximo (R$)

4. **🎯 Origem & Período:**
   - Fonte do candidato:
     - Hunting
     - LinkedIn
     - Indicação
   - Período de cadastro:
     - Últimos 7 dias
     - Últimos 30 dias
     - Todos os períodos

**Recursos do Modal:**
- Contador de filtros ativos
- Total de candidatos no sistema
- Botão "Limpar Filtros"
- Botão "Buscar Candidatos" (laranja Qaracter)
- Design responsivo
- Scroll suave

**Lista de Candidatos:**
- Card para cada candidato
- Foto do candidato (avatar)
- Nome completo
- Email
- Telefone
- Vaga atual
- Etapa do processo
- Score (se disponível)
- Pretensão salarial

**Ações:**
- ✏️ Editar candidato
- 👁️ Ver detalhes completos

---

### 3. 📋 KANBAN BOARD - PIPELINE DE CANDIDATOS

**Localização:** Ao clicar em uma vaga específica

#### 3.1 **HEADER DO KANBAN**

**Informações exibidas:**
- Título: "Pipeline de Candidatos"
- Dropdown de seleção de vaga
- Detalhes da vaga atual:
  - Badge de status (ativo/inativo)
  - Senioridade
  - Cliente
  - Modelo de trabalho

**Botões de ação:**
- ➕ **Nova Vaga**
- ➕ **Novo Candidato** (só ativo se vaga selecionada)
- ⬅️ **Voltar** (para Gestão de Vagas)

---

#### 3.2 **COLUNAS DO KANBAN**

O sistema possui **etapas customizáveis por vaga**, com 4 etapas obrigatórias e 4 customizáveis:

##### **ETAPAS OBRIGATÓRIAS (fixas):**

1. **📥 Talentos Inscritos**
   - Candidatos recém-adicionados
   - Etapa inicial padrão

2. **📞 Abordados**
   - Candidatos que foram contatados
   - Primeiro contato realizado

3. **💼 Oferta**
   - Candidatos com proposta feita
   - Negociação em andamento

4. **✅ Aprovado**
   - Candidatos aprovados no processo
   - Etapa final de sucesso

5. **❌ Reprovados**
   - Candidatos reprovados em qualquer etapa
   - Coluna especial (vermelho)
   - Aparece automaticamente

##### **ETAPAS CUSTOMIZÁVEIS:**

**Opções disponíveis (pode ativar/desativar por vaga):**

1. **🎯 Fit Cultural**
   - Avaliação de alinhamento cultural
   - Posicionada ANTES do Fit Técnico

2. **💻 Fit Técnico**
   - Avaliação técnica
   - Testes e entrevistas técnicas

3. **👔 Gestor Cliente**
   - Entrevista com gestor do cliente
   - Aprovação final do cliente

4. **🔍 Background Check**
   - Verificação de referências
   - Checagem de background

**Ordenação das etapas:**
```
Talentos Inscritos → Abordados → Fit Cultural → Fit Técnico → 
Gestor Cliente → Background Check → Oferta → Aprovado
```

*Coluna "Reprovados" sempre ao final*

---

#### 3.3 **CARDS DOS CANDIDATOS**

**Informações exibidas em cada card:**
- 📸 Foto do candidato (avatar circular)
- 👤 Nome completo
- 📧 Email
- 📱 Telefone
- 💰 Pretensão salarial
- ⭐ Score (se disponível)
- 🏷️ Tags/Skills
- 📎 Ícone de currículo (se anexado)

**Ações disponíveis:**
- ✏️ **Editar** - Abre modal de edição
- ✅ **Aprovar** - Move para próxima etapa
- ❌ **Reprovar** - Move para coluna "Reprovados"
- 🔄 **Arrastar e soltar** - Mover entre colunas

---

#### 3.4 **MODAL DE APROVAÇÃO/REPROVAÇÃO**

**Ao clicar em Aprovar ou Reprovar:**

Modal com:
- Título da ação
- Nome do candidato
- Vaga atual
- Campo de observações (obrigatório)
- Botões:
  - Confirmar (verde para aprovar / vermelho para reprovar)
  - Cancelar

**Regras:**
- Observações são obrigatórias
- Ação registrada no histórico do candidato
- Toast de confirmação após ação

---

### 4. 📝 MODAL DE CADASTRO/EDIÇÃO DE VAGA

**Funcionalidades:**
- Criar nova vaga
- Editar vaga existente

#### **CAMPOS DO FORMULÁRIO:**

**📋 Informações Básicas:**
- **Título da Vaga*** (obrigatório)
- **Cliente*** (obrigatório)
- **Descrição**
- **Localização**

**💼 Detalhes da Vaga:**
- **Senioridade*** (obrigatório)
  - Junior
  - Pleno
  - Senior
  
- **Status*** (obrigatório)
  - Ativo (active)
  - Inativo (inactive)

- **Modelo de Trabalho*** (obrigatório)
  - Remoto
  - Híbrido
  - Presencial

**💰 Faixa Salarial:**
- **Salário Mínimo (R$)***
- **Salário Máximo (R$)***

**⚙️ Customização de Etapas:**

Toggle switches para ativar/desativar:
- ✅ Fit Cultural
- ✅ Fit Técnico
- ✅ Gestor Cliente
- ✅ Background Check

*Etapas obrigatórias não podem ser desativadas*

**Botões:**
- **Salvar** (laranja Qaracter)
- **Cancelar**

**Validações:**
- Campos obrigatórios não podem estar vazios
- Salário máximo deve ser maior que mínimo
- Toast de sucesso/erro

---

### 5. 👤 MODAL DE CADASTRO/EDIÇÃO DE CANDIDATO

**Funcionalidades:**
- Adicionar novo candidato
- Editar candidato existente
- Excluir candidato

#### **CAMPOS DO FORMULÁRIO:**

**📸 Foto do Candidato:**
- Upload de imagem
- Preview da foto
- Formato circular
- Opcional

**📋 Dados Pessoais:**
- **Nome Completo*** (obrigatório)
- **Email*** (obrigatório)
- **Telefone*** (obrigatório)
- **LinkedIn** (opcional)

**💼 Dados Profissionais:**
- **Cargo Atual** (opcional)
- **Empresa Atual** (opcional)
- **Vaga*** (dropdown, obrigatório)

**💰 Pretensão Salarial:**
- **Valor Esperado (R$)*** (obrigatório)

**📎 Currículo:**
- Upload de arquivo PDF/DOC
- Visualização do nome do arquivo
- Botão para remover

**🎯 Origem do Candidato:**
- Hunting
- LinkedIn
- Indicação

**📝 Observações:**
- Campo de texto livre
- Notas sobre o candidato

**Botões:**
- **Salvar** (verde)
- **Cancelar**
- **Excluir Candidato** (vermelho, só no modo edição)

**Validações:**
- Email único no sistema
- Validação de formato de email
- Telefone no formato brasileiro
- Confirmação antes de excluir
- Toast de duplicação se email já existe

---

### 6. ⚠️ NUCLEAR DELETE (Admin)

**Acesso:** Atalho secreto `Ctrl + Shift + N`

**Funcionalidades:**
- Limpar TODOS os dados do sistema
- Botão de emergência para testes/desenvolvimento
- Requer confirmação dupla

**⚠️ ATENÇÃO:**
- Ação irreversível
- Deleta todas as vagas
- Deleta todos os candidatos
- Deleta histórico completo
- Apenas para admins

---

## 🔄 FLUXOS DE TRABALHO

### Fluxo 1: CRIAR VAGA E ADICIONAR CANDIDATOS

```
1. Login no sistema
2. Clicar em "Nova Vaga"
3. Preencher formulário da vaga
4. Customizar etapas (opcional)
5. Salvar vaga
6. Clicar na vaga para abrir Kanban
7. Clicar em "Novo Candidato"
8. Preencher dados do candidato
9. Upload de foto e currículo
10. Salvar candidato
11. Candidato aparece na coluna "Talentos Inscritos"
```

---

### Fluxo 2: PROCESSAR CANDIDATO NO PIPELINE

```
1. Abrir Kanban da vaga
2. Localizar candidato na etapa atual
3. Clicar em "Aprovar" no card
4. Inserir observações
5. Confirmar ação
6. Candidato move para próxima etapa
7. Histórico é registrado
8. Repetir até etapa final
```

---

### Fluxo 3: REPROVAR CANDIDATO

```
1. Abrir Kanban da vaga
2. Localizar candidato em qualquer etapa
3. Clicar em "Reprovar" no card
4. Inserir motivo da reprovação
5. Confirmar ação
6. Candidato move para coluna "Reprovados"
7. Histórico registra reprovação
```

---

### Fluxo 4: BUSCAR CANDIDATOS COM FILTROS AVANÇADOS

```
1. Ir para "Gestão de Vagas"
2. Clicar na aba "Todos os Candidatos"
3. Clicar em "Busca Inteligente"
4. Selecionar filtros desejados:
   - Skills necessárias
   - Faixa salarial
   - Score mínimo
   - Período de cadastro
5. Clicar em "Buscar Candidatos"
6. Sistema filtra e exibe resultados
7. Clicar em candidato para ver detalhes
```

---

## 📊 HISTÓRICO E RASTREAMENTO

### Histórico de Movimentações

**Cada candidato possui histórico completo:**
- Data e hora de cada movimentação
- Etapa origem → Etapa destino
- Ação (aprovado/reprovado)
- Observações registradas
- Usuário que realizou a ação

**Formato de registro:**
```json
{
  "date": "2026-02-05T14:30:00Z",
  "from": "Fit Cultural",
  "to": "Fit Técnico",
  "action": "approved",
  "observations": "Candidato demonstrou excelente fit cultural",
  "userId": "user-123"
}
```

---

## 🔒 COMPLIANCE E LGPD

### Proteção de Dados

**Medidas implementadas:**
- ✅ Autenticação obrigatória
- ✅ Dados criptografados em trânsito (HTTPS)
- ✅ Armazenamento seguro (Supabase)
- ✅ Acesso controlado por níveis de permissão
- ✅ Logs de auditoria
- ✅ Exclusão de dados (direito ao esquecimento)

### Dados Sensíveis Protegidos

- CPF (se implementado)
- Dados pessoais
- Currículos
- Histórico de movimentações
- Observações sobre candidatos

---

## 🎨 IDENTIDADE VISUAL

### Cores Principais

- **Laranja Qaracter**: `#FF6B35` (botões principais)
- **Roxo**: `#8B5CF6` (destaque secundário)
- **Preto**: `#000000` (texto e elementos de UI)
- **Cinza**: `#F3F4F6` (backgrounds)
- **Verde**: `#10B981` (aprovação)
- **Vermelho**: `#EF4444` (reprovação)

### Tipografia

- Font: System fonts (Inter, SF Pro, Segoe UI)
- Tamanhos: 12px (small) | 14px (base) | 16px (médio) | 20px (títulos)

### Componentes UI

- **Cards**: Bordas arredondadas, sombra suave
- **Botões**: Arredondados, hover animado
- **Inputs**: Bordas, focus states
- **Badges**: Pills coloridos
- **Modals**: Overlay escuro, conteúdo centralizado

---

## 📈 MÉTRICAS E INDICADORES

### KPIs Disponíveis

1. **Por Vaga:**
   - Total de candidatos
   - Candidatos por etapa
   - Taxa de conversão entre etapas
   - Tempo médio no processo
   - Taxa de aprovação/reprovação

2. **Geral:**
   - Total de vagas ativas
   - Total de candidatos no sistema
   - Candidatos adicionados (últimos 7/30 dias)
   - Vagas por cliente

---

## 🔧 FUNCIONALIDADES TÉCNICAS

### Upload de Arquivos

**Currículos:**
- Formatos aceitos: PDF, DOC, DOCX
- Tamanho máximo: 10MB
- Armazenamento: Supabase Storage
- Preview do nome do arquivo

**Fotos:**
- Formatos aceitos: JPG, PNG
- Tamanho máximo: 5MB
- Preview em tempo real
- Crop automático para circular

---

### Validações

**Email:**
- Formato válido
- Único no sistema
- Verificação em tempo real

**Telefone:**
- Formato brasileiro
- Máscara automática

**Salário:**
- Apenas números
- Formatação automática (R$)
- Validação de faixa (min < max)

---

### Busca e Filtros

**Algoritmo de busca:**
- Case-insensitive
- Busca parcial (substring)
- Múltiplos campos simultaneamente
- Combinação de filtros (AND logic)

**Performance:**
- Busca em memória (rápida)
- Debounce em campos de texto
- Cache de resultados

---

## 🚀 RECURSOS FUTUROS (ROADMAP)

### Fase 2 - Melhorias

- [ ] Integração com agenda do gestor
- [ ] Feedbacks automatizados por email
- [ ] Templates de email personalizáveis
- [ ] Relatórios em PDF
- [ ] Dashboard analítico com gráficos
- [ ] Exportação de dados (Excel/CSV)

### Fase 3 - Integrações

- [ ] Integração com LinkedIn Recruiter
- [ ] API pública para integrações
- [ ] Webhooks para notificações
- [ ] Integração com ferramentas de RH

### Fase 4 - Avançado

- [ ] IA para matching candidato-vaga
- [ ] Análise preditiva de aprovação
- [ ] Chatbot para candidatos
- [ ] App mobile (iOS/Android)

---

## 📞 SUPORTE E CONTATO

### Equipe de Desenvolvimento

- **Sistema**: Qaracter Talent Flow
- **Versão**: 1.0.0
- **Cliente**: Qaracter do Brasil
- **Data**: Fevereiro 2026

### Documentação Técnica

- Backend: `/supabase/functions/server/`
- Frontend: `/src/app/`
- Componentes: `/src/app/components/`
- Tipos: `/src/app/types.ts`

---

## 📝 GLOSSÁRIO

- **ATS**: Applicant Tracking System (Sistema de Rastreamento de Candidatos)
- **Kanban**: Método visual de gestão de trabalho
- **Pipeline**: Fluxo de etapas do processo seletivo
- **Fit Cultural**: Avaliação de alinhamento com cultura da empresa
- **Fit Técnico**: Avaliação de habilidades técnicas
- **Score**: Pontuação do candidato (1 a 5)
- **Stage**: Etapa do processo seletivo
- **LGPD**: Lei Geral de Proteção de Dados

---

## ✅ CHECKLIST DE USO

### Para Recrutadores

- [ ] Fazer login no sistema
- [ ] Criar vaga com todas as informações
- [ ] Customizar etapas conforme necessidade
- [ ] Adicionar candidatos com dados completos
- [ ] Upload de currículos e fotos
- [ ] Processar candidatos no pipeline
- [ ] Registrar observações em cada movimentação
- [ ] Manter histórico atualizado

### Para Administradores

- [ ] Gerenciar usuários e permissões
- [ ] Monitorar vagas e candidatos
- [ ] Revisar conformidade LGPD
- [ ] Fazer backup regular dos dados
- [ ] Treinar novos usuários

---

**📄 Documento gerado em:** 05 de Fevereiro de 2026  
**✍️ Sistema:** Qaracter Talent Flow v1.0  
**🏢 Cliente:** Qaracter do Brasil

---

*Este documento pode ser atualizado conforme novas funcionalidades forem implementadas.*
