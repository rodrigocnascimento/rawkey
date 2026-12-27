# Changelog

Todas as mudanças notáveis do **RawKey** são documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado
- **Módulo isolado de WebMCP (`src/lib/webmcp/`)**: suporte modular e desacoplado via *feature detection* SSR/SSG-safe para `navigator.modelContext` e `document.modelContext`, com registro e `cleanup` automático e contrato agnóstico `KeymapAiBridge` (pronto para futuros provedores como Cloudflare Worker ou BYOK).
- **Tools WebMCP expostas**: `get_keyboard_state`, `search_keycodes`, `propose_keymap_changes` (com validação estrita contra matriz/QMK e gravação restrita ao preview visual) e `undo_last_batch`.
- **Store de IA, Preview e Undo (`src/store/ai.ts`)**: feature flag `webMcpEnabled`, estado `pendingAiChanges` para revisão antes de gravar, `lastBatchBackup` para desfazer o lote inteiro em 1 clique e operações genéricas em lote (`applyKeymapBatch` / `restoreKeymapSnapshot`) em `src/store/studio.ts`.
- **Preview visual nas vistas 2.5D e 3D**: destaque em verde esmeralda para teclas com alterações propostas pela IA em `KeyboardFlat` e `KeyboardStage`.
- **Aba Assistente IA no bottom dock**: exibe status (`WebMCP Ativo` / `Pausado` / aviso amigável quando indisponível indicando `chrome://flags/#enable-webmcp-testing`), lista de tools expostas, prompts de exemplo copiáveis e Card de Preview com diff clicável (`atual → novo`), **Aplicar no Teclado**, **Descartar** e **Desfazer último lote**.
- **Testes unitários de WebMCP (`src/lib/webmcp/webmcp.test.ts`)**: cobertura de detecção SSR/superfícies/exceções, validação de propostas, fluxo preview → aplicar → desfazer e registro/cleanup.

## [0.3.0] - 2026-12-27

### Adicionado
- **Game Mode (`src/lib/game-mode/`, `src/store/game-mode.ts`)**: perfis de jogo salvos localmente no navegador, ativados em 1 clique sobre o keymap normal sem gastar layers extras do firmware. Ao ativar ou restaurar, só as teclas que mudam são gravadas no teclado.
- **Gerenciamento de perfis**: criar do zero ou a partir do preset **FPS (Mão Esquerda)**, editar, duplicar, excluir, exportar e importar em `.json`, com opção de bloquear a tecla Win esquerda.
- **Rascunho com preview**: as teclas alteradas pelo perfil ficam destacadas nas vistas 2.5D e 3D antes de salvar, com opção de restaurar cada tecla.
- **Aviso de divergência**: alerta quando o keymap do teclado conectado não corresponde ao Game Mode ativo.
- **Meta tags sociais**: Open Graph, Twitter Card e URL canônica em `https`, com imagem de compartilhamento `og-image.png` (1200x630).
- **Dock inferior redimensionável**: altura ajustável arrastando a borda, salva no navegador; duplo clique volta ao padrão.
- **Testes de Game Mode (`src/lib/game-mode/game-mode.test.ts`)**.

### Alterado
- **Interface redesenhada**: cabeçalho reorganizado, novo visual dos controles, busca e filtros do dock na mesma linha e mensagens de status exibidas sobre o palco.
- **Destaque de seleção**: teclas pressionadas ou selecionadas passam de amarelo para azul; o vermelho indica alterações do Game Mode.

## [0.2.1] - 2026-12-09

### Corrigido
- **Aviso de depreciação do `THREE.Clock`**: aplicado patch nativo via `pnpm` em `@react-three/fiber@9.8.2` (`patches/@react-three__fiber@9.8.2.patch`) substituindo o uso interno de `THREE.Clock` (depreciado no Three.js r183+) por um adapter compatível baseado em `THREE.Timer`, removendo o aviso no console e eliminando `THREE.Clock` do bundle de produção.

## [0.2.0] - 2026-12-09

### Adicionado
- **Deploy estático no GitHub Pages**: workflow `.github/workflows/deploy-pages.yml` com pré-renderização estática do TanStack Start, suporte dinâmico a `BASE_PATH`, geração de `.nojekyll` e `404.html` e assets compatíveis com subcaminho (`import.meta.env.BASE_URL`).
- **Internacionalização completa (`pt-BR` e `en-US`)**: tradução de toda a interface, legendas de keycodes QMK, mensagens de status, validações de importação e erros WebHID em `src/lib/i18n/`, com detecção automática pelo locale do navegador e persistência em `localStorage`.
- **Toggle de idioma `PT` / `EN`**: botão deslizante com ícone de tradução posicionado no canto superior direito do palco, ao lado dos botões `2.5D` e `3D` (os três controles foram ampliados para melhor leitura).
- **Aviso de versão de testes**: badge no topo direito recomendando fazer backup do teclado antes de alterar configurações (traduzido em `pt-BR` e `en-US`).
- **Testes de i18n (`src/lib/i18n/i18n.test.ts`)**: validação de paridade entre dicionários, legendas de keycodes, erros de importação e erros WebHID.

## [0.1.0] - 2026-12-08

### Adicionado
- **Lançamento inicial do RawKey**: estúdio web construído com TanStack Start, React 19, Three.js (React Three Fiber), Zustand, Tailwind CSS, TypeScript e Vite.
- **Conexão WebHID (VIA/Vial) e modo Offline**: leitura e gravação de keymaps ao vivo, monitoramento da matriz física de switches e edição offline com preset inicial do teclado split **Silakka54**.
- **Visualização interativa 2.5D e 3D**: alternância entre vista plana e palco 3D interativo com feedback visual de teclas pressionadas, seleção na matriz e reset de câmera.
- **Seletor de keycodes QMK**: dock inferior com busca, filtros por categoria, alternância de layers (`Alt+1`–`4`) e modo **Escutar tecla**.
- **Importação e exportação**: suporte a documentos portáveis `.json` e backups `.vil` do Vial, preservando tap dances e metadados extras.
- **Identidade visual e temas**: logo, ícone e favicon do RawKey, overlay loader inicial (~2s) na tela de entrada e alternância entre temas escuro e claro persistida localmente.
- **Documentação e testes iniciais**: `README.md` (EN) e `README.pt-BR.md` (PT), além de testes unitários do protocolo VIA/Vial e keycodes QMK.

[Não lançado]: https://github.com/rodrigocnascimento/rawkey/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/rodrigocnascimento/rawkey/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/rodrigocnascimento/rawkey/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/rodrigocnascimento/rawkey/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/rodrigocnascimento/rawkey/releases/tag/v0.1.0
