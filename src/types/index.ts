export type ResourceId = 'ore' | 'metal' | 'components' | 'ships' | 'energy'

export type SectorType = 'asteroid' | 'planet' | 'nebula' | 'anomaly'
export type SectorStatus = 'hidden' | 'visible' | 'unlocked'

export type ShipType = 'miner' | 'explorer' | 'freighter'

export type EventType =
  | 'discovery'
  | 'trade'
  | 'anomaly_boost'
  | 'meteor_strike'
  | 'energy_surge'
  | 'resource_decay'
  | 'ancient_artifact'
  | 'wormhole'
  | 'alien_contact'
  | 'supernova'

export type EventCategory = 'common' | 'negative' | 'rare'

export type EffectType =
  | 'production_multiplier'
  | 'resource_cap_increase'
  | 'unlock_sector'
  | 'reveal_sectors'
  | 'research_speed'
  | 'travel_speed'

export interface Effect {
  type: EffectType
  target?: string
  value: number
}

export interface ResourceDeposit {
  resourceId: ResourceId
  baseRate: number
}

export interface SectorUnlockCost {
  ships?: { type: ShipType; quantity: number }
  shipUpgrades?: { upgradeId: string }[]
  resources?: Partial<Record<ResourceId, number>>
}

export interface Sector {
  id: string
  position: { x: number; y: number }
  status: SectorStatus
  type: SectorType
  deposits: ResourceDeposit[]
  buildingIds: string[]
  unlockCost: SectorUnlockCost
}

export interface Ship {
  id: string
  type: ShipType
  attributes: Record<string, number>
  traits: string[]
  upgradeIds: string[]
}

export interface ShipUpgrade {
  id: string
  name: string
  description: string
  cost: Partial<Record<ResourceId, number>>
  effects: Effect[]
}

export interface BuildingDefinition {
  id: string
  name: string
  description: string
  input: Partial<Record<ResourceId, number>>
  output: Partial<Record<ResourceId, number>>
  energyCost: number
  baseCost: Partial<Record<ResourceId, number>>
}

export interface Building {
  id: string
  definitionId: string
  sectorId: string
  level: number
  active: boolean
}

export interface ResearchNode {
  id: string
  name: string
  description: string
  category: 'mining' | 'engineering' | 'propulsion' | 'energy' | 'exploration'
  cost: Partial<Record<ResourceId, number>>
  duration: number
  effects: Effect[]
  requires: string[]
  status: 'locked' | 'available' | 'in_progress' | 'completed'
  progressSeconds: number
}

export interface EventChoice {
  id: string
  label: string
  effect: Effect[]
}

export interface PendingEvent {
  id: string
  type: EventType
  category: EventCategory
  sectorId: string
  timestamp: number
  title: string
  description: string
  choices?: EventChoice[]
  resolved: boolean
}

export interface GameState {
  resources: Record<ResourceId, number>
  resourceCaps: Record<ResourceId, number>
  sectors: Sector[]
  buildings: Building[]
  research: ResearchNode[]
  ships: Ship[]
  events: PendingEvent[]
  activeResearchId: string | null
  selectedSectorId: string | null
  activeTab: 'production' | 'research' | 'ships' | 'events'
  lastSave: number
  startTime: number
}
