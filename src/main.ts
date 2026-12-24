import { createInitialState, getState, setState } from './engine/state'
import { loadGame, saveGame } from './engine/save'
import { calculateOfflineProgress } from './engine/offline'
import { startLoop } from './engine/loop'
import { initMap, renderMap } from './ui/map'
import { initPanel, renderPanel, renderSectorDetail } from './ui/panel'
import { showOfflineReport } from './ui/offline-report'
import { unlockSector } from './systems/sectors'
import { updateState } from './engine/state'

function formatSaveTime(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000)
  if (diff < 5) return 'Salvo agora'
  if (diff < 60) return `Salvo há ${diff}s`
  return `Salvo há ${Math.floor(diff / 60)}min`
}

function render(): void {
  const state = getState()
  renderMap(state)
  renderPanel(state)

  const saveInfo = document.getElementById('save-info')!
  saveInfo.textContent = formatSaveTime(state.lastSave)
}

function handleSectorClick(sectorId: string): void {
  const state = getState()
  const sector = state.sectors.find(s => s.id === sectorId)
  if (!sector) return

  if (sector.status === 'visible') {
    updateState(s => unlockSector(s, sectorId))
  } else {
    renderSectorDetail(state, sectorId)
  }
}

function init(): void {
  // Load or create state
  const saved = loadGame()
  let state = saved ?? createInitialState()

  // Calculate offline progress
  if (saved) {
    const { state: newState, result } = calculateOfflineProgress(state)
    setState(newState)

    showOfflineReport(result, () => {
      startGameLoop()
    })
  } else {
    setState(state)
    startGameLoop()
  }

  // Init UI
  initMap(handleSectorClick)
  initPanel()

  // Initial render
  render()
}

function startGameLoop(): void {
  startLoop(() => {
    render()
  })

  // Save on page unload
  window.addEventListener('beforeunload', () => {
    saveGame(getState())
  })
}

init()
