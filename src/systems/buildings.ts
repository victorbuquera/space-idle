import type { GameState } from '../types'
import { BUILDING_DEFINITIONS } from '../data/buildings'
import { canAfford, spendResources } from './resources'

export function buildBuilding(state: GameState, definitionId: string, sectorId: string): GameState {
  const def = BUILDING_DEFINITIONS[definitionId]
  if (!def) return state
  if (!canAfford(state, def.baseCost)) return state

  const sector = state.sectors.find(s => s.id === sectorId)
  if (!sector || sector.status !== 'unlocked') return state

  const buildingId = `bld_${definitionId}_${Date.now()}`

  const newBuilding = {
    id: buildingId,
    definitionId,
    sectorId,
    level: 1,
    active: true,
  }

  const newSectors = state.sectors.map(s =>
    s.id === sectorId ? { ...s, buildingIds: [...s.buildingIds, buildingId] } : s
  )

  let newState = spendResources(state, def.baseCost)
  newState = {
    ...newState,
    buildings: [...newState.buildings, newBuilding],
    sectors: newSectors,
  }

  return newState
}

export function toggleBuilding(state: GameState, buildingId: string): GameState {
  return {
    ...state,
    buildings: state.buildings.map(b =>
      b.id === buildingId ? { ...b, active: !b.active } : b
    ),
  }
}

export function getTotalEnergy(state: GameState): { produced: number; consumed: number } {
  let produced = 0
  let consumed = 0
  for (const building of state.buildings) {
    if (!building.active) continue
    const def = BUILDING_DEFINITIONS[building.definitionId]
    if (!def) continue
    produced += def.output['energy'] ?? 0
    consumed += def.energyCost
  }
  return { produced, consumed }
}
