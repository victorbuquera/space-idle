import type { GameState, ResourceId } from '../types'
import { BUILDING_DEFINITIONS } from '../data/buildings'

export interface ProductionRates {
  perSecond: Partial<Record<ResourceId, number>>
  energyProduced: number
  energyConsumed: number
}

export function getProductionRates(state: GameState): ProductionRates {
  const perSecond: Partial<Record<ResourceId, number>> = {}
  let energyProduced = 0
  let energyConsumed = 0

  for (const building of state.buildings) {
    if (!building.active) continue
    const def = BUILDING_DEFINITIONS[building.definitionId]
    if (!def) continue

    for (const [rid, rate] of Object.entries(def.output) as [ResourceId, number][]) {
      if (rid === 'energy') {
        energyProduced += rate
      } else {
        perSecond[rid] = (perSecond[rid] ?? 0) + rate
      }
    }
    energyConsumed += def.energyCost
  }

  return { perSecond, energyProduced, energyConsumed }
}

export function applyTick(state: GameState, deltaSeconds: number): GameState {
  const { perSecond, energyProduced, energyConsumed } = getProductionRates(state)

  const hasEnergy = energyProduced >= energyConsumed
  const newResources = { ...state.resources }

  // Energy balance
  newResources.energy = Math.min(
    state.resourceCaps.energy,
    Math.max(0, newResources.energy + (energyProduced - energyConsumed) * deltaSeconds)
  )

  if (hasEnergy) {
    for (const [rid, rate] of Object.entries(perSecond) as [ResourceId, number][]) {
      const cap = state.resourceCaps[rid] ?? Infinity
      newResources[rid] = Math.min(cap, (newResources[rid] ?? 0) + rate * deltaSeconds)
    }
  }

  // Tick active research
  let newResearch = state.research
  let activeResearchId = state.activeResearchId
  if (activeResearchId) {
    newResearch = state.research.map(node => {
      if (node.id !== activeResearchId) return node
      const newProgress = node.progressSeconds + deltaSeconds
      if (newProgress >= node.duration) {
        activeResearchId = null
        return { ...node, progressSeconds: node.duration, status: 'completed' as const }
      }
      return { ...node, progressSeconds: newProgress }
    })

    // Unlock newly available research after completion
    if (!activeResearchId) {
      const completedIds = new Set(newResearch.filter(n => n.status === 'completed').map(n => n.id))
      newResearch = newResearch.map(node => {
        if (node.status !== 'locked') return node
        if (node.requires.every(req => completedIds.has(req))) {
          return { ...node, status: 'available' as const }
        }
        return node
      })
    }
  }

  return {
    ...state,
    resources: newResources,
    research: newResearch,
    activeResearchId,
  }
}
