# 🐳 Qaracter Talent Flow - Instalação Docker

## 📋 **Índice**
1. [Pré-requisitos](#pré-requisitos)
2. [Download da Aplicação](#download-da-aplicação)
3. [Configuração Inicial](#configuração-inicial)
4. [Build e Execução](#build-e-execução)
5. [Acessando a Aplicação](#acessando-a-aplicação)
6. [Comandos Úteis](#comandos-úteis)
7. [Troubleshooting](#troubleshooting)
8. [Arquitetura](#arquitetura)

---

## 🎯 **Pré-requisitos**

Antes de começar, certifique-se de ter instalado:

- ✅ **Docker** (versão 20.10+)
  - Windows/Mac: [Docker Desktop](https://www.docker.com/products/docker-desktop)
  - Linux: [Docker Engine](https://docs.docker.com/engine/install/)
- ✅ **Docker Compose** (geralmente já vem com Docker Desktop)
- ✅ **Git** (para clonar o repositório)
- ✅ **Conta no Supabase** (gratuita) - [criar conta](https://supabase.com)

### Verificar instalação:

```bash
docker --version
# Deve mostrar: Docker version 20.10.x ou superior

docker-compose --version
# Deve mostrar: Docker Compose version 2.x.x ou superior
```

---

## 📥 **Download da Aplicação**

### Opção 1: Clone do Repositório (Recomendado)

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/qaracter-talent-flow.git

# Entre no diretório
cd qaracter-talent-flow
```

### Opção 2: Download Direto (ZIP)

1. Baixe o arquivo ZIP do repositório
2. Extraia em uma pasta de sua preferência
3. Abra o terminal na pasta extraída

---

## ⚙️ **Configuração Inicial**

### 1. Criar arquivo de variáveis de ambiente

```bash
# Copiar o arquivo de exemplo
cp .env.example .env
```

### 2. Configurar credenciais do Supabase

Edite o arquivo `.env` e adicione suas credenciais:

```env
# ========================================
# SUPABASE CREDENTIALS
# ========================================

SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_URL=postgresql://postgres:sua-senha@db.seu-projeto.supabase.co:5432/postgres

# ========================================
# RESEND API (para emails)
# ========================================
RESEND_API_KEY=re_sua_api_key_aqui
```

### 3. Onde encontrar as credenciais do Supabase?

#### **SUPABASE_URL e SUPABASE_ANON_KEY:**
1. Acesse seu projeto no [Supabase Dashboard](https://app.supabase.com)
2. Vá em **Settings** → **API**
3. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon/public key** → `SUPABASE_ANON_KEY`

#### **SUPABASE_SERVICE_ROLE_KEY:**
1. Na mesma página (Settings → API)
2. Copie **service_role key** → `SUPABASE_SERVICE_ROLE_KEY`
3. ⚠️ **IMPORTANTE:** Esta chave é secreta, NUNCA a compartilhe!

#### **SUPABASE_DB_URL:**
1. Vá em **Settings** → **Database**
2. Role até **Connection String**
3. Selecione **URI** e copie
4. Substitua `[YOUR-PASSWORD]` pela sua senha do banco

#### **RESEND_API_KEY (opcional):**
1. Crie conta em [resend.com](https://resend.com)
2. Gere uma API Key
3. Se não for usar emails, deixe o valor padrão

---

## 🚀 **Build e Execução**

### Método 1: Scripts Automatizados (Recomendado)

#### No Linux/Mac:

```bash
# 1. Dar permissão de execução aos scripts
chmod +x docker-build.sh docker-run.sh docker-stop.sh

# 2. Build dos containers
./docker-build.sh

# 3. Executar aplicação
./docker-run.sh
```

#### No Windows (PowerShell):

```powershell
# 1. Build dos containers
.\docker-build.sh

# 2. Executar aplicação
.\docker-run.sh
```

### Método 2: Comandos Docker Diretos

```bash
# 1. Build dos containers
docker-compose build

# 2. Executar em background
docker-compose up -d

# 3. Ver logs em tempo real
docker-compose logs -f
```

---

## 🌐 **Acessando a Aplicação**

Após executar, os serviços estarão disponíveis em:

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **Frontend** | http://localhost:3000 | Interface do usuário (React + Vite) |
| **Backend API** | http://localhost:8000 | API REST (Deno + Supabase) |
| **Health Check** | http://localhost:8000/make-server-30115ddd/health | Status da API |

### Teste rápido:

```bash
# Testar frontend
curl http://localhost:3000

# Testar backend
curl http://localhost:8000/make-server-30115ddd/health
```

---

## 🛠️ **Comandos Úteis**

### Ver status dos containers

```bash
docker-compose ps
```

### Ver logs em tempo real

```bash
# Todos os containers
docker-compose logs -f

# Apenas frontend
docker-compose logs -f frontend

# Apenas backend
docker-compose logs -f backend
```

### Parar a aplicação

```bash
# Método 1: Script
./docker-stop.sh

# Método 2: Docker Compose
docker-compose down
```

### Reiniciar containers

```bash
# Reiniciar todos
docker-compose restart

# Reiniciar apenas frontend
docker-compose restart frontend

# Reiniciar apenas backend
docker-compose restart backend
```

### Rebuild completo (após mudanças no código)

```bash
# Parar containers
docker-compose down

# Rebuild sem cache
docker-compose build --no-cache

# Iniciar novamente
docker-compose up -d
```

### Remover tudo (containers + imagens + volumes)

```bash
docker-compose down -v --rmi all
```

### Entrar dentro de um container (debug)

```bash
# Frontend
docker exec -it qaracter-frontend sh

# Backend
docker exec -it qaracter-backend sh
```

---

## 🐛 **Troubleshooting**

### Problema: "Port 3000 already in use"

**Solução:** Altere a porta no `docker-compose.yml`:

```yaml
services:
  frontend:
    ports:
      - "8080:80"  # Altere 3000 para 8080
```

### Problema: "Cannot connect to Docker daemon"

**Solução:**

```bash
# Linux
sudo systemctl start docker

# Windows/Mac
# Inicie o Docker Desktop
```

### Problema: Backend retorna erro 500

**Solução:** Verifique as credenciais no `.env`:

```bash
# Ver logs do backend
docker-compose logs backend

# Verificar variáveis de ambiente
docker exec qaracter-backend env | grep SUPABASE
```

### Problema: Frontend não carrega

**Solução:**

```bash
# 1. Verificar se o container está rodando
docker-compose ps

# 2. Ver logs
docker-compose logs frontend

# 3. Reconstruir frontend
docker-compose up -d --build frontend
```

### Problema: "ECONNREFUSED" ao acessar backend do frontend

**Solução:** Verifique se o backend está configurado corretamente:

1. Teste health check: `curl http://localhost:8000/make-server-30115ddd/health`
2. Verifique rede Docker: `docker network ls`
3. Verifique se ambos containers estão na mesma rede

---

## 🏗️ **Arquitetura**

### Estrutura dos Containers

```
┌─────────────────────────────────────────────┐
│           DOCKER COMPOSE STACK              │
├─────────────────────────────────────────────┤
│                                             │
│  ┌────────────────┐    ┌─────────────────┐ │
│  │   FRONTEND     │    │     BACKEND     │ │
│  │                │    │                 │ │
│  │  React + Vite  │◄───┤  Deno + Hono    │ │
│  │  Nginx         │    │  Supabase SDK   │ │
│  │                │    │                 │ │
│  │  Port: 3000    │    │  Port: 8000     │ │
│  └────────────────┘    └─────────────────┘ │
│         │                      │            │
│         └──────────┬───────────┘            │
│                    │                        │
│           qaracter-network                  │
│                    │                        │
└────────────────────┼────────────────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  SUPABASE CLOUD │
            │                 │
            │  • PostgreSQL   │
            │  • Auth         │
            │  • Storage      │
            │  • Functions    │
            └─────────────────┘
```

### Volumes e Persistência

- **Frontend:** Stateless (não precisa persistência)
- **Backend:** Stateless (dados no Supabase)
- **Cache:** Volumes opcionais para otimização

### Portas Expostas

| Container | Porta Interna | Porta Externa | Protocolo |
|-----------|---------------|---------------|-----------|
| Frontend  | 80            | 3000          | HTTP      |
| Backend   | 8000          | 8000          | HTTP      |

---

## 📦 **Exportar/Importar Imagens Docker**

### Exportar imagens para compartilhar (sem usar DockerHub)

```bash
# Salvar imagens em arquivo .tar
docker save qaracter-talent-flow-frontend -o qaracter-frontend.tar
docker save qaracter-talent-flow-backend -o qaracter-backend.tar

# Ou salvar ambas em um único arquivo
docker save qaracter-talent-flow-frontend qaracter-talent-flow-backend -o qaracter-app.tar
```

### Importar imagens em outra máquina

```bash
# Carregar imagens
docker load -i qaracter-frontend.tar
docker load -i qaracter-backend.tar

# Ou carregar do arquivo único
docker load -i qaracter-app.tar

# Executar
docker-compose up -d
```

---

## 🔒 **Segurança**

### Boas práticas:

1. ✅ **NUNCA** commite o arquivo `.env` no Git
2. ✅ Use `.env.example` como template
3. ✅ Proteja `SUPABASE_SERVICE_ROLE_KEY` (acesso total ao banco!)
4. ✅ Use HTTPS em produção
5. ✅ Configure firewall para limitar acesso às portas

### Arquivo `.gitignore` já configurado:

```gitignore
.env
.env.local
*.tar
```

---

## 🎓 **Próximos Passos**

1. ✅ Acesse http://localhost:3000
2. ✅ Faça login ou crie uma conta
3. ✅ Explore o sistema ATS
4. ✅ Configure suas vagas e candidatos
5. ✅ Personalize pipelines de recrutamento

---

## 📞 **Suporte**

Problemas ou dúvidas?

- 📧 Email: suporte@qaracter.com.br
- 📖 Documentação: [docs.qaracter.com.br](https://docs.qaracter.com.br)
- 🐛 Reportar bug: [GitHub Issues](https://github.com/seu-usuario/qaracter-talent-flow/issues)

---

## 📄 **Licença**

Copyright © 2026 Qaracter do Brasil. Todos os direitos reservados.

---

🎉 **Pronto! Agora você tem o Qaracter Talent Flow rodando em containers Docker!**
