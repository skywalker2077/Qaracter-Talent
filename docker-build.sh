#!/bin/bash

# ============================================
# SCRIPT DE BUILD - Qaracter Talent Flow
# ============================================

echo "🐳 =========================================="
echo "🐳 QARACTER TALENT FLOW - DOCKER BUILD"
echo "🐳 =========================================="
echo ""

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker não encontrado! Instale o Docker primeiro.${NC}"
    echo "   https://docs.docker.com/get-docker/"
    exit 1
fi

# Verificar se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}⚠️  docker-compose não encontrado! Tentando usar 'docker compose'...${NC}"
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

echo -e "${GREEN}✅ Docker encontrado!${NC}"
echo ""

# Verificar se arquivo .env existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  Arquivo .env não encontrado!${NC}"
    echo "   Copiando .env.example para .env..."
    cp .env.example .env
    echo ""
    echo -e "${RED}🚨 IMPORTANTE: Configure suas credenciais Supabase no arquivo .env${NC}"
    echo "   Edite o arquivo .env e adicione suas credenciais antes de continuar."
    echo ""
    read -p "Pressione ENTER após configurar o .env, ou CTRL+C para cancelar..."
fi

echo "🏗️  Iniciando build dos containers..."
echo ""

# Build com docker-compose
echo "📦 Building Frontend + Backend..."
$DOCKER_COMPOSE build

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ =========================================="
    echo -e "✅ BUILD CONCLUÍDO COM SUCESSO!"
    echo -e "✅ ==========================================${NC}"
    echo ""
    echo "📋 Próximos passos:"
    echo "   1. Configure o arquivo .env com suas credenciais"
    echo "   2. Execute: ./docker-run.sh"
    echo "   3. Acesse: http://localhost:3000"
    echo ""
else
    echo ""
    echo -e "${RED}❌ =========================================="
    echo -e "❌ ERRO NO BUILD!"
    echo -e "❌ ==========================================${NC}"
    exit 1
fi
