import type { GameState, PendingEvent } from '../types'
import { applyTick } from './production'
import { pickRandomEvent } from '../data/events'

const MAX_OFFLINE_SECONDS = 86400 // 24h cap
const EVENT_INTERVAL_SECONDS = 1800 // 1 event per 30 min offline

export interface OfflineResult {
  deltaSeconds: number
  resourcesGained: Partial<Record<string, number>>
  eventsGenerated: PendingEvent[]
}

export function calculateOfflineProgress(state: GameState): { state: GameState; result: OfflineResult } {
  const now = Date.now()
  const rawDelta = Math.floor((now - state.lastSave) / 1000)
  const deltaSeconds = Math.min(rawDelta, MAX_OFFLINE_SECONDS)

  if (deltaSeconds < 10) {
    return { state, result: { deltaSeconds: 0, resourcesGained: {}, eventsGenerated: [] } }
  }

  const resourcesBefore = { ...state.resources }

  // Apply production in one batch (simplified — no per-tick granularity needed offline)
  let newState = applyTick(state, deltaSeconds)

  // Calculate what was gained
  const resourcesGained: Partial<Record<string, number>> = {}
  for (const [rid, val] of Object.entries(newState.resources)) {
    const gained = val - (resourcesBefore[rid as keyof typeof resourcesBefore] ?? 0)
    if (gained > 0) resourcesGained[rid] = gained
  }

  // Generate offline events proportional to time
  const eventCount = Math.floor(deltaSeconds / EVENT_INTERVAL_SECONDS)
  const eventsGenerated: PendingEvent[] = []

  const unlockedSectors = newState.sectors.filter(s => s.status === 'unlocked')
  if (unlockedSectors.length > 0) {
    for (let i = 0; i < eventCount; i++) {
      const def = pickRandomEvent()
      const sector = unlockedSectors[Math.floor(Math.random() * unlockedSectors.length)]!
      const event: PendingEvent = {
        id: `evt_${Date.now()}_${i}`,
        type: def.type,
        category: def.category,
        sectorId: sector.id,
        timestamp: state.lastSave + (i + 1) * EVENT_INTERVAL_SECONDS * 1000,
        title: def.titleFn(),
        description: def.descriptionFn(),
        choices: def.hasChoice ? buildChoices(def.type) : undefined,
        resolved: false,
      }
      eventsGenerated.push(event)
    }
  }

  newState = {
    ...newState,
    events: [...newState.events, ...eventsGenerated],
    lastSave: now,
  }

  return { state: newState, result: { deltaSeconds, resourcesGained, eventsGenerated } }
}

function buildChoices(type: string) {
  switch (type) {
    case 'trade':
      return [
        { id: 'accept', label: 'Aceitar troca (+50 metal, -100 minério)', effect: [{ type: 'production_multiplier' as const, target: 'trade_accept', value: 1 }] },
        { id: 'decline', label: 'Recusar', effect: [] },
      ]
    case 'meteor_strike':
      return [
        { id: 'repair', label: 'Reparar imediatamente (-30 metal)', effect: [{ type: 'production_multiplier' as const, target: 'repair', value: 1 }] },
        { id: 'ignore', label: 'Ignorar (edifício inativo)', effect: [] },
      ]
    case 'wormhole':
      return [
        { id: 'enter', label: 'Explorar o buraco de minhoca', effect: [{ type: 'reveal_sectors' as const, target: 'wormhole', value: 1 }] },
        { id: 'ignore', label: 'Ignorar', effect: [] },
      ]
    case 'alien_contact':
      return [
        { id: 'respond', label: 'Responder ao sinal', effect: [{ type: 'production_multiplier' as const, target: 'alien', value: 1 }] },
        { id: 'ignore', label: 'Manter silêncio', effect: [] },
      ]
    default:
      return undefined
  }
}
