#!/bin/bash

# ============================================
# SCRIPT DE PARADA - Qaracter Talent Flow
# ============================================

echo "🛑 =========================================="
echo "🛑 QARACTER TALENT FLOW - DOCKER STOP"
echo "🛑 =========================================="
echo ""

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

echo "🛑 Parando containers..."
echo ""

# Parar containers
$DOCKER_COMPOSE down

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ =========================================="
    echo -e "✅ CONTAINERS PARADOS COM SUCESSO!"
    echo -e "✅ ==========================================${NC}"
    echo ""
else
    echo ""
    echo -e "${RED}❌ =========================================="
    echo -e "❌ ERRO AO PARAR CONTAINERS!"
    echo -e "❌ ==========================================${NC}"
    exit 1
fi
