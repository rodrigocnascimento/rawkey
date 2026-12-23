import { useEffect } from 'react'
import { browserCodeToKeycode, isTypingTarget } from '../../lib/input/browser-keys.ts'
import { useGameMode } from '../../store/game-mode.ts'
import { useStudio } from '../../store/studio.ts'

/** Maps the computer keyboard onto the active layer and releases stuck keys. */
export function KeyboardInput() {
  const setPressedKeycode = useStudio((state) => state.setPressedKeycode)
  const clearPressed = useStudio((state) => state.clearPressed)
  const setLayer = useStudio((state) => state.setLayer)
  const assignKey = useStudio((state) => state.assignKey)

  useEffect(() => {
    const held = new Set<string>()

    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || isTypingTarget(event.target)) return
      if (event.altKey && /^Digit[1-8]$/.test(event.code)) {
        setLayer(Number(event.code.slice(5)) - 1)
        event.preventDefault()
        return
      }
      const keycode = browserCodeToKeycode(event.code)
      if (keycode === null) return
      held.add(event.code)
      if (useStudio.getState().listening) {
        const gameState = useGameMode.getState()
        const studioState = useStudio.getState()
        if (gameState.draft && studioState.selected) {
          gameState.setDraftKey(
            studioState.activeLayer,
            studioState.selected.row,
            studioState.selected.col,
            keycode,
          )
        } else {
          void assignKey(keycode)
        }
        useStudio.setState({ listening: false })
      }
      setPressedKeycode(keycode, true)
    }

    function onKeyUp(event: KeyboardEvent) {
      if (!held.delete(event.code)) return
      const keycode = browserCodeToKeycode(event.code)
      if (keycode !== null) setPressedKeycode(keycode, false)
    }

    function releaseAll() {
      held.clear()
      clearPressed()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', releaseAll)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', releaseAll)
      releaseAll()
    }
  }, [assignKey, clearPressed, setLayer, setPressedKeycode])

  return null
}
