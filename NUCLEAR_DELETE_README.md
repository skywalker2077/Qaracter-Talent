# 🔐 Ferramenta Nuclear Delete - Admin

## 📍 Como acessar

A ferramenta **Nuclear Delete** está acessível em uma rota secreta:

```
https://seu-app.com/admin/nuclear-delete
```

ou localmente:

```
http://localhost:5173/admin/nuclear-delete
```

## 🔒 Segurança

- ✅ **Requer autenticação**: Você precisa estar logado para acessar
- ✅ **URL não divulgada**: A rota não aparece em nenhum menu ou link
- ✅ **Não indexável**: Buscadores não encontram esta página

## 🎯 O que a ferramenta faz

A ferramenta **Nuclear Delete** permite deletar candidatos que estão "presos" no sistema devido a problemas de sincronização do banco de dados.

### Funcionalidades:

1. **🔍 Full Debug**
   - Investiga onde o candidato está armazenado
   - Verifica KV Store (armazenamento direto)
   - Verifica endpoint /candidates (usado pela UI)

2. **💣 Nuclear Delete**
   - Deleta DIRETAMENTE do Postgres (sem cache)
   - Faz retry automático
   - Verifica se a deleção funcionou

3. **🔄 Recarregar Página**
   - Força reload completo do navegador

## 🚨 Quando usar

Use esta ferramenta quando:

- ❌ Um candidato não pode ser deletado pelo botão normal
- ❌ O candidato "volta a aparecer" após deletar
- ❌ Erros "Failed to fetch" ao deletar
- ❌ Candidatos duplicados que não saem

## ⚠️ ATENÇÃO

**Esta ação é IRREVERSÍVEL!**

- A deleção é PERMANENTE
- Não há "desfazer"
- Use com CUIDADO

## 🔧 Funcionamento Técnico

### Problema que resolve:

O Supabase KV Store usa uma camada de abstração que pode ter cache/replicação:

```typescript
// ❌ Método antigo (com cache)
await kv.del(key)

// ✅ Método novo (direto no Postgres)
await supabase
  .from('kv_store_30115ddd')
  .delete()
  .in('key', keysToDelete)
```

### Endpoints criados:

- `/debug/raw-candidates` - Mostra dados diretos do KV store
- `/nuclear-delete-sql` - Delete direto no Postgres

## 📊 Logs do Console

Abra o Console do navegador (F12) para ver logs detalhados:

```
💣 [NUCLEAR-DELETE-FRONTEND] Iniciando deleção nuclear...
💣 [NUCLEAR-DELETE-FRONTEND] Nome a deletar: Walker Viana
💣 [NUCLEAR-DELETE-FRONTEND] Response status: 200
✅ Candidato deletado com sucesso!
```

## 🎓 Histórico

Esta ferramenta foi criada para resolver o bug do candidato "Walker Viana" que não conseguia ser removido do sistema mesmo após múltiplas tentativas de deleção.

### Tentativas anteriores:

1. ❌ Delete normal via UI
2. ❌ Delete com retry logic
3. ❌ Delete via endpoint `/delete-candidate`
4. ❌ Nuclear Delete via `/nuclear-delete-candidate` (usando kv.del)
5. ✅ **Nuclear Delete SQL** via `/nuclear-delete-sql` (direto no Postgres)

## 🔮 Futuro

Esta ferramenta pode ser:

- Expandida para outros tipos de limpeza admin
- Integrada a um painel admin completo
- Usada para debug de outros problemas de sincronização

## 👨‍💻 Para desenvolvedores

Arquivos relacionados:

- `/src/app/components/NuclearDeleteCandidate.tsx` - Componente React
- `/src/app/App.tsx` - Roteamento
- `/supabase/functions/server/index.tsx` - Endpoints backend

---

**Criado em:** 2025  
**Última atualização:** Problema resolvido - Walker Viana deletado com sucesso! 🎉
