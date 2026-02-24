#!/bin/bash

# ============================================
# CRIAR PACOTE DE DISTRIBUIÇÃO
# Qaracter Talent Flow - Docker Edition
# ============================================

echo "📦 =========================================="
echo "📦 CRIANDO PACOTE DE DISTRIBUIÇÃO"
echo "📦 Qaracter Talent Flow v1.0.0"
echo "📦 =========================================="
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Nome do pacote
PACKAGE_NAME="qaracter-talent-flow-docker-v1.0.0"
TEMP_DIR="/tmp/${PACKAGE_NAME}"
OUTPUT_FILE="${PACKAGE_NAME}.zip"

# Criar diretório temporário
echo -e "${BLUE}📁 Criando estrutura de diretórios...${NC}"
mkdir -p "${TEMP_DIR}"
mkdir -p "${TEMP_DIR}/supabase/functions/server"
mkdir -p "${TEMP_DIR}/src"
mkdir -p "${TEMP_DIR}/utils"
mkdir -p "${TEMP_DIR}/public"

# Copiar arquivos Docker
echo -e "${BLUE}🐳 Copiando arquivos Docker...${NC}"
cp Dockerfile "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  Dockerfile não encontrado"
cp docker-compose.yml "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  docker-compose.yml não encontrado"
cp nginx.conf "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  nginx.conf não encontrado"
cp .dockerignore "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  .dockerignore não encontrado"
cp .gitignore "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  .gitignore não encontrado"
cp .env.example "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  .env.example não encontrado"

# Copiar Dockerfile do backend
cp supabase/functions/server/Dockerfile "${TEMP_DIR}/supabase/functions/server/" 2>/dev/null || echo "  ⚠️  Backend Dockerfile não encontrado"

# Copiar scripts
echo -e "${BLUE}🚀 Copiando scripts de automação...${NC}"
cp docker-build.sh "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  docker-build.sh não encontrado"
cp docker-run.sh "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  docker-run.sh não encontrado"
cp docker-stop.sh "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  docker-stop.sh não encontrado"
cp docker-manage.sh "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  docker-manage.sh não encontrado"

# Copiar documentação
echo -e "${BLUE}📚 Copiando documentação...${NC}"
cp README.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  README.md não encontrado"
cp README-DOCKER.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  README-DOCKER.md não encontrado"
cp INSTALL.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  INSTALL.md não encontrado"
cp DOWNLOAD.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  DOWNLOAD.md não encontrado"
cp RELEASE-NOTES.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  RELEASE-NOTES.md não encontrado"
cp DEPLOYMENT-SUMMARY.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  DEPLOYMENT-SUMMARY.md não encontrado"
cp DOWNLOAD-PACKAGE.md "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  DOWNLOAD-PACKAGE.md não encontrado"

# Copiar código fonte (essencial)
echo -e "${BLUE}💻 Copiando código fonte...${NC}"
cp -r src "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  src/ não encontrado"
cp -r public "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  public/ não encontrado"
cp -r utils "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  utils/ não encontrado"
cp -r supabase/functions/server/*.tsx "${TEMP_DIR}/supabase/functions/server/" 2>/dev/null || echo "  ⚠️  Backend code não encontrado"

# Copiar configs
echo -e "${BLUE}⚙️  Copiando arquivos de configuração...${NC}"
cp package.json "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  package.json não encontrado"
cp vite.config.ts "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  vite.config.ts não encontrado"
cp postcss.config.mjs "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  postcss.config.mjs não encontrado"
cp tsconfig.json "${TEMP_DIR}/" 2>/dev/null || echo "  ⚠️  tsconfig.json não encontrado"

# Listar arquivos copiados
echo ""
echo -e "${BLUE}📋 Arquivos no pacote:${NC}"
find "${TEMP_DIR}" -type f | wc -l
echo ""

# Criar arquivo ZIP
echo -e "${BLUE}🗜️  Compactando pacote...${NC}"
cd /tmp
zip -r "${OUTPUT_FILE}" "${PACKAGE_NAME}" -q

# Verificar se ZIP foi criado
if [ -f "/tmp/${OUTPUT_FILE}" ]; then
    echo ""
    echo -e "${GREEN}✅ =========================================="
    echo -e "✅ PACOTE CRIADO COM SUCESSO!"
    echo -e "✅ ==========================================${NC}"
    echo ""
    echo -e "${GREEN}📦 Arquivo:${NC} /tmp/${OUTPUT_FILE}"
    echo -e "${GREEN}📊 Tamanho:${NC} $(du -h /tmp/${OUTPUT_FILE} | cut -f1)"
    echo ""
    echo -e "${YELLOW}📥 Como baixar:${NC}"
    echo "   1. Copie o arquivo: /tmp/${OUTPUT_FILE}"
    echo "   2. Extraia: unzip ${OUTPUT_FILE}"
    echo "   3. Leia: INSTALL.md"
    echo ""
    echo -e "${YELLOW}📋 Conteúdo:${NC}"
    echo "   • Dockerfiles (Frontend + Backend)"
    echo "   • docker-compose.yml"
    echo "   • Scripts de automação (4 arquivos)"
    echo "   • Documentação completa (7 arquivos)"
    echo "   • Código fonte completo"
    echo "   • Arquivos de configuração"
    echo ""
else
    echo ""
    echo -e "${RED}❌ =========================================="
    echo -e "❌ ERRO AO CRIAR PACOTE!"
    echo -e "❌ ==========================================${NC}"
    exit 1
fi

# Limpar diretório temporário
rm -rf "${TEMP_DIR}"

echo -e "${GREEN}🎉 Pacote pronto para distribuição!${NC}"
echo ""
