#!/bin/bash

# ============================================
# SCRIPT DE GERENCIAMENTO - Qaracter Talent Flow
# Utilitário completo para Docker
# ============================================

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Banner
show_banner() {
    echo -e "${CYAN}"
    echo "╔════════════════════════════════════════════════╗"
    echo "║                                                ║"
    echo "║       QARACTER TALENT FLOW - Docker Manager   ║"
    echo "║       ATS System - Gerenciamento Completo     ║"
    echo "║                                                ║"
    echo "╚════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Menu
show_menu() {
    echo ""
    echo -e "${YELLOW}🐳 DOCKER MANAGEMENT MENU${NC}"
    echo ""
    echo "  1) 🚀 Build e Executar (completo)"
    echo "  2) 🏗️  Build apenas"
    echo "  3) ▶️  Executar (start)"
    echo "  4) ⏸️  Parar (stop)"
    echo "  5) 🔄 Restart"
    echo "  6) 📊 Status dos containers"
    echo "  7) 📜 Ver logs (tempo real)"
    echo "  8) 🧹 Limpar tudo (cuidado!)"
    echo "  9) 🔍 Diagnóstico completo"
    echo " 10) 💾 Exportar imagens"
    echo " 11) 📥 Importar imagens"
    echo " 12) ⚙️  Configurar .env"
    echo "  0) 🚪 Sair"
    echo ""
    echo -n "Escolha uma opção: "
}

# Verificar Docker
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker não encontrado!${NC}"
        echo "   Instale: https://docs.docker.com/get-docker/"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        if ! command -v docker compose &> /dev/null; then
            echo -e "${RED}❌ Docker Compose não encontrado!${NC}"
            exit 1
        fi
        DOCKER_COMPOSE="docker compose"
    else
        DOCKER_COMPOSE="docker-compose"
    fi
}

# 1. Build e Executar
build_and_run() {
    echo -e "${GREEN}🚀 Build e Execução Completa${NC}"
    ./docker-build.sh && ./docker-run.sh
}

# 2. Build apenas
build_only() {
    echo -e "${GREEN}🏗️  Building containers...${NC}"
    $DOCKER_COMPOSE build
}

# 3. Executar
start_containers() {
    echo -e "${GREEN}▶️  Starting containers...${NC}"
    $DOCKER_COMPOSE up -d
    echo ""
    $DOCKER_COMPOSE ps
}

# 4. Parar
stop_containers() {
    echo -e "${YELLOW}⏸️  Stopping containers...${NC}"
    $DOCKER_COMPOSE down
}

# 5. Restart
restart_containers() {
    echo -e "${YELLOW}🔄 Restarting containers...${NC}"
    $DOCKER_COMPOSE restart
    echo ""
    $DOCKER_COMPOSE ps
}

# 6. Status
show_status() {
    echo -e "${BLUE}📊 Status dos Containers:${NC}"
    echo ""
    $DOCKER_COMPOSE ps
    echo ""
    echo -e "${BLUE}🌐 URLs de Acesso:${NC}"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:8000"
    echo "   Health:   http://localhost:8000/make-server-30115ddd/health"
}

# 7. Logs
show_logs() {
    echo -e "${BLUE}📜 Logs em Tempo Real (Ctrl+C para sair)${NC}"
    echo ""
    echo "Escolha:"
    echo "  1) Todos os containers"
    echo "  2) Frontend apenas"
    echo "  3) Backend apenas"
    echo -n "Opção: "
    read log_option
    
    case $log_option in
        1) $DOCKER_COMPOSE logs -f ;;
        2) $DOCKER_COMPOSE logs -f frontend ;;
        3) $DOCKER_COMPOSE logs -f backend ;;
        *) echo "Opção inválida" ;;
    esac
}

# 8. Limpar tudo
clean_all() {
    echo -e "${RED}🧹 ATENÇÃO: Isso vai remover TUDO (containers, imagens, volumes)${NC}"
    echo -n "Tem certeza? (s/N): "
    read confirm
    
    if [ "$confirm" = "s" ] || [ "$confirm" = "S" ]; then
        echo "Removendo containers..."
        $DOCKER_COMPOSE down -v
        echo "Removendo imagens..."
        docker rmi qaracter-talent-flow-frontend qaracter-talent-flow-backend 2>/dev/null
        echo -e "${GREEN}✅ Limpeza concluída!${NC}"
    else
        echo "Cancelado."
    fi
}

# 9. Diagnóstico
diagnostic() {
    echo -e "${BLUE}🔍 DIAGNÓSTICO COMPLETO${NC}"
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "1️⃣  Versões Instaladas"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    docker --version
    $DOCKER_COMPOSE --version
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "2️⃣  Status dos Containers"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    $DOCKER_COMPOSE ps
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "3️⃣  Imagens Docker"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    docker images | grep qaracter
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "4️⃣  Redes Docker"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    docker network ls | grep qaracter
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "5️⃣  Portas em Uso"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Porta 3000:"
    lsof -i :3000 2>/dev/null || echo "  Livre"
    echo "Porta 8000:"
    lsof -i :8000 2>/dev/null || echo "  Livre"
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "6️⃣  Health Check"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Frontend (http://localhost:3000):"
    curl -s -o /dev/null -w "  Status: %{http_code}\n" http://localhost:3000 || echo "  Offline"
    echo "Backend (http://localhost:8000/make-server-30115ddd/health):"
    curl -s http://localhost:8000/make-server-30115ddd/health || echo "  Offline"
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "7️⃣  Arquivo .env"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    if [ -f .env ]; then
        echo -e "  ${GREEN}✅ Arquivo .env existe${NC}"
        echo "  Variáveis configuradas:"
        grep -v '^#' .env | grep -v '^$' | cut -d'=' -f1 | sed 's/^/    - /'
    else
        echo -e "  ${RED}❌ Arquivo .env não encontrado${NC}"
    fi
}

# 10. Exportar imagens
export_images() {
    echo -e "${BLUE}💾 Exportar Imagens Docker${NC}"
    echo ""
    echo "Exportando para arquivos .tar..."
    
    docker save qaracter-talent-flow-frontend -o qaracter-frontend.tar
    docker save qaracter-talent-flow-backend -o qaracter-backend.tar
    
    echo ""
    echo -e "${GREEN}✅ Imagens exportadas:${NC}"
    ls -lh qaracter-*.tar
    echo ""
    echo "Para importar em outra máquina:"
    echo "  docker load -i qaracter-frontend.tar"
    echo "  docker load -i qaracter-backend.tar"
}

# 11. Importar imagens
import_images() {
    echo -e "${BLUE}📥 Importar Imagens Docker${NC}"
    echo ""
    
    if [ -f qaracter-frontend.tar ]; then
        echo "Importando frontend..."
        docker load -i qaracter-frontend.tar
    else
        echo "❌ qaracter-frontend.tar não encontrado"
    fi
    
    if [ -f qaracter-backend.tar ]; then
        echo "Importando backend..."
        docker load -i qaracter-backend.tar
    else
        echo "❌ qaracter-backend.tar não encontrado"
    fi
    
    echo ""
    echo -e "${GREEN}✅ Importação concluída${NC}"
}

# 12. Configurar .env
configure_env() {
    echo -e "${BLUE}⚙️  Configurar Arquivo .env${NC}"
    echo ""
    
    if [ -f .env ]; then
        echo -e "${YELLOW}⚠️  Arquivo .env já existe!${NC}"
        echo -n "Deseja sobrescrever? (s/N): "
        read overwrite
        if [ "$overwrite" != "s" ] && [ "$overwrite" != "S" ]; then
            echo "Cancelado. Abrindo .env para edição..."
            ${EDITOR:-nano} .env
            return
        fi
    fi
    
    cp .env.example .env
    echo -e "${GREEN}✅ Arquivo .env criado!${NC}"
    echo ""
    echo "Configure suas credenciais do Supabase:"
    echo ""
    ${EDITOR:-nano} .env
}

# Main
main() {
    show_banner
    check_docker
    
    while true; do
        show_menu
        read option
        
        case $option in
            1) build_and_run ;;
            2) build_only ;;
            3) start_containers ;;
            4) stop_containers ;;
            5) restart_containers ;;
            6) show_status ;;
            7) show_logs ;;
            8) clean_all ;;
            9) diagnostic ;;
            10) export_images ;;
            11) import_images ;;
            12) configure_env ;;
            0) 
                echo -e "${GREEN}👋 Até logo!${NC}"
                exit 0
                ;;
            *) 
                echo -e "${RED}❌ Opção inválida!${NC}"
                ;;
        esac
        
        echo ""
        echo -n "Pressione ENTER para continuar..."
        read
    done
}

# Executar
main
