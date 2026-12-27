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
    collapse: string
    expand: string
    searchPlaceholder: string
    noKeySelected: string
    matrix: string
    listening: string
    listenKey: string
    categories: Record<KeycodeCategory | 'all', string>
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
    gameModeFileInDefaultImport: string
  }
  gameMode: {
    buttonLabel: string
    restoreShort: string
    menuTitle: string
    menuSubtitle: string
    close: string
    newBlank: string
    newFpsPreset: string
    exportAll: string
    exportOne: string
    importModes: string
    activeBadge: string
    activeBannerTitle: (name: string) => string
    activeBannerHint: string
    deactivate: string
    reapply: string
    activate: string
    edit: string
    duplicate: string
    delete: string
    lockWinBadge: string
    changedKeys: (count: number) => string
    emptyTitle: string
    emptyBody: string
    driftNotice: string
    editingLabel: string
    namePlaceholder: string
    lockWinLabel: string
    draftHint: string
    resetKey: string
    save: string
    saveAndActivate: string
    cancel: string
    nameRequired: string
    saved: (name: string) => string
    deleted: (name: string) => string
    imported: (count: number) => string
    activatedDevice: (name: string, count: number) => string
    activatedPreview: (name: string, count: number) => string
    deactivatedDevice: (name: string, count: number) => string
    deactivatedPreview: (name: string, count: number) => string
    invalidFileFormat: string
    unsupportedFileVersion: string
    emptyImportFile: string
    invalidModeEntry: (index: number) => string
    missingModeName: (index: number) => string
    invalidModeOverrides: (name: string) => string
    invalidOverrideEntry: (name: string, cell: string) => string
    unknownOverrideKeycode: (name: string, keycode: string) => string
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
      gameModeFileInDefaultImport:
        'Este arquivo é de Game Mode. Use o botão Importar dentro do menu Game Mode.',
    },
    gameMode: {
      buttonLabel: 'Game Mode',
      restoreShort: 'Padrão',
      menuTitle: 'Game Mode',
      menuSubtitle:
        'Perfis salvos localmente no navegador. Ative com 1 clique sem gastar layers extras do firmware.',
      close: 'Fechar',
      newBlank: 'Novo modo',
      newFpsPreset: 'Preset FPS (Mão Esq.)',
      exportAll: 'Exportar modos',
      exportOne: 'Exportar este modo',
      importModes: 'Importar modos',
      activeBadge: 'Ativo',
      activeBannerTitle: (name) => `Modo ativo: ${name}`,
      activeBannerHint: 'Seu layout padrão está salvo em backup para restaurar em 1 clique.',
      deactivate: 'Restaurar padrão',
      reapply: 'Reaplicar modo',
      activate: 'Ativar',
      edit: 'Editar',
      duplicate: 'Duplicar',
      delete: 'Excluir',
      lockWinBadge: 'Win travada',
      changedKeys: (count) =>
        `${count} ${count === 1 ? 'tecla alterada' : 'teclas alteradas'}`,
      emptyTitle: 'Nenhum Game Mode criado ainda',
      emptyBody:
        'Crie um modo para o seu jogo favorito, ajuste as teclas no 2.5D/3D e ative com 1 clique sempre que for jogar.',
      driftNotice:
        'O teclado conectado difere do Game Mode ativo (alterado fora do RawKey). Você pode reaplicar o modo ou restaurar o padrão.',
      editingLabel: 'Editando Game Mode',
      namePlaceholder: 'Nome do jogo (ex.: Valorant, CS2)',
      lockWinLabel: 'Travar tecla Win',
      draftHint: 'Rascunho local — nada é gravado no teclado até você ativar.',
      resetKey: 'Restaurar tecla',
      save: 'Salvar',
      saveAndActivate: 'Salvar e ativar',
      cancel: 'Cancelar',
      nameRequired: 'Informe um nome para o Game Mode.',
      saved: (name) => `Game Mode "${name}" salvo.`,
      deleted: (name) => `Game Mode "${name}" excluído.`,
      imported: (count) =>
        `${count} ${count === 1 ? 'Game Mode importado' : 'Game Modes importados'}.`,
      activatedDevice: (name, count) =>
        `Game Mode "${name}" ativado e gravado no teclado (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      activatedPreview: (name, count) =>
        `Game Mode "${name}" ativado no preview (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      deactivatedDevice: (name, count) =>
        `Game Mode "${name}" desativado. Layout padrão restaurado no teclado (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      deactivatedPreview: (name, count) =>
        `Game Mode "${name}" desativado. Layout padrão restaurado (${count} ${count === 1 ? 'tecla' : 'teclas'}).`,
      invalidFileFormat:
        'Este arquivo não é um export de Game Mode do RawKey (use o Importar da barra superior para keymaps .json/.vil).',
      unsupportedFileVersion: 'Versão de arquivo de Game Mode não suportada.',
      emptyImportFile: 'O arquivo de Game Mode não contém nenhum modo.',
      invalidModeEntry: (index) => `Game Mode na posição ${index} é inválido.`,
      missingModeName: (index) => `Game Mode na posição ${index} precisa de um nome.`,
      invalidModeOverrides: (name) => `Overrides inválidos no Game Mode "${name}".`,
      invalidOverrideEntry: (name, cell) =>
        `Posição inválida "${cell}" no Game Mode "${name}".`,
      unknownOverrideKeycode: (name, keycode) =>
        `Keycode desconhecido "${keycode}" no Game Mode "${name}".`,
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
      gameModeFileInDefaultImport:
        'This is a Game Mode file. Use the Import button inside the Game Mode menu.',
    },
    gameMode: {
      buttonLabel: 'Game Mode',
      restoreShort: 'Default',
      menuTitle: 'Game Mode',
      menuSubtitle:
        'Profiles stored locally in your browser. Activate in 1 click without spending firmware layers.',
      close: 'Close',
      newBlank: 'New mode',
      newFpsPreset: 'FPS Preset (Left Hand)',
      exportAll: 'Export modes',
      exportOne: 'Export this mode',
      importModes: 'Import modes',
      activeBadge: 'Active',
      activeBannerTitle: (name) => `Active mode: ${name}`,
      activeBannerHint: 'Your normal layout is backed up for 1-click restore.',
      deactivate: 'Restore default',
      reapply: 'Reapply mode',
      activate: 'Activate',
      edit: 'Edit',
      duplicate: 'Duplicate',
      delete: 'Delete',
      lockWinBadge: 'Win locked',
      changedKeys: (count) => `${count} ${count === 1 ? 'key changed' : 'keys changed'}`,
      emptyTitle: 'No Game Modes yet',
      emptyBody:
        'Create a profile for your favorite game, customize keys in 2.5D/3D, and activate it in 1 click before playing.',
      driftNotice:
        'The connected keyboard differs from the active Game Mode (changed outside RawKey). You can reapply the mode or restore default.',
      editingLabel: 'Editing Game Mode',
      namePlaceholder: 'Game name (e.g. Valorant, CS2)',
      lockWinLabel: 'Lock Win key',
      draftHint: 'Local draft — nothing is written to the keyboard until you activate.',
      resetKey: 'Reset key',
      save: 'Save',
      saveAndActivate: 'Save & activate',
      cancel: 'Cancel',
      nameRequired: 'Please enter a name for the Game Mode.',
      saved: (name) => `Game Mode "${name}" saved.`,
      deleted: (name) => `Game Mode "${name}" deleted.`,
      imported: (count) =>
        `${count} ${count === 1 ? 'Game Mode imported' : 'Game Modes imported'}.`,
      activatedDevice: (name, count) =>
        `Game Mode "${name}" activated and written to keyboard (${count} ${count === 1 ? 'key' : 'keys'}).`,
      activatedPreview: (name, count) =>
        `Game Mode "${name}" activated in preview (${count} ${count === 1 ? 'key' : 'keys'}).`,
      deactivatedDevice: (name, count) =>
        `Game Mode "${name}" deactivated. Default layout restored on keyboard (${count} ${count === 1 ? 'key' : 'keys'}).`,
      deactivatedPreview: (name, count) =>
        `Game Mode "${name}" deactivated. Default layout restored (${count} ${count === 1 ? 'key' : 'keys'}).`,
      invalidFileFormat:
        'This file is not a RawKey Game Mode export (use the Top Bar Import for .json/.vil keymaps).',
      unsupportedFileVersion: 'Unsupported Game Mode file version.',
      emptyImportFile: 'The Game Mode file contains no modes.',
      invalidModeEntry: (index) => `Game Mode at index ${index} is invalid.`,
      missingModeName: (index) => `Game Mode at index ${index} requires a name.`,
      invalidModeOverrides: (name) => `Invalid overrides in Game Mode "${name}".`,
      invalidOverrideEntry: (name, cell) =>
        `Invalid position "${cell}" in Game Mode "${name}".`,
      unknownOverrideKeycode: (name, keycode) =>
        `Unknown keycode "${keycode}" in Game Mode "${name}".`,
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
