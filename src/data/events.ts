import type { EventType, EventCategory } from '../types'

export interface EventDefinition {
  type: EventType
  category: EventCategory
  weight: number
  titleFn: () => string
  descriptionFn: () => string
  hasChoice: boolean
}

export const EVENT_DEFINITIONS: EventDefinition[] = [
  // Common (weight sum ~60)
  {
    type: 'discovery',
    category: 'common',
    weight: 25,
    titleFn: () => 'Depósito Descoberto',
    descriptionFn: () => 'Sensores detectaram um rico depósito mineral no setor. Extração aumentada por 1 hora.',
    hasChoice: false,
  },
  {
    type: 'trade',
    category: 'common',
    weight: 20,
    titleFn: () => 'Oferta Comercial',
    descriptionFn: () => 'Uma sonda mercante passou pelo setor. Aceitar a troca?',
    hasChoice: true,
  },
  {
    type: 'anomaly_boost',
    category: 'common',
    weight: 15,
    titleFn: () => 'Anomalia Energética',
    descriptionFn: () => 'Uma anomalia espacial duplicou a produção do setor por 2 horas.',
    hasChoice: false,
  },

  // Negative (weight sum ~25)
  {
    type: 'meteor_strike',
    category: 'negative',
    weight: 10,
    titleFn: () => 'Impacto de Meteoro',
    descriptionFn: () => 'Um meteoro atingiu o setor e danificou um edifício. Reparos necessários.',
    hasChoice: true,
  },
  {
    type: 'energy_surge',
    category: 'negative',
    weight: 8,
    titleFn: () => 'Sobrecarga de Energia',
    descriptionFn: () => 'Uma tempestade solar sobrecarregou os reatores. Sem energia por 30 minutos.',
    hasChoice: false,
  },
  {
    type: 'resource_decay',
    category: 'negative',
    weight: 7,
    titleFn: () => 'Deterioração de Recursos',
    descriptionFn: () => 'Instabilidade gravitacional causou perda de 10% dos recursos acumulados offline.',
    hasChoice: false,
  },

  // Rare (weight sum ~5)
  {
    type: 'ancient_artifact',
    category: 'rare',
    weight: 2,
    titleFn: () => 'Artefato Antigo',
    descriptionFn: () => 'Ruínas de uma civilização antiga revelaram tecnologia desconhecida. Uma pesquisa exclusiva foi desbloqueada.',
    hasChoice: false,
  },
  {
    type: 'wormhole',
    category: 'rare',
    weight: 1,
    titleFn: () => 'Buraco de Minhoca',
    descriptionFn: () => 'Um buraco de minhoca estável foi detectado, conectando dois setores distantes instantaneamente.',
    hasChoice: true,
  },
  {
    type: 'alien_contact',
    category: 'rare',
    weight: 1,
    titleFn: () => 'Contato Alienígena',
    descriptionFn: () => 'Sinais de uma civilização desconhecida foram captados. Responder?',
    hasChoice: true,
  },
  {
    type: 'supernova',
    category: 'rare',
    weight: 1,
    titleFn: () => 'Supernova',
    descriptionFn: () => 'Uma estrela próxima entrou em colapso. O setor foi destruído, mas liberou recursos massivos.',
    hasChoice: false,
  },
]

export const TOTAL_WEIGHT = EVENT_DEFINITIONS.reduce((sum, e) => sum + e.weight, 0)

export function pickRandomEvent(): EventDefinition {
  let roll = Math.random() * TOTAL_WEIGHT
  for (const def of EVENT_DEFINITIONS) {
    roll -= def.weight
    if (roll <= 0) return def
  }
  return EVENT_DEFINITIONS[0]!
}
