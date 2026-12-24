import type { GameState, PendingEvent } from '../types'
import { addResources, spendResources } from './resources'

export function resolveEvent(state: GameState, eventId: string, choiceId?: string): GameState {
  const event = state.events.find(e => e.id === eventId)
  if (!event || event.resolved) return state

  let newState = { ...state }

  // Apply automatic effects based on event type
  switch (event.type) {
    case 'discovery':
      newState = addResources(newState, { ore: 100, metal: 20 })
      break
    case 'anomaly_boost':
      newState = addResources(newState, { energy: 50 })
      break
    case 'resource_decay':
      newState = applyResourceDecay(newState)
      break
    case 'ancient_artifact':
      // Unlock first locked research
      newState = unlockArtifactResearch(newState)
      break
    case 'supernova':
      newState = addResources(newState, { ore: 500, metal: 150, energy: 200 })
      break
  }

  // Apply choice effects
  if (choiceId && event.choices) {
    const choice = event.choices.find(c => c.id === choiceId)
    if (choice) {
      newState = applyChoiceEffect(newState, event.type, choiceId)
    }
  }

  newState = {
    ...newState,
    events: newState.events.map(e =>
      e.id === eventId ? { ...e, resolved: true } : e
    ),
  }

  return newState
}

function applyResourceDecay(state: GameState): GameState {
  const newResources = { ...state.resources }
  newResources.ore = Math.floor(newResources.ore * 0.9)
  newResources.metal = Math.floor(newResources.metal * 0.9)
  return { ...state, resources: newResources }
}

function unlockArtifactResearch(state: GameState): GameState {
  const firstLocked = state.research.find(n => n.status === 'locked')
  if (!firstLocked) return state
  return {
    ...state,
    research: state.research.map(n =>
      n.id === firstLocked.id ? { ...n, status: 'available' as const } : n
    ),
  }
}

function applyChoiceEffect(state: GameState, eventType: string, choiceId: string): GameState {
  if (eventType === 'trade' && choiceId === 'accept') {
    let s = addResources(state, { metal: 50 })
    s = spendResources(s, { ore: 100 })
    return s
  }
  if (eventType === 'meteor_strike' && choiceId === 'repair') {
    return spendResources(state, { metal: 30 })
  }
  if (eventType === 'wormhole' && choiceId === 'enter') {
    return addResources(state, { components: 50 })
  }
  return state
}

export function dismissResolvedEvents(state: GameState): GameState {
  return {
    ...state,
    events: state.events.filter(e => !e.resolved),
  }
}

export function getUnresolvedEvents(state: GameState): PendingEvent[] {
  return state.events.filter(e => !e.resolved)
}
