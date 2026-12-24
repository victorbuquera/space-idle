# ⬡ Space Idle

Jogo idle de exploração espacial que roda no navegador. Você começa com um planeta, constrói edifícios, pesquisa tecnologias, monta uma frota e vai abrindo os 30 setores da galáxia. A produção continua por até 24 horas com o jogo fechado.

Feito em TypeScript puro com Vite, sem framework.

![Mapa da galáxia e painel de produção](docs/prints/mapa-e-producao.png)

## Telas

| Pesquisa | Naves |
|---|---|
| ![Árvore de pesquisa](docs/prints/pesquisa.png) | ![Frota e construção de naves](docs/prints/naves.png) |

| De volta ao jogo | Eventos |
|---|---|
| ![Resumo do que rendeu durante a ausência](docs/prints/volta-ao-jogo.png) | ![Eventos com escolhas](docs/prints/eventos.png) |

Os prints são de uma partida avançada, montada para mostrar as telas.

## Rodar

Precisa do [Node.js](https://nodejs.org).

```
npm install
npm run dev
```

Depois, abra o endereço que aparecer no terminal. O progresso fica salvo no próprio navegador.

## Estado atual

Versão 0.1, em desenvolvimento. O que ainda falta acertar:

- Setor recém-revelado só aceita clique depois de recarregar a página.
- O jogo começa sem metal e a primeira Fundição custa metal, então o começo depende de uma oferta comercial, que só aparece depois de um tempo fora.
- Fundição e Fábrica ainda não gastam o que deveriam consumir.
- As pesquisas são concluídas, mas os bônus ainda não entram na produção.

O plano completo está em [docs/plans](docs/plans/2026-12-10-space-idle-design.md).
