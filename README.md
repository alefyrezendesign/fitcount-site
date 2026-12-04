# Site FitCount

Site institucional da FitCount desenvolvido com React, TypeScript, Tailwind CSS e Vite.

## Desenvolvimento local

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run dev
```

## Validação e build de produção

```bash
npm run lint
npm run build
```

O build pronto para hospedagem é gerado em `dist/`. A pasta inclui o `.htaccess` necessário para a rota `/contato` funcionar no Apache da HostGator.

## Publicação na HostGator com FileZilla

1. Execute `npm run build`.
2. Abra a pasta `dist/`.
3. Envie **o conteúdo de `dist/`**, incluindo o arquivo oculto `.htaccess`, para a pasta pública do domínio na HostGator (normalmente `public_html/`).
4. Não envie `src/`, `public/`, `node_modules/` nem os arquivos de configuração do projeto.
5. Depois do envio, valide a página inicial e acesse diretamente `/contato` para confirmar o fallback do React Router.

## Estrutura

- `src/`: código-fonte do site.
- `public/`: arquivos estáticos usados pelo site e configuração do Apache.
- `dist/`: build final que deve ser enviado para a hospedagem.
