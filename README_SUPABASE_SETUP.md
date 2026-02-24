# 🚀 Guia Completo: Como Evitar que o Supabase Pause

## 📌 Índice
1. [Por que meu Supabase está pausando?](#por-que)
2. [⚠️ ERRO 401: Solução](#erro-401)
3. [Solução Rápida (5 minutos)](#solucao-rapida)
4. [Soluções Detalhadas](#solucoes-detalhadas)
5. [Comparação de Soluções](#comparacao)
6. [FAQ](#faq)

---

## ⚠️ ERRO 401: Missing authorization header {#erro-401}

Se ao testar a URL você recebe:
```json
{"code":401,"message":"Missing authorization header"}
```

### ✅ **Solução Imediata:**

Use a URL com autenticação no UptimeRobot:

```
https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/health
```

**Configure no UptimeRobot com Header de Autenticação:**

1. **Acesse:** https://uptimerobot.com/
2. **Add New Monitor**
3. **Configurações:**
   - **Monitor Type:** HTTP(s)
   - **Friendly Name:** `Qaracter Talent Flow`
   - **URL:** `https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/health`
   - **Monitoring Interval:** 5 minutes

4. **⚠️ IMPORTANTE - Adicione Header de Autenticação:**
   - Clique em **"Advanced Settings"**
   - Em **"Custom HTTP Headers"**, adicione:
     ```
     Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVndmVhaXdydmJxc3l1cXlheXJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU3NDU5NDIsImV4cCI6MjA1MTMyMTk0Mn0.AoWfEEQiE6l-sLZdJpqaUJ_e-0Z1lMmYfFqmTrTTqJM
     ```

5. **Create Monitor**

✅ **Pronto!** O UptimeRobot agora vai fazer requisições autenticadas.

---

### 🔧 **Alternativa: Encontre sua ANON KEY**

Se o token acima não funcionar, pegue sua própria key:

1. **Acesse:** https://supabase.com/dashboard/project/egveaiwrvbqsyuqyayrz/settings/api
2. **Copie:** "anon" / "public" key
3. **Use no UptimeRobot:** `Authorization: Bearer SUA_ANON_KEY`

---

## 🤔 Por que meu Supabase está pausando? {#por-que}

### Plano Gratuito do Supabase:
- ⏰ **Pausa automática após 7 dias sem atividade**
- 🗑️ **Deletado após 30 dias pausado**
- 💾 Limite de 500MB de database
- 📊 Limite de 1GB de bandwidth/mês

### Como saber se está pausado?
1. Dashboard mostra mensagem "Project is paused"
2. Aplicação retorna erro de conexão
3. Banco de dados não responde

---

## ⚡ Solução Rápida (5 minutos) {#solucao-rapida}

### Método Recomendado: UptimeRobot (100% Gratuito + Monitoramento)

#### Passo a Passo:

**1️⃣ Pegue a URL do seu projeto:**
```
https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health
```

Exemplo:
```
https://abcdefghijk.supabase.co/functions/v1/make-server-30115ddd/health
```

**2️⃣ Acesse UptimeRobot:**
- Site: https://uptimerobot.com/
- Clique em **"Sign Up Free"**
- Confirme seu email

**3️⃣ Crie um Monitor:**
- Clique em **"+ Add New Monitor"**
- Preencha:
  - **Monitor Type:** HTTP(s)
  - **Friendly Name:** `Qaracter Talent Flow - Keep Alive`
  - **URL:** Cole a URL do passo 1
  - **Monitoring Interval:** 5 minutes
  - **Monitor Timeout:** 30 seconds
  - **Alert Contacts:** Seu email

**4️⃣ Salve e pronto!**
✅ Seu Supabase NUNCA mais será pausado  
✅ Você receberá alertas se o sistema cair  
✅ 100% gratuito  

---

## 🔧 Soluções Detalhadas {#solucoes-detalhadas}

### Opção 1: UptimeRobot (Recomendado - Grátis)

**Vantagens:**
- ✅ 100% gratuito
- ✅ Pinga a cada 5 minutos
- ✅ Alertas por email se cair
- ✅ Dashboard de status
- ✅ Sem configuração de código

**Como configurar:**
Ver [Solução Rápida](#solucao-rapida) acima

---

### Opção 2: Cron-Job.org (Grátis)

**Vantagens:**
- ✅ 100% gratuito
- ✅ Flexível (escolha intervalo)
- ✅ Simples de configurar

**Como configurar:**

1. **Acesse:** https://cron-job.org/en/
2. **Registre-se gratuitamente**
3. **Clique em "Create cronjob"**
4. **Configure:**
   - **Title:** `Keep Supabase Alive`
   - **Address (URL):** `https://[PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health`
   - **Schedule:**
     - Every: `5`
     - Unit: `days`
   - **Enabled:** ✅ Sim

5. **Salve**

---

### Opção 3: GitHub Actions (Grátis - Se usar GitHub)

**Vantagens:**
- ✅ 100% gratuito
- ✅ Roda no GitHub (sem servidor)
- ✅ Totalmente automatizado
- ✅ Logs visíveis

**Como configurar:**

1. **Crie o arquivo:** `.github/workflows/keep-alive.yml`

```yaml
name: Keep Supabase Alive

on:
  schedule:
    # Roda a cada 5 dias às 9h UTC
    - cron: '0 9 */5 * *'
  workflow_dispatch: # Permite rodar manualmente

jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: Ping Supabase Health Endpoint
        run: |
          response=$(curl -s -o /dev/null -w "%{http_code}" https://[PROJECT_ID].supabase.co/functions/v1/make-server-30115ddd/health)
          if [ $response -eq 200 ]; then
            echo "✅ Supabase is alive (HTTP $response)"
          else
            echo "❌ Supabase returned HTTP $response"
            exit 1
          fi
```

2. **Substitua `[PROJECT_ID]`** pelo seu ID real

3. **Commit e push** para GitHub

4. **Verifique em:** GitHub → Actions

---

### Opção 4: Upgrade para Plano Pro ($25/mês)

**Vantagens:**
- ✅ **SEM pausas automáticas**
- ✅ 8GB de database (vs 500MB)
- ✅ 50GB de bandwidth
- ✅ Backups automáticos diários
- ✅ Suporte prioritário
- ✅ SSL dedicado

**Como fazer upgrade:**

1. **Acesse:** https://supabase.com/dashboard/project/[PROJECT_ID]/settings/billing

2. **Clique em:** "Upgrade to Pro"

3. **Configure pagamento** (cartão de crédito)

4. **Confirme**

✅ Recomendado para **produção** e **aplicações críticas**

---

## 📊 Comparação de Soluções {#comparacao}

| Solução | Custo | Facilidade | Alertas | Recomendado Para |
|---------|-------|------------|---------|------------------|
| **UptimeRobot** | 🆓 Grátis | ⭐⭐⭐⭐⭐ Muito Fácil | ✅ Sim | MVP, Desenvolvimento |
| **Cron-Job.org** | 🆓 Grátis | ⭐⭐⭐⭐ Fácil | ❌ Não | Desenvolvimento |
| **GitHub Actions** | 🆓 Grátis | ⭐⭐⭐ Médio | ❌ Não | Projetos no GitHub |
| **Pro Plan** | 💰 $25/mês | ⭐⭐⭐⭐⭐ Muito Fácil | ✅ Sim | Produção |

---

## 🎯 Nossa Recomendação

### Para MVP / Desenvolvimento:
**Use UptimeRobot** (grátis + alertas)

### Para Produção:
**Upgrade para Pro** ($25/mês)

---

## ❓ FAQ {#faq}

### P: Meu projeto já foi pausado. Como reativar?

**R:** 
1. Acesse: https://supabase.com/dashboard
2. Clique no projeto pausado
3. Clique em **"Restore"** ou **"Unpause"**
4. Aguarde 2-5 minutos
5. ✅ Projeto ativo!

---

### P: Quanto tempo leva para pausar?

**R:** Exatamente **7 dias** sem nenhuma requisição ao banco ou Edge Functions.

---

### P: Se eu configurar um keep-alive, vou pagar mais?

**R:** Não! O plano gratuito inclui:
- ✅ 500MB de database
- ✅ 1GB de bandwidth/mês
- ✅ 2 milhões de edge function calls

Um health check a cada 5 minutos = apenas ~8.640 requisições/mês (muito abaixo do limite).

---

### P: O health check consome meu bandwidth?

**R:** Sim, mas muito pouco:
- 1 requisição ≈ 200 bytes
- 8.640 req/mês ≈ 1.7 MB/mês
- Limite gratuito: 1.000 MB (1GB)
- ✅ Você ainda tem 998 MB livres!

---

### P: Posso usar múltiplos métodos ao mesmo tempo?

**R:** Sim! Você pode usar UptimeRobot + GitHub Actions para redundância.

---

### P: O que acontece se esquecer de configurar?

**R:**
- Dia 7: Projeto pausa
- Dia 30: Projeto é deletado ⚠️
- **Dados perdidos permanentemente**

⚠️ Configure agora para evitar perda de dados!

---

## 🆘 Precisa de Ajuda?

### Suporte Supabase:
- Discord: https://discord.supabase.com
- Docs: https://supabase.com/docs
- Email: support@supabase.io

### Suporte Qaracter Talent Flow:
Consulte a documentação do projeto.

---

## ✅ Checklist Final

Antes de colocar em produção:

- [ ] Configurei keep-alive (UptimeRobot ou outro)
- [ ] Testei que o health endpoint responde
- [ ] Configurei alertas de email
- [ ] Considerei fazer upgrade para Pro (se produção)
- [ ] Documentei o processo para o time
- [ ] Configurei backups manuais (se no plano gratuito)

---

**🎉 Parabéns! Seu Supabase está protegido contra pausas automáticas!**