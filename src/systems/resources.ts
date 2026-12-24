import type { GameState, ResourceId } from '../types'

export function canAfford(state: GameState, cost: Partial<Record<ResourceId, number>>): boolean {
  for (const [rid, amount] of Object.entries(cost) as [ResourceId, number][]) {
    if ((state.resources[rid] ?? 0) < amount) return false
  }
  return true
}

export function spendResources(state: GameState, cost: Partial<Record<ResourceId, number>>): GameState {
  const newResources = { ...state.resources }
  for (const [rid, amount] of Object.entries(cost) as [ResourceId, number][]) {
    newResources[rid] = Math.max(0, (newResources[rid] ?? 0) - amount)
  }
  return { ...state, resources: newResources }
}

export function addResources(state: GameState, gains: Partial<Record<ResourceId, number>>): GameState {
  const newResources = { ...state.resources }
  for (const [rid, amount] of Object.entries(gains) as [ResourceId, number][]) {
    const cap = state.resourceCaps[rid] ?? Infinity
    newResources[rid] = Math.min(cap, (newResources[rid] ?? 0) + amount)
  }
  return { ...state, resources: newResources }
}
