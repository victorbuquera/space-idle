import type { GameState, Sector } from '../types'
import { canAfford, spendResources } from './resources'
import { GRID_COLS, GRID_ROWS } from '../data/sectors'

function getAdjacentPositions(x: number, y: number) {
  return [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 },
  ].filter(p => p.x >= 0 && p.x < GRID_COLS && p.y >= 0 && p.y < GRID_ROWS)
}

export function revealAdjacent(state: GameState, sectorId: string): GameState {
  const sector = state.sectors.find(s => s.id === sectorId)
  if (!sector) return state

  const adjacentPositions = getAdjacentPositions(sector.position.x, sector.position.y)

  const newSectors = state.sectors.map(s => {
    if (s.status !== 'hidden') return s
    const isAdjacent = adjacentPositions.some(p => p.x === s.position.x && p.y === s.position.y)
    return isAdjacent ? { ...s, status: 'visible' as const } : s
  })

  return { ...state, sectors: newSectors }
}

export function canUnlockSector(state: GameState, sector: Sector): boolean {
  const cost = sector.unlockCost
  if (cost.resources && !canAfford(state, cost.resources)) return false
  if (cost.ships) {
    const shipCount = state.ships.filter(s => s.type === cost.ships!.type).length
    if (shipCount < cost.ships.quantity) return false
  }
  return true
}

export function unlockSector(state: GameState, sectorId: string): GameState {
  const sector = state.sectors.find(s => s.id === sectorId)
  if (!sector || sector.status !== 'visible') return state
  if (!canUnlockSector(state, sector)) return state

  let newState = state
  if (sector.unlockCost.resources) {
    newState = spendResources(newState, sector.unlockCost.resources)
  }

  newState = {
    ...newState,
    sectors: newState.sectors.map(s =>
      s.id === sectorId ? { ...s, status: 'unlocked' as const } : s
    ),
  }

  return revealAdjacent(newState, sectorId)
}
