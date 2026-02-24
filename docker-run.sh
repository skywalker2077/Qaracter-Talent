#!/bin/bash

# ============================================
# SCRIPT DE EXECUÇÃO - Qaracter Talent Flow
# ============================================

echo "🚀 =========================================="
echo "🚀 QARACTER TALENT FLOW - DOCKER RUN"
echo "🚀 =========================================="
echo ""

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se arquivo .env existe
if [ ! -f .env ]; then
    echo -e "${RED}❌ Arquivo .env não encontrado!${NC}"
    echo "   Execute primeiro: ./docker-build.sh"
    exit 1
fi

# Verificar se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

echo "🐳 Iniciando containers..."
echo ""

# Executar docker-compose up
$DOCKER_COMPOSE up -d

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ =========================================="
    echo -e "✅ CONTAINERS INICIADOS COM SUCESSO!"
    echo -e "✅ ==========================================${NC}"
    echo ""
    echo -e "${BLUE}📊 STATUS DOS CONTAINERS:${NC}"
    $DOCKER_COMPOSE ps
    echo ""
    echo -e "${GREEN}🌐 ACESSOS:${NC}"
    echo "   📱 Frontend: http://localhost:3000"
    echo "   🔧 Backend API: http://localhost:8000"
    echo "   ❤️  Health Check: http://localhost:8000/make-server-30115ddd/health"
    echo ""
    echo -e "${YELLOW}📋 COMANDOS ÚTEIS:${NC}"
    echo "   • Ver logs: docker-compose logs -f"
    echo "   • Parar: docker-compose down"
    echo "   • Restart: docker-compose restart"
    echo ""
else
    echo ""
    echo -e "${RED}❌ =========================================="
    echo -e "❌ ERRO AO INICIAR CONTAINERS!"
    echo -e "❌ ==========================================${NC}"
    exit 1
fi
