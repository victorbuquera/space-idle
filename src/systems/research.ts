import type { GameState } from '../types'
import { canAfford, spendResources } from './resources'

export function startResearch(state: GameState, nodeId: string): GameState {
  if (state.activeResearchId) return state

  const node = state.research.find(n => n.id === nodeId)
  if (!node || node.status !== 'available') return state
  if (!canAfford(state, node.cost)) return state

  let newState = spendResources(state, node.cost)
  newState = {
    ...newState,
    activeResearchId: nodeId,
    research: newState.research.map(n =>
      n.id === nodeId ? { ...n, status: 'in_progress' as const } : n
    ),
  }

  return newState
}

export function cancelResearch(state: GameState): GameState {
  if (!state.activeResearchId) return state

  return {
    ...state,
    activeResearchId: null,
    research: state.research.map(n =>
      n.id === state.activeResearchId
        ? { ...n, status: 'available' as const, progressSeconds: 0 }
        : n
    ),
  }
}
