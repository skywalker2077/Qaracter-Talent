# ============================================
# DOCKERFILE - BACKEND (Deno + Supabase Functions)
# Qaracter Talent Flow - ATS System
# ============================================

FROM denoland/deno:alpine-1.40.0

# Definir diretório de trabalho
WORKDIR /app

# Copiar código do servidor
COPY . .

# Cache de dependências
RUN deno cache index.tsx

# Expor porta do servidor
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD deno eval "const res = await fetch('http://localhost:8000/make-server-30115ddd/health'); if (res.status !== 200) Deno.exit(1);"

# Comando de inicialização
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "index.tsx"]
