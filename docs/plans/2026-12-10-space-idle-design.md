# Space Idle — Design Document
**Data:** 2026-12-10

---

## Visão Geral

Jogo idle de exploração espacial com cadeia de produção de recursos e mapa de setores navegável. O jogador expande progressivamente da nave de origem para novos setores da galáxia, construindo edifícios, pesquisando tecnologias e gerenciando naves.

**Plataforma:** Web + Desktop (TypeScript puro). Mobile no roadmap.
**Escopo v1:** 5 recursos, cadeia de produção simples, mapa ~30 setores, eventos offline, ~15-20 nós de pesquisa.

---

## Arquitetura

**Padrão:** Estado central imutável + event-driven.

- `GameState` — objeto TypeScript puro, serializado como JSON para save/load
- Loop de jogo via `setInterval` a cada 1s, calcula delta time e aplica produção
- Offline progress: ao abrir o jogo, calcula `Date.now() - lastSave`, limitado a 86400s (24h)

```typescript
interface GameState {
  resources: Record<ResourceId, number>
  sectors: Sector[]
  buildings: Building[]
  research: ResearchNode[]
  ships: Ship[]
  events: PendingEvent[]
  lastSave: number
}
```

---

## Recursos e Cadeia de Produção

5 recursos com cadeia linear:

```
Minério → Metal → Componentes → Naves
Energia (gerada por reatores, consumida por todos os edifícios)
```

| Recurso | Fonte | Consumido por |
|---------|-------|---------------|
| Minério | Asteroides/Planetas | Fundições |
| Metal | Fundições | Fábricas |
| Componentes | Fábricas | Estaleiros |
| Naves | Estaleiros | Exploração de setores |
| Energia | Reatores | Todos os edifícios |

Cada edifício tem: `input`, `output`, `rate` (por segundo), `energyCost`.

---

## Naves

Naves são extensíveis desde o início para suportar tipos futuros com atributos e características distintas:

```typescript
interface Ship {
  id: string
  type: ShipType        // mineradora, explorador, cargueiro...
  attributes: Record<string, number>  // velocidade, capacidade, eficiência...
  traits: string[]      // tags para habilidades especiais futuras
}
```

---

## Mapa e Exploração

Grid 2D de setores (6x5 = 30 setores).

```typescript
interface Sector {
  id: string
  position: { x: number, y: number }
  status: 'hidden' | 'visible' | 'unlocked'
  type: 'asteroid' | 'planet' | 'nebula' | 'anomaly'
  resources: ResourceDeposit[]
  buildings: BuildingId[]
}
```

- Começa com 1 setor desbloqueado (origem)
- Setores adjacentes ficam **visíveis** (nome + tipo revelados)
- Desbloquear custa Naves, upgrades de naves ou recursos (definido por setor)

```typescript
interface SectorUnlockCost {
  ships?: { type: ShipType, quantity: number }
  shipUpgrades?: { upgradeId: string }[]
  resources?: Partial<Record<ResourceId, number>>
}
```

Tipos de setor e recursos predominantes:
- **Asteroide** — alto Minério
- **Planeta** — Minério + Metal
- **Nebulosa** — alta Energia
- **Anomalia** — recursos raros, eventos especiais

---

## Eventos Offline

Ao voltar ao jogo, o jogador vê tela de relatório offline:
1. Recursos acumulados nas X horas ausentes
2. Eventos pendentes para resolver em ordem

```typescript
interface PendingEvent {
  id: string
  type: EventType
  sectorId: string
  timestamp: number
  choices?: EventChoice[]
  resolved: boolean
}

type EventType =
  // Comuns (55-60%)
  | 'discovery'        // depósito rico encontrado
  | 'trade'            // oferta de troca de recursos
  | 'anomaly_boost'    // produção multiplicada por X horas

  // Negativos (20-25%)
  | 'meteor_strike'    // destrói edifício em um setor
  | 'energy_surge'     // reatores offline por X horas
  | 'resource_decay'   // perde % dos recursos acumulados offline

  // Raros (2-5%)
  | 'ancient_artifact' // desbloqueia tech exclusiva permanente
  | 'wormhole'         // conecta 2 setores distantes instantaneamente
  | 'alien_contact'    // inicia arco de diplomacia (feature futura)
  | 'supernova'        // destrói setor mas libera recursos massivos
```

Eventos com `choices` pausam o relatório até o jogador decidir. Eventos sem escolha passam automaticamente.

---

## Árvore de Tecnologia

~15-20 nós, 3-4 camadas de profundidade.

```typescript
interface ResearchNode {
  id: string
  name: string
  cost: Partial<Record<ResourceId, number>>
  duration: number
  unlocks: Effect[]
  requires: string[]
}
```

| Categoria | Exemplos |
|-----------|---------|
| **Mineração** | +produção de Minério, novos tipos de depósito |
| **Engenharia** | +eficiência de fundições e fábricas |
| **Propulsão** | viagem entre setores mais rápida |
| **Energia** | reatores mais eficientes, nova fonte de energia |
| **Exploração** | revela setores ocultos, +range de visibilidade |

---

## Interface (UI)

Layout híbrido — mapa + painel lateral:

```
┌─────────────────────────┬──────────────────┐
│                         │  RECURSOS        │
│      MAPA DE SETORES    │  Minério: 1.2k   │
│         (grid 2D)       │  Metal: 340      │
│                         │  Energia: 85/100 │
│  [setor selecionado     ├──────────────────┤
│   destacado]            │  SETOR ATUAL     │
│                         │  Tipo: Planeta   │
│                         │  Edifícios: 3    │
│                         │  [Construir]     │
│                         ├──────────────────┤
│                         │  [Pesquisa]      │
│                         │  [Naves]         │
└─────────────────────────┴──────────────────┘
```

- Clicar num setor abre detalhes no painel
- Tabs no painel: Produção / Pesquisa / Naves / Eventos
- Tela de relatório offline sobrepõe tudo ao abrir o jogo

---

## Fora do Escopo (v1)

- Diplomacia com civilizações alienígenas (gatilhado por `alien_contact`)
- Prestige / reset mechanic
- Mobile
- Multiplayer
