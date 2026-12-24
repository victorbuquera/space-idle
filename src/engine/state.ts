import type { GameState, ResourceId } from '../types'
import { RESEARCH_DEFINITIONS } from '../data/research'
import { generateSectors } from '../data/sectors'

let _state: GameState

export function createInitialState(): GameState {
  const resources: Record<ResourceId, number> = {
    ore: 50,
    metal: 0,
    components: 0,
    ships: 0,
    energy: 20,
  }

  const resourceCaps: Record<ResourceId, number> = {
    ore: 500,
    metal: 300,
    components: 200,
    ships: 10,
    energy: 100,
  }

  const research = RESEARCH_DEFINITIONS.map(def => ({
    ...def,
    status: (def.requires.length === 0 ? 'available' : 'locked') as 'available' | 'locked',
    progressSeconds: 0,
  }))

  return {
    resources,
    resourceCaps,
    sectors: generateSectors(),
    buildings: [],
    research,
    ships: [],
    events: [],
    activeResearchId: null,
    selectedSectorId: null,
    activeTab: 'production',
    lastSave: Date.now(),
    startTime: Date.now(),
  }
}

export function getState(): GameState {
  return _state
}

export function setState(state: GameState): void {
  _state = state
}

export function updateState(updater: (s: GameState) => GameState): void {
  _state = updater(_state)
}
