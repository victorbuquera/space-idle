import type { GameState, Ship, ShipType } from '../types'
import { canAfford, spendResources } from './resources'

const SHIP_COSTS: Record<ShipType, { components: number; metal?: number }> = {
  miner:    { components: 10, metal: 20 },
  explorer: { components: 15, metal: 30 },
  freighter: { components: 20, metal: 40 },
}

const SHIP_ATTRIBUTES: Record<ShipType, Record<string, number>> = {
  miner:     { miningBonus: 1.1, speed: 1, capacity: 50 },
  explorer:  { miningBonus: 1.0, speed: 2, capacity: 20 },
  freighter: { miningBonus: 1.0, speed: 0.8, capacity: 150 },
}

export function canBuildShip(state: GameState, type: ShipType): boolean {
  const cost = SHIP_COSTS[type]
  if (state.resources.ships >= state.resourceCaps.ships) return false
  return canAfford(state, cost)
}

export function buildShip(state: GameState, type: ShipType): GameState {
  if (!canBuildShip(state, type)) return state

  const ship: Ship = {
    id: `ship_${type}_${Date.now()}`,
    type,
    attributes: { ...SHIP_ATTRIBUTES[type] },
    traits: [],
    upgradeIds: [],
  }

  let newState = spendResources(state, SHIP_COSTS[type])
  newState = {
    ...newState,
    resources: { ...newState.resources, ships: newState.resources.ships + 1 },
    ships: [...newState.ships, ship],
  }

  return newState
}

export { SHIP_COSTS, SHIP_ATTRIBUTES }
