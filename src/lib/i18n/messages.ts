import type { KeycodeCategory } from '../qmk/keycodes.ts'

export type Locale = 'pt-BR' | 'en-US'

export interface Messages {
  splash: {
    loading: string
  }
  topBar: {
    connecting: string
    noWebHid: string
    disconnected: string
    connect: string
    disconnect: string
    layerAria: string
    modeAria: string
    modeLive: string
    modeOffline: string
    export: string
    import: string
    lightTheme: string
    darkTheme: string
    switchLanguage: string
    languageShort: string
    invalidJson: string
    betaNotice: string
  }
  stage: {
    viewAria: string
    resetCamera: string
  }
  picker: {
    dockAria: string
    keycodesTab: string
    aiTab: string
    collapse: string
    expand: string
    searchPlaceholder: string
    noKeySelected: string
    matrix: string
    listening: string
    listenKey: string
    categories: Record<KeycodeCategory | 'all', string>
  }
  ai: {
    webMcpActive: string
    webMcpPaused: string
    webMcpUnavailable: string
    enableWebMcp: string
    disableWebMcp: string
    unsupportedTitle: string
    unsupportedBody: string
    exposedTools: string
    examplePrompts: string
    copied: string
    copyPrompt: string
    prompts: readonly string[]
    previewTitle: string
    previewPendingHint: string
    rejectedSummary: (count: number) => string
    applyToKeyboard: string
    applying: string
    discard: string
    undoLastBatch: (count: number) => string
    proposalReady: (count: number) => string
    proposalDiscarded: string
    appliedToDevice: (count: number) => string
    appliedToPreview: (count: number) => string
    batchUndone: (count: number) => string
    nothingToUndo: string
    noPendingProposal: string
  }
  studio: {
    matrixUnsupported: string
    connectedVia: (version: number) => string
    keyboardLocked: string
    noWebHidOffline: string
    noWebHidError: string
    selectKeyPrompt: string
    updatedPreview: (keycode: string) => string
    writtenToKeyboard: (keycode: string) => string
    disconnectedKept: string
    vialImported: (layers: number) => string
    jsonImported: (keyboard: string) => string
    reimportVialTapDance: string
  }
  hid: {
    notFound: string
    denied: string
    failed: string
    noDevice: string
    timeout: string
    noWebHid: string
    commandUnsupported: (hex: string) => string
  }
  keymapIo: {
    keyNotObject: (index: number) => string
    keyNeedsXY: (index: number) => string
    keyNeedsRowCol: (index: number) => string
    tapDancesNotArray: string
    tapDanceNotObject: (index: number) => string
    tapDanceMissingFields: (index: number) => string
    tapDanceUnknownKeycode: (index: number, name: string) => string
    vialNotObject: string
    jsonNotObject: string
    missingKeyboard: string
    missingLayout: string
    missingLayers: string
    layerRowCount: (layer: number, rows: number) => string
    layerColCount: (layer: number, row: number, cols: number) => string
    invalidKeycodeAt: (where: string) => string
    unknownKeycode: (name: string) => string
    unknownKeycodeAt: (name: string, where: string) => string
    notVialBackup: string
    emptyVialLayout: string
    vialLayerRowCount: (layer: number, rows: number) => string
  }
  keycodes: {
    holdLayer: (layer: string) => string
    toggleLayer: (layer: string) => string
    tapDance: (index: string) => string
    toLayer: (layer: string) => string
    macro: (index: string) => string
    legends: Record<string, string>
  }
}

export const MESSAGES: Record<Locale, Messages> = {
  'pt-BR': {
    splash: {
      loading: 'Carregando RawKey',
    },
    topBar: {
      connecting: 'Conectando…',
      noWebHid: 'Sem WebHID',
      disconnected: 'Desconectado',
      connect: 'Conectar',
      disconnect: 'Desconectar',
      layerAria: 'Layer',
      modeAria: 'Modo',
      modeLive: 'Live HID',
      modeOffline: 'Offline',
      export: 'Exportar',
      import: 'Importar',
      lightTheme: 'Tema claro',
      darkTheme: 'Tema escuro',
      switchLanguage: 'Mudar para inglês (en-US)',
      languageShort: 'PT-BR',
      invalidJson: 'O arquivo não é um JSON válido.',
      betaNotice: 'Versão de testes. Faça backup do seu teclado antes de mexer em configurações.',
    },
    stage: {
      viewAria: 'Vista do teclado',
      resetCamera: 'Resetar câmera',
    },
    picker: {
      dockAria: 'Atribuir tecla',
      keycodesTab: 'Keycodes',
      aiTab: 'Assistente IA',
      collapse: 'Recolher',
      expand: 'Expandir',
      searchPlaceholder: 'Buscar keycode',
      noKeySelected: 'Nenhuma tecla selecionada',
      matrix: 'Matriz',
      listening: 'Ouvindo…',
      listenKey: 'Escutar tecla',
      categories: {
        all: 'Todos',
        basic: 'Básicas',
        modifiers: 'Modificadores',
        navigation: 'Navegação',
        layer: 'Layer',
        special: 'Especiais',
      },
    },
    ai: {
      webMcpActive: 'WebMCP Ativo',
      webMcpPaused: 'WebMCP Pausado',
      webMcpUnavailable: 'WebMCP Indisponível',
      enableWebMcp: 'Ativar WebMCP',
      disableWebMcp: 'Desativar WebMCP',
      unsupportedTitle: 'API experimental WebMCP não detectada neste navegador',
      unsupportedBody:
        'Mesmo no Chrome atualizado, o WebMCP ainda exige ativar a flag experimental chrome://flags/#enable-webmcp-testing (WebMCP for testing) e reiniciar o navegador (em localhost ou HTTPS). O restante do RawKey continua funcionando normalmente.',
      exposedTools: 'Tools expostas',
      examplePrompts: 'Exemplos de prompts para o agente',
      copied: 'Copiado',
      copyPrompt: 'Copiar prompt',
      prompts: [
        'Troque Caps Lock por Ctrl esquerdo na layer 0',
        'Configure setas estilo Vim (H, J, K, L) na layer 1',
        'Adicione Volume +, Volume - e Mudo na mão direita da layer 1',
      ],
      previewTitle: 'Proposta de alteração (Preview)',
      previewPendingHint: 'Revise as teclas destacadas em verde antes de gravar.',
      rejectedSummary: (count) =>
        `${count} ${count === 1 ? 'alteração inválida descartada' : 'alterações inválidas descartadas'}`,
      applyToKeyboard: 'Aplicar no Teclado',
      applying: 'Aplicando…',
      discard: 'Descartar',
      undoLastBatch: (count) => `Desfazer último lote (${count})`,
      proposalReady: (count) =>
        `Proposta da IA pronta para revisão (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      proposalDiscarded: 'Proposta da IA descartada.',
      appliedToDevice: (count) =>
        `Lote aplicado e gravado no teclado (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      appliedToPreview: (count) =>
        `Lote aplicado no preview (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      batchUndone: (count) =>
        `Último lote desfeito (${count} ${count === 1 ? 'tecla restaurada' : 'teclas restauradas'}).`,
      nothingToUndo: 'Não há nenhum lote anterior para desfazer.',
      noPendingProposal: 'Aguardando propostas do agente. As alterações aparecem aqui em preview antes de tocar no teclado.',
    },
    studio: {
      matrixUnsupported:
        'O firmware não informa a tecla física. Clique na tecla laranja do desenho para abrir a layer 1.',
      connectedVia: (version) => `Conectado. Protocolo VIA ${version}.`,
      keyboardLocked:
        'Teclado bloqueado. Desbloqueie no Vial para o hold da tecla laranja aparecer aqui. No desenho, clique nela para abrir a layer 1.',
      noWebHidOffline:
        'Este navegador não tem WebHID. O preview offline continua disponível. Use Chrome, Edge ou Brave para o teclado.',
      noWebHidError: 'Este navegador não tem WebHID. Use Chrome, Edge ou Brave.',
      selectKeyPrompt: 'Selecione uma tecla no teclado.',
      updatedPreview: (keycode) => `${keycode} atualizado no preview.`,
      writtenToKeyboard: (keycode) => `${keycode} gravado no teclado.`,
      disconnectedKept: 'Desconectado. O keymap em memória foi mantido.',
      vialImported: (layers) =>
        `Backup Vial importado (${layers} ${layers === 1 ? 'layer' : 'layers'}).`,
      jsonImported: (keyboard) => `JSON importado (${keyboard}).`,
      reimportVialTapDance:
        'Importe o backup .vil de novo para o hold do TD(1) abrir a layer 1.',
    },
    hid: {
      notFound: 'Nenhum teclado selecionado.',
      denied: 'Acesso HID negado.',
      failed: 'Falha na conexão HID.',
      noDevice: 'Nenhum teclado conectado.',
      timeout: 'O teclado não respondeu a tempo.',
      noWebHid: 'Este navegador não tem WebHID. Use Chrome, Edge ou Brave.',
      commandUnsupported: (hex) => `O comando 0x${hex} não é suportado por este teclado.`,
    },
    keymapIo: {
      keyNotObject: (index) => `Tecla ${index} não é um objeto.`,
      keyNeedsXY: (index) => `Tecla ${index} precisa de x e y numéricos.`,
      keyNeedsRowCol: (index) => `Tecla ${index} precisa de row e col numéricos.`,
      tapDancesNotArray: 'Campo tapDances precisa ser uma lista.',
      tapDanceNotObject: (index) => `Tap dance ${index} não é um objeto.`,
      tapDanceMissingFields: (index) =>
        `Tap dance ${index} precisa de tap, hold, doubleTap e tapHold.`,
      tapDanceUnknownKeycode: (index, name) =>
        `Keycode desconhecido no tap dance ${index}: ${name}.`,
      vialNotObject: 'Campo vial precisa ser um objeto.',
      jsonNotObject: 'O JSON precisa ser um objeto.',
      missingKeyboard: 'Campo keyboard ausente.',
      missingLayout: 'Campo layout ausente.',
      missingLayers: 'Campo layers ausente.',
      layerRowCount: (layer, rows) => `Layer ${layer} precisa ter ${rows} linhas.`,
      layerColCount: (layer, row, cols) =>
        `Layer ${layer} linha ${row} precisa ter ${cols} colunas.`,
      invalidKeycodeAt: (where) => `Keycode inválido em ${where}.`,
      unknownKeycode: (name) => `Keycode desconhecido: ${name}.`,
      unknownKeycodeAt: (name, where) => `Keycode desconhecido: ${name} (${where}).`,
      notVialBackup: 'Este arquivo não é um backup Vial.',
      emptyVialLayout: 'O layout Vial está vazio.',
      vialLayerRowCount: (layer, rows) => `Layer ${layer} do Vial precisa ter ${rows} linhas.`,
    },
    keycodes: {
      holdLayer: (layer) => `Segura a layer ${layer}`,
      toggleLayer: (layer) => `Liga/desliga a layer ${layer}`,
      tapDance: (index) => `Tap dance ${index}`,
      toLayer: (layer) => `Vai para a layer ${layer}`,
      macro: (index) => `Macro ${index}`,
      legends: {
        KC_NO: 'Desligada',
        KC_TRNS: 'Transparente',
        KC_SPC: 'Espaço',
        KC_MUTE: 'Mudo',
        KC_MSEL: 'Mídia',
        KC_MYCM: 'Meu computador',
        KC_LCTL: 'Ctrl esquerdo',
        KC_LSFT: 'Shift esquerdo',
        KC_LALT: 'Alt esquerdo',
        KC_LGUI: 'Win esquerdo',
        KC_RCTL: 'Ctrl direito',
        KC_RSFT: 'Shift direito',
        KC_RALT: 'Alt direito',
        KC_RGUI: 'Win direito',
      },
    },
  },
  'en-US': {
    splash: {
      loading: 'Loading RawKey',
    },
    topBar: {
      connecting: 'Connecting…',
      noWebHid: 'No WebHID',
      disconnected: 'Disconnected',
      connect: 'Connect',
      disconnect: 'Disconnect',
      layerAria: 'Layer',
      modeAria: 'Mode',
      modeLive: 'Live HID',
      modeOffline: 'Offline',
      export: 'Export',
      import: 'Import',
      lightTheme: 'Light theme',
      darkTheme: 'Dark theme',
      switchLanguage: 'Switch to Portuguese (pt-BR)',
      languageShort: 'EN-US',
      invalidJson: 'The file is not valid JSON.',
      betaNotice: 'Test version. Back up your keyboard before changing settings.',
    },
    stage: {
      viewAria: 'Keyboard view',
      resetCamera: 'Reset camera',
    },
    picker: {
      dockAria: 'Assign key',
      keycodesTab: 'Keycodes',
      aiTab: 'AI Assistant',
      collapse: 'Collapse',
      expand: 'Expand',
      searchPlaceholder: 'Search keycode',
      noKeySelected: 'No key selected',
      matrix: 'Matrix',
      listening: 'Listening…',
      listenKey: 'Listen for key',
      categories: {
        all: 'All',
        basic: 'Basic',
        modifiers: 'Modifiers',
        navigation: 'Navigation',
        layer: 'Layer',
        special: 'Special',
      },
    },
    ai: {
      webMcpActive: 'WebMCP Active',
      webMcpPaused: 'WebMCP Paused',
      webMcpUnavailable: 'WebMCP Unavailable',
      enableWebMcp: 'Enable WebMCP',
      disableWebMcp: 'Disable WebMCP',
      unsupportedTitle: 'Experimental WebMCP API not detected in this browser',
      unsupportedBody:
        'Even on up-to-date Chrome, WebMCP still requires enabling chrome://flags/#enable-webmcp-testing (WebMCP for testing) and relaunching the browser (on localhost or HTTPS). The rest of RawKey continues working normally.',
      exposedTools: 'Exposed tools',
      examplePrompts: 'Example prompts for your browser agent',
      copied: 'Copied',
      copyPrompt: 'Copy prompt',
      prompts: [
        'Swap Caps Lock for Left Ctrl on layer 0',
        'Set up Vim-style arrows (H, J, K, L) on layer 1',
        'Add Volume +, Volume -, and Mute on the right hand of layer 1',
      ],
      previewTitle: 'Proposed Changes (Preview)',
      previewPendingHint: 'Review the green-highlighted keys before writing.',
      rejectedSummary: (count) =>
        `${count} invalid ${count === 1 ? 'change' : 'changes'} discarded`,
      applyToKeyboard: 'Apply to Keyboard',
      applying: 'Applying…',
      discard: 'Discard',
      undoLastBatch: (count) => `Undo last batch (${count})`,
      proposalReady: (count) =>
        `AI proposal ready for review (${count} ${count === 1 ? 'key' : 'keys'}).`,
      proposalDiscarded: 'AI proposal discarded.',
      appliedToDevice: (count) =>
        `Batch applied and written to keyboard (${count} ${count === 1 ? 'key' : 'keys'}).`,
      appliedToPreview: (count) =>
        `Batch applied to preview (${count} ${count === 1 ? 'key' : 'keys'}).`,
      batchUndone: (count) =>
        `Last batch undone (${count} ${count === 1 ? 'key' : 'keys'} restored).`,
      nothingToUndo: 'No previous batch available to undo.',
      noPendingProposal: 'Waiting for agent proposals. Changes preview here safely before touching your keyboard.',
    },
    studio: {
      matrixUnsupported:
        'Firmware does not report physical switches. Click the orange key on the diagram to open layer 1.',
      connectedVia: (version) => `Connected. VIA protocol ${version}.`,
      keyboardLocked:
        'Keyboard is locked. Unlock it in Vial so holding the orange key shows here. On the diagram, click it to open layer 1.',
      noWebHidOffline:
        'This browser does not support WebHID. Offline preview is still available. Use Chrome, Edge, or Brave for live keyboard support.',
      noWebHidError: 'This browser does not support WebHID. Use Chrome, Edge, or Brave.',
      selectKeyPrompt: 'Select a key on the keyboard.',
      updatedPreview: (keycode) => `${keycode} updated in preview.`,
      writtenToKeyboard: (keycode) => `${keycode} written to keyboard.`,
      disconnectedKept: 'Disconnected. Keymap kept in memory.',
      vialImported: (layers) =>
        `Vial backup imported (${layers} ${layers === 1 ? 'layer' : 'layers'}).`,
      jsonImported: (keyboard) => `JSON imported (${keyboard}).`,
      reimportVialTapDance:
        'Re-import the .vil backup so holding TD(1) opens layer 1.',
    },
    hid: {
      notFound: 'No keyboard selected.',
      denied: 'HID access denied.',
      failed: 'HID connection failed.',
      noDevice: 'No keyboard connected.',
      timeout: 'Keyboard did not respond in time.',
      noWebHid: 'This browser does not support WebHID. Use Chrome, Edge, or Brave.',
      commandUnsupported: (hex) => `Command 0x${hex} is not supported by this keyboard.`,
    },
    keymapIo: {
      keyNotObject: (index) => `Key ${index} is not an object.`,
      keyNeedsXY: (index) => `Key ${index} requires numeric x and y.`,
      keyNeedsRowCol: (index) => `Key ${index} requires numeric row and col.`,
      tapDancesNotArray: 'Field tapDances must be an array.',
      tapDanceNotObject: (index) => `Tap dance ${index} is not an object.`,
      tapDanceMissingFields: (index) =>
        `Tap dance ${index} requires tap, hold, doubleTap, and tapHold.`,
      tapDanceUnknownKeycode: (index, name) =>
        `Unknown keycode in tap dance ${index}: ${name}.`,
      vialNotObject: 'Field vial must be an object.',
      jsonNotObject: 'JSON root must be an object.',
      missingKeyboard: 'Missing keyboard field.',
      missingLayout: 'Missing layout field.',
      missingLayers: 'Missing layers field.',
      layerRowCount: (layer, rows) => `Layer ${layer} must have ${rows} rows.`,
      layerColCount: (layer, row, cols) =>
        `Layer ${layer} row ${row} must have ${cols} columns.`,
      invalidKeycodeAt: (where) => `Invalid keycode at ${where}.`,
      unknownKeycode: (name) => `Unknown keycode: ${name}.`,
      unknownKeycodeAt: (name, where) => `Unknown keycode: ${name} (${where}).`,
      notVialBackup: 'This file is not a Vial backup.',
      emptyVialLayout: 'Vial layout is empty.',
      vialLayerRowCount: (layer, rows) => `Vial layer ${layer} must have ${rows} rows.`,
    },
    keycodes: {
      holdLayer: (layer) => `Hold layer ${layer}`,
      toggleLayer: (layer) => `Toggle layer ${layer}`,
      tapDance: (index) => `Tap dance ${index}`,
      toLayer: (layer) => `Go to layer ${layer}`,
      macro: (index) => `Macro ${index}`,
      legends: {
        KC_NO: 'None',
        KC_TRNS: 'Transparent',
        KC_SPC: 'Space',
        KC_MUTE: 'Mute',
        KC_MSEL: 'Media',
        KC_MYCM: 'My Computer',
        KC_LCTL: 'Left Ctrl',
        KC_LSFT: 'Left Shift',
        KC_LALT: 'Left Alt',
        KC_LGUI: 'Left Win',
        KC_RCTL: 'Right Ctrl',
        KC_RSFT: 'Right Shift',
        KC_RALT: 'Right Alt',
        KC_RGUI: 'Right Win',
      },
    },
  },
}
