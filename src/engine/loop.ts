import { getState, setState } from './state'
import { applyTick } from './production'
import { saveGame } from './save'

const TICK_INTERVAL_MS = 1000
const AUTOSAVE_INTERVAL_MS = 30000

let lastTick = Date.now()
let lastSave = Date.now()
let tickIntervalId: ReturnType<typeof setInterval> | null = null
let onTickCallback: (() => void) | null = null

export function startLoop(onTick: () => void): void {
  onTickCallback = onTick
  lastTick = Date.now()
  lastSave = Date.now()

  tickIntervalId = setInterval(() => {
    const now = Date.now()
    const deltaSeconds = (now - lastTick) / 1000
    lastTick = now

    setState(applyTick(getState(), deltaSeconds))

    if (now - lastSave >= AUTOSAVE_INTERVAL_MS) {
      saveGame(getState())
      lastSave = now
    }

    onTickCallback?.()
  }, TICK_INTERVAL_MS)
}

export function stopLoop(): void {
  if (tickIntervalId !== null) {
    clearInterval(tickIntervalId)
    tickIntervalId = null
  }
}
