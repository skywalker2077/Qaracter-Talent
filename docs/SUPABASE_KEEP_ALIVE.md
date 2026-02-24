# 🔄 Como Manter o Supabase Ativo (Plano Gratuito)

## Problema
O Supabase pausa projetos gratuitos após 7 dias de inatividade.

## Solução 1: Upgrade para Pro ($25/mês)
- Acesse: https://supabase.com/dashboard/project/[PROJECT_ID]/settings/billing
- Clique em "Upgrade to Pro"
- ✅ Sem pausas automáticas

## Solução 2: Health Check Automático (Gratuito)

### A. Usando Cron-Job.org (Gratuito)

1. **Acesse:** https://cron-job.org/en/
2. **Crie uma conta gratuita**
3. **Crie um novo Cron Job:**
   - **URL:** `https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health`
   - **Frequência:** A cada 6 dias (ou 5 dias para segurança)
   - **Método:** GET
   - **Nome:** Supabase Keep Alive

4. **Salve e ative**

### B. Usando UptimeRobot (Gratuito - Recomendado)

1. **Acesse:** https://uptimerobot.com/
2. **Crie uma conta gratuita**
3. **Adicione novo monitor:**
   - **Monitor Type:** HTTP(s)
   - **Friendly Name:** Qaracter Talent Flow
   - **URL:** `https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health`
   - **Monitoring Interval:** 5 minutos (mínimo no plano gratuito)
   - **Alert Contacts:** Seu email (para ser notificado se cair)

4. **Crie o monitor**

✅ **Benefício extra:** Você recebe alertas por email se o sistema cair!

### C. Usando GitHub Actions (Gratuito)

Se seu projeto está no GitHub, adicione este workflow:

```yaml
# .github/workflows/keep-supabase-alive.yml
name: Keep Supabase Alive

on:
  schedule:
    # Roda a cada 5 dias às 9h (UTC)
    - cron: '0 9 */5 * *'
  workflow_dispatch: # Permite execução manual

jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: Ping Supabase
        run: |
          curl -X GET https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health
          echo "Supabase pinged successfully"
```

### D. Usando Render Cron Jobs (Gratuito)

1. **Acesse:** https://render.com/
2. **Crie uma conta gratuita**
3. **Crie um Cron Job:**
   - **Command:** `curl https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health`
   - **Schedule:** `0 9 */5 * *` (a cada 5 dias às 9h)

---

## Solução 3: Reativar Projeto Pausado

Se o projeto já foi pausado:

1. **Acesse:** https://supabase.com/dashboard/project/[PROJECT_ID]
2. **Clique no botão:** "Restore Project" ou "Unpause"
3. **Aguarde 2-5 minutos** para reativação
4. ✅ Projeto ativo novamente

---

## Solução 4: Script Local (Para Desenvolvedores)

Rode este script localmente a cada semana:

```bash
#!/bin/bash
# keep-alive.sh

PROJECT_ID="seu-project-id"
curl -X GET https://$PROJECT_ID.supabase.co/functions/v1/make-server-30115ddd/health
echo "✅ Supabase mantido ativo"
```

**No Windows (PowerShell):**
```powershell
# keep-alive.ps1
$PROJECT_ID = "seu-project-id"
Invoke-WebRequest -Uri "https://$PROJECT_ID.supabase.co/functions/v1/make-server-30115ddd/health"
Write-Host "✅ Supabase mantido ativo"
```

**Agendar no cron (Linux/Mac):**
```bash
crontab -e
# Adicionar linha:
0 9 */5 * * /caminho/para/keep-alive.sh
```

**Agendar no Windows Task Scheduler:**
1. Abra "Agendador de Tarefas"
2. Criar Tarefa Básica
3. Disparador: A cada 5 dias
4. Ação: Executar `keep-alive.ps1`

---

## ⚠️ Importante

### Limitações do Plano Gratuito:
- ❌ Pausa após 7 dias de inatividade
- ❌ 500MB de database
- ❌ 1GB de bandwidth/mês
- ❌ Sem backups automáticos
- ❌ Projeto pode ser deletado após 30 dias pausado

### Quando fazer Upgrade:
- ✅ Aplicação em produção
- ✅ Mais de 1 usuário ativo
- ✅ Precisa de 100% de uptime
- ✅ Precisa de backups automáticos
- ✅ Precisa de mais recursos

---

## 🎯 Recomendação

**Para MVP/Desenvolvimento:** UptimeRobot (gratuito, simples, com alertas)

**Para Produção:** Upgrade para Pro ($25/mês)

---

## 📞 Suporte

Se tiver problemas:
1. Dashboard: https://supabase.com/dashboard
2. Docs: https://supabase.com/docs
3. Discord: https://discord.supabase.com
4. Email: support@supabase.io
