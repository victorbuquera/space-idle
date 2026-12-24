import type { ResourceId } from '../types'

export interface ResourceDefinition {
  id: ResourceId
  name: string
  icon: string
  baseCap: number
  color: string
}

export const RESOURCES: Record<ResourceId, ResourceDefinition> = {
  ore:        { id: 'ore',        name: 'Minério',     icon: '⬡', baseCap: 500,   color: '#8b949e' },
  metal:      { id: 'metal',      name: 'Metal',       icon: '◈', baseCap: 300,   color: '#58a6ff' },
  components: { id: 'components', name: 'Componentes', icon: '⚙', baseCap: 200,   color: '#3fb950' },
  ships:      { id: 'ships',      name: 'Naves',       icon: '▲', baseCap: 10,    color: '#bc8cff' },
  energy:     { id: 'energy',     name: 'Energia',     icon: '◉', baseCap: 100,   color: '#d29922' },
}

export const RESOURCE_IDS: ResourceId[] = ['ore', 'metal', 'components', 'ships', 'energy']
