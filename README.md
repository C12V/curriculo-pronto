# Currículo Pronto

Editor de currículo em PT-BR com pré-visualização A4 ao vivo e três modelos compatíveis com ATS.

## Privacidade local

Todos os dados preenchidos ficam salvos exclusivamente no `localStorage` do seu navegador. Nada é enviado para servidores externos. Use **Backup JSON** e **Restaurar JSON** para guardar cópias ou trocar de computador.

## Escolha de modelo

- **Clássico**: coluna única tradicional, indicado para processos seletivos conservadores e sistemas ATS.
- **Moderno Lateral**: destaca habilidades e idiomas na barra lateral com o histórico principal à direita.
- **Minimalista Compacto**: espaçamento reduzido para acomodar mais experiência em uma única página A4.

## Salvando em PDF

1. Clique em **Salvar PDF / Imprimir**.
2. Selecione o destino **Salvar como PDF**.
3. Use tamanho de papel **A4** e margens **Nenhuma** (o CSS já aplica as margens internas via `@page`).
4. Desmarque cabeçalhos e rodapés do navegador.

## Publicação na Vercel

O projeto inclui `vercel.json` com headers de segurança configurados (`Content-Security-Policy`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP` e `CORP`). Basta publicar o diretório como site estático na Vercel ou no GitHub Pages.

## Verificação

```bash
python3 tests/verify.py
```
