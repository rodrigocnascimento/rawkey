<p align="center">
  <img src="./public/logo.png" alt="RawKey" width="180" />
</p>

<h1 align="center">RawKey</h1>

<p align="center">
  Estúdio web para teclados QMK, VIA e Vial com remapeamento via WebHID e visualização interativa em 2.5D/3D.
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>Português</strong>
</p>

---

## Visão Geral

O RawKey permite inspecionar, testar e remapear teclados QMK direto pelo navegador — ao vivo via WebHID ou no modo offline — começando pelo layout split **Silakka54**.

## Destaques

- **Live WebHID & modo Offline** — leia e grave keymaps VIA/Vial diretamente ou edite offline.
- **Visualização 2.5D e 3D** — alterne entre a vista plana e o palco interativo em Three.js com feedback de teclas em tempo real.
- **Layers e seletor de teclas** — pesquise, filtre e atribua keycodes QMK entre layers (`Alt+1`–`4`).
- **Importar & Exportar** — carregue e salve keymaps em `.json` e backups `.vil` do Vial.
- **Temas escuro e claro** — alternância rápida com preferência salva localmente.

## Como Executar

```bash
pnpm install
pnpm dev
```

Acesse `http://localhost:3000` em um navegador baseado em Chromium (necessário para WebHID).

```bash
pnpm test   # executa os testes unitários
pnpm build  # build de produção
```

## Stack

React 19 · TanStack Start · Three.js (React Three Fiber) · Zustand · Tailwind CSS · TypeScript · Vite
