# Pulso Social — Dashboard de Métricas de Redes Sociais

Dashboard de analytics para acompanhar o desempenho de uma marca no Instagram, TikTok e YouTube: alcance, impressões, engajamento, seguidores e cliques, com comparação entre redes e insights calculados automaticamente.

> **Dados simulados:** a marca "Café Aurora" é fictícia e todos os números são gerados por código, com seed fixa, apenas para demonstração. Nenhum dado real de empresa ou cliente é usado neste projeto.

<!-- Screenshots: depois de publicar, salve as imagens em docs/screenshots/ e descomente as linhas abaixo.
![Visão geral do dashboard](docs/screenshots/dashboard.png)
![Comparação entre redes](docs/screenshots/redes.png)
-->

## O problema

Quem cuida das redes sociais de uma marca precisa responder rápido perguntas como: o alcance está crescendo ou caindo? Qual rede engaja melhor? Que dia da semana rende mais? Qual conteúdo merece ser repetido? Este dashboard organiza essas respostas numa tela só, sem depender de planilha manual.

## Funcionalidades

- **KPIs com variação** — alcance, impressões, engajamento, taxa de engajamento, seguidores e cliques, comparados com o período anterior de mesmo tamanho.
- **Filtro por período** — 30 dias, 90 dias ou 12 meses; o gráfico agrega por dia, semana ou mês conforme o recorte.
- **Filtro por rede** — todas juntas ou Instagram, TikTok e YouTube isolados.
- **Evolução do alcance** — gráfico de área empilhado por rede (Recharts).
- **Comparação entre redes** — participação no alcance, taxa de engajamento e base de seguidores de cada rede.
- **Ranking de conteúdos** — os posts que mais engajaram no período selecionado.
- **Insights automáticos** — leituras calculadas dos dados: rede com maior taxa de engajamento, rede que concentra o alcance, melhor dia para publicar e tendência do período.

## Stack

- React + TypeScript + Vite
- Recharts para os gráficos
- CSS puro, layout responsivo (sem framework de UI)
- Vitest para os testes da camada de analytics

## Como os dados são gerados

Em `src/data/metrics.ts`, uma série diária de 12 meses é gerada para as três redes com um gerador pseudoaleatório de seed fixa (mulberry32). Cada rede tem perfil próprio de crescimento, taxa de engajamento, comportamento de fim de semana, meses de campanha e picos virais ocasionais. Como a seed é fixa, os números são sempre os mesmos — o que torna o dashboard reproduzível e os testes estáveis.

A lógica de agregação (KPIs, séries, comparação, ranking e insights) fica isolada em `src/lib/analytics.ts`, separada da interface, e é coberta por testes em `src/lib/analytics.test.ts`.

## Como rodar

Pré-requisito: Node.js 18 ou superior.

```bash
npm install
npm run dev
```

O Vite mostra o endereço local (normalmente `http://localhost:5173`).

Outros comandos:

```bash
npm test        # roda os testes da camada de analytics
npm run build   # checagem de tipos + build de produção em dist/
npm run preview # serve o build localmente
```

## Como publicar (Vercel)

1. Suba este repositório no GitHub.
2. Na [Vercel](https://vercel.com), clique em **Add New → Project** e importe o repositório.
3. A Vercel detecta o Vite automaticamente: build `npm run build`, saída `dist`. É só confirmar em **Deploy**.
4. Pronto: cada novo push na branch principal republica o site sozinho.

## Estrutura

```
src/
  data/metrics.ts        # geração dos dados simulados (seed fixa)
  lib/analytics.ts       # KPIs, séries, comparação, ranking e insights
  lib/analytics.test.ts  # testes da camada de analytics
  components/            # KpiCard, ReachChart, NetworkComparison, TopContents
  App.tsx                # tela principal e filtros
  styles.css             # estilos
```

## Licença

MIT — veja o arquivo [LICENSE](LICENSE).
