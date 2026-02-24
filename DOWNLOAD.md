# 📥 Como Baixar o Qaracter Talent Flow

## 🎯 **3 Formas de Obter a Aplicação**

---

## 🔥 **OPÇÃO 1: Git Clone (Recomendado para Desenvolvedores)**

```bash
# Clone o repositório
git clone https://github.com/qaracter/talent-flow.git

# Entre no diretório
cd talent-flow

# Pronto! Agora siga: INSTALL.md
```

✅ **Vantagens:**
- Atualizações fáceis com `git pull`
- Histórico completo de versões
- Ideal para customização

---

## 📦 **OPÇÃO 2: Download ZIP (Recomendado para Usuários)**

### **Passo a Passo:**

1. **Baixe o arquivo ZIP:**
   - Acesse: [Releases](https://github.com/qaracter/talent-flow/releases)
   - Baixe: `qaracter-talent-flow-v1.0.0.zip`

2. **Extraia o arquivo:**
   ```bash
   # Linux/Mac
   unzip qaracter-talent-flow-v1.0.0.zip
   cd qaracter-talent-flow
   
   # Windows
   # Clique direito → "Extrair Tudo"
   ```

3. **Configure e execute:**
   ```bash
   # Copie o template de configuração
   cp .env.example .env
   
   # Edite .env com suas credenciais Supabase
   nano .env  # ou use seu editor favorito
   
   # Build e execute
   chmod +x *.sh
   ./docker-build.sh
   ./docker-run.sh
   ```

✅ **Vantagens:**
- Não precisa de Git instalado
- Simples e direto
- Ideal para instalação única

---

## 🐳 **OPÇÃO 3: Docker Hub (Pull de Imagens Prontas)**

### **Se as imagens estiverem publicadas no Docker Hub:**

```bash
# 1. Baixe o docker-compose.yml
curl -O https://raw.githubusercontent.com/qaracter/talent-flow/main/docker-compose.yml

# 2. Baixe o .env.example
curl -O https://raw.githubusercontent.com/qaracter/talent-flow/main/.env.example

# 3. Configure
cp .env.example .env
nano .env

# 4. Execute
docker-compose pull  # Baixa as imagens
docker-compose up -d  # Executa
```

✅ **Vantagens:**
- Imagens pré-buildadas (mais rápido)
- Sem necessidade de build local
- Ideal para produção

---

## 📋 **Checklist Antes de Baixar**

- [ ] Tenho Docker instalado? (`docker --version`)
- [ ] Tenho Docker Compose instalado? (`docker-compose --version`)
- [ ] Tenho conta no Supabase? ([criar grátis](https://supabase.com))
- [ ] Tenho ~2GB de espaço em disco?
- [ ] Portas 3000 e 8000 estão livres?

---

## 🚀 **Quick Start (Resumo)**

```bash
# 1. BAIXAR (escolha um método acima)
git clone https://github.com/qaracter/talent-flow.git
cd talent-flow

# 2. CONFIGURAR
cp .env.example .env
# Edite .env com credenciais do Supabase

# 3. EXECUTAR
chmod +x *.sh
./docker-build.sh
./docker-run.sh

# 4. ACESSAR
# http://localhost:3000
```

⏱️ **Tempo total:** ~10 minutos

---

## 📦 **Tamanho do Download**

| Método | Tamanho | Tempo (100Mbps) |
|--------|---------|-----------------|
| Git Clone | ~50MB | ~5 segundos |
| ZIP | ~45MB | ~4 segundos |
| Docker Pull | ~150MB | ~12 segundos |

---

## 🔐 **Obter Credenciais Supabase**

### **1. Criar projeto Supabase (GRÁTIS):**

1. Acesse: https://supabase.com
2. Clique em "Start your project"
3. Login com GitHub (ou email)
4. Clique em "New Project"
5. Preencha:
   - **Name:** qaracter-talent-flow
   - **Database Password:** [crie uma senha forte]
   - **Region:** South America (São Paulo)
6. Clique em "Create new project"
7. Aguarde ~2 minutos (provisioning)

### **2. Copiar credenciais:**

1. Vá em **Settings** (ícone ⚙️) → **API**
2. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY`
   - **service_role** (clique "Reveal") → `SUPABASE_SERVICE_ROLE_KEY`
3. Vá em **Settings** → **Database**
4. Role até "Connection string"
5. Copie URI → `SUPABASE_DB_URL`

### **3. Cole no arquivo .env:**

```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
SUPABASE_DB_URL=postgresql://postgres:senha@db.xxx.supabase.co:5432/postgres
```

---

## 🆘 **Precisa de Ajuda?**

### **Erros comuns:**

**"Docker não encontrado"**
```bash
# Instale Docker:
# Windows/Mac: https://docker.com/get-started
# Linux: https://docs.docker.com/engine/install/
```

**"Porta 3000 já está em uso"**
```bash
# Opção 1: Pare o serviço usando a porta
lsof -i :3000  # Ver o que está usando
kill -9 [PID]  # Matar processo

# Opção 2: Altere a porta no docker-compose.yml
# "3000:80" → "8080:80"
```

**"Permission denied"**
```bash
# Linux/Mac: Dê permissão aos scripts
chmod +x docker-build.sh docker-run.sh docker-stop.sh
```

---

## 📖 **Próximos Passos Após Download**

1. ✅ Leia: `INSTALL.md` (instalação rápida)
2. ✅ Configure: `.env` (credenciais)
3. ✅ Execute: `./docker-build.sh`
4. ✅ Acesse: http://localhost:3000
5. ✅ Explore: `README-DOCKER.md` (guia completo)

---

## 📊 **Estrutura de Arquivos (o que você vai baixar)**

```
qaracter-talent-flow/
├── 📄 INSTALL.md              ← Comece aqui!
├── 📄 README-DOCKER.md        ← Documentação completa
├── 📄 RELEASE-NOTES.md        ← Novidades da versão
├── 📄 DOWNLOAD.md             ← Você está aqui
├── 🐳 docker-compose.yml      ← Orquestração
├── 🐳 Dockerfile              ← Frontend
├── ⚙️  .env.example            ← Template de config
├── 🚀 docker-build.sh         ← Script de build
├── 🚀 docker-run.sh           ← Script de execução
├── 🛑 docker-stop.sh          ← Script de parada
├── 📁 src/                    ← Código frontend
├── 📁 supabase/
│   └── functions/
│       └── server/
│           ├── 🐳 Dockerfile  ← Backend
│           └── 📄 index.tsx   ← API
└── ...
```

---

## 🎉 **Tudo Pronto!**

Escolha um método de download acima e comece a usar o **Qaracter Talent Flow** em minutos!

**Precisa de suporte?**
- 📧 suporte@qaracter.com.br
- 📖 docs.qaracter.com.br
- 🐛 GitHub Issues

---

🚀 **Boa instalação!**
