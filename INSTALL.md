# 🚀 INSTALAÇÃO RÁPIDA - Qaracter Talent Flow

## ⚡ **Quick Start (3 comandos)**

```bash
# 1. Configurar credenciais
cp .env.example .env
# Edite .env com suas credenciais do Supabase

# 2. Build
chmod +x *.sh && ./docker-build.sh

# 3. Executar
./docker-run.sh
```

✅ **Pronto!** Acesse: http://localhost:3000

---

## 📋 **Checklist de Instalação**

- [ ] Docker instalado (`docker --version`)
- [ ] Docker Compose instalado (`docker-compose --version`)
- [ ] Conta Supabase criada ([supabase.com](https://supabase.com))
- [ ] Arquivo `.env` configurado com credenciais
- [ ] Portas 3000 e 8000 disponíveis
- [ ] Build executado com sucesso
- [ ] Containers rodando (`docker-compose ps`)

---

## 🆘 **Problemas?**

Veja o guia completo em: [README-DOCKER.md](./README-DOCKER.md)

Ou execute:

```bash
# Ver logs
docker-compose logs -f

# Reconstruir
docker-compose down && docker-compose build --no-cache && docker-compose up -d
```

---

## 📦 **Estrutura de Arquivos**

```
qaracter-talent-flow/
├── docker-compose.yml       # Orquestração dos containers
├── Dockerfile               # Build do frontend
├── .env.example             # Template de variáveis
├── .env                     # Suas credenciais (criar)
├── docker-build.sh          # Script de build
├── docker-run.sh            # Script de execução
├── docker-stop.sh           # Script para parar
├── README-DOCKER.md         # Documentação completa
└── supabase/
    └── functions/
        └── server/
            └── Dockerfile   # Build do backend
```

---

🎉 **Bem-vindo ao Qaracter Talent Flow!**
