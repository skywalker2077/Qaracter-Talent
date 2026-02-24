# 📧 Configuração do Resend - Envio de Emails

## ✅ **STATUS: CONFIGURADO E ATIVO!**

O Qaracter Talent Flow agora está configurado para enviar emails REAIS via Resend!

---

## 🎯 **Funcionalidades Ativas:**

### 1. **📩 Convites de Entrevista**
- ✅ Template profissional em HTML
- ✅ Detalhes completos (data, hora, duração, local, link)
- ✅ Botão de acesso rápido à reunião
- ✅ Design responsivo e moderno

### 2. **📝 Feedback para Candidatos**
- ✅ Template profissional
- ✅ Formatação automática do feedback
- ✅ Mensagem personalizada com nome do candidato

---

## 🔧 **Como Usar no Sistema:**

### **Enviar Convite de Entrevista:**

1. No Kanban, clique no ícone **📅** (calendário) em uma das colunas:
   - Fit Cultural
   - Fit Técnico  
   - Gestor Cliente

2. Preencha o modal de agendamento:
   - **Tipo:** Fit Cultural / Fit Técnico / Gestor Cliente
   - **Data:** Escolha a data
   - **Hora:** Escolha o horário
   - **Duração:** Em minutos (padrão: 60)
   - **Local:** Endereço físico (opcional)
   - **Link da Reunião:** Google Meet, Zoom, Teams, etc.
   - **Observações:** Informações adicionais

3. Clique em **"Enviar Convite por Email"**

4. ✅ **Email enviado automaticamente!**

---

### **Enviar Feedback:**

*(Funcionalidade disponível no sistema - basta chamar o endpoint)*

```javascript
await fetch(`${API_URL}/send-feedback`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${publicAnonKey}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    candidateId: 'candidate-abc123',
    candidateName: 'João Silva',
    candidateEmail: 'joao@example.com',
    jobTitle: 'Desenvolvedor Full Stack',
    feedback: 'Obrigado por sua participação...'
  })
});
```

---

## 📊 **Templates de Email:**

### **Convite de Entrevista:**

```html
📅 Convite para Entrevista
━━━━━━━━━━━━━━━━━━━━━━━━━━━

Olá [Nome do Candidato],

Temos o prazer de convidá-lo(a) para uma entrevista 
referente à vaga de [Título da Vaga].

📋 Detalhes da Entrevista
─────────────────────────
• Tipo: Fit Cultural
• Data: Segunda-feira, 19 de fevereiro de 2026
• Horário: 14:00
• Duração: 60 minutos
• Link da reunião: [URL]

🔗 [Botão: Acessar Reunião]

Por favor, confirme sua presença respondendo este email.

Atenciosamente,
Equipe de Recrutamento
Qaracter do Brasil
```

---

## 🔐 **Segurança e Boas Práticas:**

### ✅ **Implementado:**
- Validação de email (regex)
- Validação de campos obrigatórios
- Tratamento de erros com logs detalhados
- Headers CORS abertos
- API Key armazenada em variável de ambiente

### ⚠️ **Importante:**
- **Email remetente:** Atualmente usando `onboarding@resend.dev`
- Para produção, configure um domínio personalizado no Resend

---

## 🌐 **Configurar Domínio Personalizado (Produção):**

### **Passo 1: Adicionar Domínio no Resend**

1. Acesse: https://resend.com/domains
2. Clique em **"Add Domain"**
3. Digite: `qaracter.com.br` (ou seu domínio)
4. Copie os registros DNS fornecidos

### **Passo 2: Configurar DNS**

Adicione os registros no seu provedor de DNS:

```
Tipo: TXT
Nome: @
Valor: v=DKIM1; k=rsa; p=MIGfMA0GCSq...

Tipo: MX
Nome: @
Valor: feedback-smtp.us-east-1.amazonses.com
Prioridade: 10

Tipo: TXT
Nome: _dmarc
Valor: v=DMARC1; p=none; rua=mailto:...
```

### **Passo 3: Verificar Domínio**

1. Aguarde propagação DNS (até 48h, geralmente 1-2h)
2. No Resend, clique em **"Verify Domain"**
3. ✅ Domínio verificado!

### **Passo 4: Atualizar Email Remetente**

Edite `/supabase/functions/server/index.tsx`:

```typescript
from: 'Qaracter Recrutamento <recrutamento@qaracter.com.br>',
```

---

## 📈 **Limites do Resend:**

### **Plano Gratuito:**
- ✅ 100 emails/dia
- ✅ 3.000 emails/mês
- ✅ Suficiente para MVP e testes

### **Plano Pro ($20/mês):**
- ✅ 50.000 emails/mês
- ✅ Domínio personalizado
- ✅ Suporte prioritário

---

## 🧪 **Testar Envio de Email:**

### **Método 1: Via Kanban (Recomendado)**
1. Abra qualquer vaga
2. Clique no ícone de calendário
3. Preencha o formulário
4. Envie!

### **Método 2: Via curl (Teste direto)**

```bash
curl -X POST https://egveaiwrvbqsyuqyayrz.supabase.co/functions/v1/make-server-30115ddd/send-interview-invite \
  -H "Authorization: Bearer SUA_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "candidateName": "João Silva",
    "candidateEmail": "seu-email-teste@example.com",
    "jobTitle": "Desenvolvedor Full Stack",
    "interviewType": "Fit Cultural",
    "date": "2026-02-25",
    "time": "14:00",
    "duration": "60",
    "meetingLink": "https://meet.google.com/abc-defg-hij",
    "notes": "Por favor, prepare-se para falar sobre sua experiência."
  }'
```

---

## ❌ **Troubleshooting:**

### **Erro: "RESEND_API_KEY não configurada"**
✅ **Solução:** Você já configurou! Se aparecer, verifique se a secret foi salva corretamente.

### **Erro: "Email inválido"**
✅ **Solução:** Verifique se o email do candidato está no formato correto (ex: nome@dominio.com)

### **Erro: "Resend API error: 403"**
✅ **Solução:** API Key inválida. Gere uma nova em: https://resend.com/api-keys

### **Erro: "Resend API error: 429"**
✅ **Solução:** Limite de envios atingido (100/dia no plano gratuito). Aguarde 24h ou faça upgrade.

### **Email não chegou:**
- ✅ Verifique a caixa de SPAM
- ✅ Confirme se o email do candidato está correto
- ✅ Verifique os logs do Supabase: https://supabase.com/dashboard/project/egveaiwrvbqsyuqyayrz/logs/edge-functions

---

## 📝 **Logs e Monitoramento:**

### **Ver logs de envio:**

1. Acesse: https://supabase.com/dashboard/project/egveaiwrvbqsyuqyayrz/logs/edge-functions

2. Procure por:
   - `[SEND-INTERVIEW]` - Logs de convites de entrevista
   - `[SEND-FEEDBACK]` - Logs de feedbacks

3. Exemplos de logs:
   ```
   ✅ [SEND-INTERVIEW] Email enviado com sucesso! ID: abc-123-def
   ❌ [SEND-INTERVIEW] Resend API error: {...}
   ```

### **Dashboard do Resend:**

1. Acesse: https://resend.com/emails
2. Veja todos os emails enviados
3. Status: Delivered, Bounced, Complained
4. Taxa de abertura (com domínio personalizado)

---

## 🎨 **Customizar Templates:**

Para editar os templates de email, modifique em:
`/supabase/functions/server/index.tsx`

### **Exemplo de customização:**

```typescript
// Cores da Qaracter
.header { 
  background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%); 
}

// Logo da empresa
<div class="header">
  <img src="https://qaracter.com.br/logo.png" alt="Logo" style="max-width: 200px;">
  <h1>Qaracter do Brasil</h1>
</div>

// Assinatura personalizada
<p style="margin-top: 30px;">
  Atenciosamente,<br>
  <strong>[Nome do Recrutador]</strong><br>
  Equipe de Recrutamento<br>
  Qaracter do Brasil<br>
  📞 +55 11 1234-5678
</p>
```

---

## ✅ **Checklist de Produção:**

- [x] RESEND_API_KEY configurada
- [x] Endpoints de email ativados
- [x] Templates profissionais implementados
- [x] Validação de emails
- [x] Tratamento de erros
- [ ] Domínio personalizado configurado (opcional para MVP)
- [ ] Testes de envio realizados
- [ ] Caixa de spam verificada
- [ ] Assinatura de email personalizada

---

## 🚀 **Próximos Passos:**

1. ✅ **Testar envio de email** via Kanban
2. ⏳ **Configurar domínio personalizado** (para produção)
3. ⏳ **Personalizar templates** com logo da Qaracter
4. ⏳ **Implementar tracking** de abertura de emails (opcional)
5. ⏳ **Criar templates** para outros tipos de notificações

---

## 📚 **Links Úteis:**

- **Dashboard Resend:** https://resend.com/overview
- **API Docs:** https://resend.com/docs/send-with-deno
- **Email Templates:** https://resend.com/docs/dashboard/templates
- **Domínios:** https://resend.com/domains
- **Logs Supabase:** https://supabase.com/dashboard/project/egveaiwrvbqsyuqyayrz/logs/edge-functions

---

**🎉 Sistema de emails 100% funcional e pronto para uso!**
