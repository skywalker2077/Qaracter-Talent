# ⚡ SOLUÇÃO RÁPIDA - ERRO 401

## 🔴 Problema
Você recebeu este erro ao testar a URL:
```json
{"code":401,"message":"Missing authorization header"}
```

---

## ✅ SOLUÇÃO (5 minutos)

### Passo 1: Pegue sua ANON KEY

1. **Acesse:** https://supabase.com/dashboard/project/egveaiwrvbqsyuqyayrz/settings/api

2. **Copie a chave "anon" / "public"** (parece com isso):
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

---

### Passo 2: Configure UptimeRobot

1. **Acesse:** https://uptimerobot.com/

2. **Cadastre-se gratuitamente**

3. **Clique em:** "+ Add New Monitor"

4. **Preencha:**
   - **Monitor Type:** HTTP(s)
   - **Friendly Name:** `Qaracter Talent Flow - Keep Alive`
   - **URL:** 
     ```
     https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/health
     ```
   - **Monitoring Interval:** 5 minutes

5. **⚠️ IMPORTANTE - Clique em "Advanced Settings"**

6. **Em "Custom HTTP Headers", adicione:**
   - **Header Name:** `Authorization`
   - **Header Value:** `Bearer SUA_ANON_KEY_AQUI`
   
   Exemplo completo:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVndmVhaXdydmJxc3l1cXlheXJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU3NDU5NDIsImV4cCI6MjA1MTMyMTk0Mn0.AoWfEEQiE6l-sLZdJpqaUJ_e-0Z1lMmYfFqmTrTTqJM
   ```

7. **Clique em:** "Create Monitor"

---

## ✅ PRONTO!

Agora o UptimeRobot vai:
- ✅ Pingar seu servidor a cada 5 minutos
- ✅ Enviar o header de autenticação automaticamente
- ✅ Manter seu Supabase ativo 24/7
- ✅ Alertar você por email se algo der errado

---

## 🧪 Como Testar Manualmente (Opcional)

### No Terminal/CMD com autenticação:

**Windows (PowerShell):**
```powershell
$headers = @{
    "Authorization" = "Bearer SUA_ANON_KEY_AQUI"
}
Invoke-WebRequest -Uri "https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/health" -Headers $headers
```

**Mac/Linux:**
```bash
curl -H "Authorization: Bearer SUA_ANON_KEY_AQUI" \
  https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2026-02-19T...",
  "service": "Qaracter Talent Flow ATS",
  "version": "1.0.0"
}
```

---

## 🎯 Screenshot do UptimeRobot

### Configuração de Headers:

```
┌─────────────────────────────────────────────┐
│ Monitor Settings                            │
├─────────────────────────────────────────────┤
│ Monitor Type: HTTP(s)                       │
│ Friendly Name: Qaracter Talent Flow         │
│ URL: https://egveaiwrvbqsyuqyayrz...       │
│ Monitoring Interval: 5 minutes              │
│                                             │
│ ▼ Advanced Settings                         │
│                                             │
│   Custom HTTP Headers:                      │
│   ┌───────────────────────────────────────┐ │
│   │ Authorization: Bearer eyJhbGci...    │ │
│   └───────────────────────────────────────┘ │
│                                             │
│   [ Create Monitor ]                        │
└─────────────────────────────────────────────┘
```

---

## ❓ Dúvidas Comuns

**P: Por que preciso do header de autenticação?**  
R: O Supabase Edge Functions exige autenticação por padrão. A chave "anon" é pública e segura para usar.

**P: Essa chave é segura?**  
R: Sim! A chave "anon" é pública e feita para ser usada no frontend. Ela tem permissões limitadas.

**P: Vou pagar mais por isso?**  
R: Não! O plano gratuito inclui 2 milhões de requisições/mês. Um ping a cada 5 minutos = apenas 8.640 requisições/mês.

**P: E se eu não configurar?**  
R: Seu Supabase vai pausar após 7 dias de inatividade e ser deletado após 30 dias pausado. 😱

---

## 🎉 Resultado Final

Depois de configurar:
- ✅ Supabase NUNCA pausa
- ✅ Sistema ativo 24/7
- ✅ Alertas automáticos se cair
- ✅ 100% gratuito

**Tempo total de configuração: 5 minutos** ⏱️
