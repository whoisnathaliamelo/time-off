// ─────────────────────────────────────────────────────────────────────────────
// prisma.config.ts
//
// Arquivo de configuração do Prisma v7.
// No Prisma v6 e anteriores, tudo ficava no schema.prisma + .env automático.
// No Prisma v7, esse arquivo centraliza: URL do banco e configurações de CLI.
// ─────────────────────────────────────────────────────────────────────────────

// Carrega as variáveis do arquivo .env manualmente.
// No Prisma v7, o .env NÃO é carregado automaticamente — isso é obrigatório.
import "dotenv/config";

import { defineConfig } from "prisma/config";

export default defineConfig({
  // Caminho para o arquivo schema.prisma
  schema: "prisma/schema.prisma",

  migrations: {
    // Pasta onde ficam os arquivos de migration (histórico de mudanças no banco)
    path: "prisma/migrations",

    // Comando que o Prisma vai executar quando você rodar: npx prisma db seed
    // ts-node: roda TypeScript diretamente (sem precisar compilar antes)
    // --compiler-options {"module":"CommonJS"}: diz para usar formato CJS,
    //   compatível com o formato do client gerado (moduleFormat = "cjs" no schema)
    seed: 'ts-node --compiler-options {"module":"CommonJS"} prisma/seed.ts',
  },

  datasource: {
    // URL de conexão com o banco, lida do arquivo .env
    // Formato: postgresql://USUARIO:SENHA@HOST:PORTA/NOME_DO_BANCO?schema=public
    url: process.env["DATABASE_URL"],
  },
});
