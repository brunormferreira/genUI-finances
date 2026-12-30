![GenUI Finances — Suas finanças, do seu jeito.](public/banner.png)

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Groq-gpt--oss--120b-F55036" alt="Groq" />
  <img src="https://img.shields.io/badge/Vitest-144%20testes-10B981?logo=vitest&logoColor=white" alt="Testes" />
</p>

# GenUI Finances

App de **finanças pessoais** com **Generative UI** usando **Next.js (App Router)**, **Zod** e a API ultrarrápida da **Groq**.

O usuário cadastra ou importa suas próprias transações e descreve em texto a visualização que quer ver. A IA **não gera HTML/CSS nem código executável**: ela escolhe uma composição dentro de um catálogo fechado de 7 componentes financeiros e devolve um JSON validado por schema. O app então calcula os números localmente e renderiza a tela.

---

## Como funciona

1. **Dados do usuário** (`src/lib/finance/*`): transações com data, descrição, categoria, valor, tipo (receita/despesa) e conta (corrente/investimentos). Persistência em `localStorage`, formulário manual, importação de CSV com validação linha a linha, modelo CSV para download e botão de dados de exemplo. Toda a análise (saldo, fluxo de caixa, ranking de categorias, evolução mensal e insights) é calculada em código.
2. **Contrato & guardrails** (`src/lib/ui-schema.ts`): define com Zod o catálogo de componentes, props aceitas (`z.discriminatedUnion`), defaults, limites e regras (sem componentes duplicados, 1–4 elementos, prompt de até 500 caracteres).
3. **Harness / orquestrador** (`src/lib/ai/*` + `src/app/actions/generate-ui.ts`): Server Action que valida a entrada, aplica rate limit por IP, envia à Groq com **Structured Outputs (`json_schema`, `strict: true`)** o pedido + um resumo dos dados, valida a saída em runtime e aplica fallback seguro se o modelo alucinar ou devolver JSON inválido.
4. **Renderer dinâmico** (`src/components/GenUIRenderer.tsx` + `src/components/cards/*`): mapeia o contrato para componentes React reais via `switch` exaustivo (sem `any`), e cada card **realmente aplica** as props escolhidas pela IA sobre as transações do usuário.
5. **Ajuste incremental & persistência** (`src/components/ScreenRefineBar.tsx` + `src/lib/genui/screen-storage.ts`): abaixo da tela gerada, o usuário pede ajustes em linguagem natural (*"Só os últimos 3 meses"*, *"Troca o gráfico para pizza"*). A tela atual (já validada) vai no bloco `<TELA_ATUAL>` e a IA devolve a tela completa ajustada, sem descartar o que não foi mencionado. A última tela fica no `localStorage` (revalidada pelo Zod ao restaurar). “Limpar” e “Substituir por exemplo” pedem confirmação em um modal no estilo do app e depois oferecem **Desfazer** enquanto os dados não mudarem.

### Privacidade dos dados

- As transações ficam **apenas no navegador** (`localStorage`).
- A Groq recebe somente o pedido do usuário e um bloco `<CONTEXTO_DOS_DADOS>` com metadados: `totalTransacoes`, `categorias`, `contasComDados` e `periodo` (datas mínima/máxima).
- Em ajustes incrementais, a Groq também recebe a **composição da tela atual** no bloco `<TELA_ATUAL>` (apenas componentes e props, sem valores).
- **Valores, descrições e datas individuais nunca saem do navegador.** A IA decide *o que* mostrar; o app decide *os números*.

---

## Catálogo de componentes

| Componente | Props | O que mostra |
| --- | --- | --- |
| `BalanceCard` | `showTrend`, `accountType` (`corrente` \| `investimentos` \| `todas`) | Saldo consolidado (receitas − despesas), entradas, saídas e variação vs. mês anterior |
| `MonthlyExpensesChart` | `chartType` (`bar` \| `pie`), `period` (`current_month` \| `last_3_months`) | Gastos por categoria em barras ou pizza |
| `RecentTransactions` | `limit` (1–10), `categoryFilter` (string ou `null`) | Lista das transações mais recentes, com filtro opcional por categoria |
| `CategoryBreakdown` | `period`, `limit` (1–10) | Ranking de despesas por categoria com valor, participação %, nº de lançamentos e ticket médio |
| `CashFlowCard` | `period` | Receitas, despesas, resultado e taxa de poupança do período |
| `MonthlyTrendChart` | `months` (`3` \| `6` \| `12`) | Evolução mensal de receitas × despesas |
| `InsightsCard` | `emphasis` (`overview` \| `spending` \| `savings`) | Destaques automáticos: taxa de poupança, variação de gastos, maior categoria, maior gasto único, saldo |

`current_month` significa o **mês mais recente com dados** do usuário; `last_3_months` são os 3 meses terminando nesse mês.

---

## Identidade visual

- **Logo**: gráfico de barras ascendente + faísca de IA em um tile verde-esmeralda (`public/logo.svg` / `public/logo.png`).
- **Favicon e ícone iOS**: `src/app/icon.svg` e `src/app/apple-icon.png` (convenção de arquivos do App Router).
- **Open Graph / Twitter**: `src/app/opengraph-image.png` e `src/app/twitter-image.png` (1200×630) para preview em redes sociais e no GitHub.
- **Banner do README**: `public/banner.png` (gerado a partir de `public/banner.svg`).
- **Componentes de marca**: `src/components/brand/Logo.tsx` (SVG inline reutilizável) e `src/components/ui/Icons.tsx` (ícones leves, sem dependência extra).

---

## Arquitetura de pastas

```text
genUI-groq/
├── .env.example                     # modelo de variáveis de ambiente
├── .gitignore
├── README.md
├── package.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── tsconfig.json
├── vitest.config.mts
├── public/
│   ├── banner.png / banner.svg      # banner do README
│   └── logo.png / logo.svg          # marca do app
├── src/
│   ├── app/
│   │   ├── actions/
│   │   │   └── generate-ui.ts       # Server Action: validação, rate limit, cliente Groq
│   │   ├── apple-icon.png           # ícone para iOS
│   │   ├── globals.css              # Tailwind v4
│   │   ├── icon.svg                 # favicon
│   │   ├── layout.tsx               # shell do app: header, footer, metadados, OG
│   │   ├── opengraph-image.png      # preview 1200×630
│   │   ├── page.tsx                 # dashboard: painel de dados + copiloto de telas
│   │   └── twitter-image.png
│   ├── components/
│   │   ├── brand/
│   │   │   └── Logo.tsx             # marca em SVG inline
│   │   ├── cards/
│   │   │   ├── BalanceCard.tsx
│   │   │   ├── MonthlyExpensesChart.tsx
│   │   │   ├── RecentTransactions.tsx
│   │   │   ├── CategoryBreakdown.tsx
│   │   │   ├── CashFlowCard.tsx
│   │   │   ├── MonthlyTrendChart.tsx
│   │   │   └── InsightsCard.tsx
│   │   ├── finance/
│   │   │   ├── DataPanel.tsx        # resumo dos dados, importação CSV, toggles
│   │   │   ├── TransactionForm.tsx  # cadastro manual
│   │   │   └── TransactionList.tsx  # listagem + remoção
│   │   ├── ui/
│   │   │   ├── Card.tsx             # casca visual compartilhada dos cards
│   │   │   ├── ConfirmDialog.tsx    # modal de confirmação (Limpar / Exemplo)
│   │   │   └── Icons.tsx            # ícones SVG leves
│   │   ├── AppHeader.tsx            # topbar sticky com logo e status
│   │   ├── GenUIRenderer.tsx        # switch exaustivo + grid
│   │   ├── LoadingSkeleton.tsx
│   │   ├── RendererErrorBoundary.tsx
│   │   ├── ResultEmptyState.tsx     # estado vazio com passos
│   │   └── ScreenRefineBar.tsx      # follow-up: ajustes incrementais da tela atual
│   └── lib/
│       ├── ai/
│       │   ├── generate-screen.ts   # núcleo testável: parse, fallback, chamada
│       │   ├── groq-errors.ts       # tradução de erros HTTP/SDK para pt-BR
│       │   ├── groq-schema.ts       # JSON Schema strict enviado à Groq
│       │   └── prompt.ts            # instruções + contexto + tela atual + pedido
│       ├── finance/
│       │   ├── schema.ts            # Transaction, DataContext, tipos
│       │   ├── store.ts             # store reativa em localStorage
│       │   ├── analytics.ts         # saldo, gastos, fluxo, breakdown, evolução, contexto
│       │   ├── insights.ts          # destaques determinísticos em código
│       │   ├── csv.ts               # parser CSV + template
│       │   ├── parse.ts             # valores, datas e normalização de texto
│       │   └── seed.ts              # dados de demonstração (6 meses)
│       ├── genui/
│       │   └── screen-storage.ts    # persiste/restaura a última tela com validação Zod
│       ├── format.ts                # Intl (BRL, %, datas, meses) e labels pt-BR
│       ├── rate-limit.ts            # sliding window em memória
│       ├── types.ts                 # GenerateScreenResult
│       └── ui-schema.ts             # contratos Zod + tipos inferidos
└── tests/
    ├── fixtures.ts
    ├── finance-analytics.test.ts
    ├── finance-csv.test.ts
    ├── finance-insights.test.ts
    ├── finance-seed.test.ts
    ├── generate-screen.test.ts
    ├── prompt.test.ts
    ├── rate-limit.test.ts
    ├── screen-storage.test.ts
    └── ui-schema.test.ts
```

---

## Como rodar do zero

### Passo 1: obter uma chave gratuita da Groq

1. Acesse o [Groq Console](https://console.groq.com/keys) e crie uma conta gratuita.
2. Vá em **API Keys** → **Create API Key**.
3. Copie a chave gerada (ela começa com `gsk_...`).

### Passo 2: instalar dependências

```bash
npm install
```

### Passo 3: configurar o ambiente

Copie `.env.example` para `.env.local` e preencha a chave:

```env
GROQ_API_KEY=gsk_sua_chave_aqui
# Opcional: sobrescreve o modelo padrão (openai/gpt-oss-120b)
# GROQ_MODEL=openai/gpt-oss-120b
# Opcional: URL pública usada nas metatags Open Graph / Twitter
# NEXT_PUBLIC_SITE_URL=https://seu-deploy.vercel.app
```

> O modelo padrão é `openai/gpt-oss-120b`, recomendado pela Groq como substituto do `llama-3.3-70b-versatile` (descontinuado em 16/08/2026). Ele suporta **Structured Outputs em modo strict**.

### Passo 4: rodar

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Clique em **Exemplo** (ou cadastre/importe transações) e depois em **Gerar tela**.

### Scripts disponíveis

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm start` | serve o build de produção |
| `npm run lint` | ESLint (flat config do Next 16) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | roda a suíte Vitest uma vez |
| `npm run test:watch` | Vitest em modo watch |

---

## CSV de importação

Colunas do cabeçalho (aceita português ou inglês): `data;descricao;categoria;valor;tipo;conta` (`date,description,category,amount,type,account`).

- Delimitador `;` ou `,` (detectado pelo cabeçalho; campos com aspas são suportados).
- Datas: `AAAA-MM-DD` ou `DD/MM/AAAA`.
- Valores: `1234,56`, `1.234,56`, `1,234.56` ou `R$ 340,00`.
- Tipo: `receita`/`income`/`entrada`/`credito` ou `despesa`/`expense`/`saida`/`debito`/`gasto`.
- Conta: `corrente` (padrão) ou `investimentos`. Categoria vazia vira `Outros`.
- Linhas inválidas são ignoradas e reportadas com número da linha; as válidas são importadas.

O botão **Modelo CSV** baixa um arquivo pronto (com BOM para o Excel reconhecer acentos).

---

## Prompts para testar

* *"Visão geral das minhas finanças"* → combina até 4 cards (ex.: `BalanceCard`, `CashFlowCard`, `MonthlyExpensesChart`, `InsightsCard`).
* *"Onde estou gastando mais?"* → `CategoryBreakdown` com os últimos 3 meses e `MonthlyExpensesChart`.
* *"Mostre apenas minhas últimas 5 transações"* → `RecentTransactions` com `limit: 5`.
* *"Evolução dos últimos 6 meses"* → `MonthlyTrendChart` com `months: 6`.
* *"Quero ver meu saldo de investimentos sem tendência e as últimas 3 compras de alimentação"* → `BalanceCard` (`accountType: "investimentos"`, `showTrend: false`) + `RecentTransactions` (`limit: 3`, `categoryFilter: "Alimentação"`).
* *"Como posso economizar?"* → `InsightsCard` com `emphasis: "savings"`.

### Follow-up (ajustar a tela atual)

Depois de gerar uma tela, use a barra **Ajustar tela atual**:

* *"Só o mês atual"* → muda o período dos cards de período para `current_month`.
* *"Usar os últimos 3 meses"* → troca para `last_3_months`.
* *"Trocar o gráfico para pizza"* → altera `chartType` do `MonthlyExpensesChart`.
* *"Deixar só o saldo"* → mantém apenas o `BalanceCard`.
* *"Nova tela do zero"* → ignora a tela anterior e monta só o que foi pedido.

---

## Guardrails e decisões de robustez

- **Structured Outputs strict** (`response_format: json_schema`): a Groq garante a forma do JSON; o Zod continua como segunda camada de validação (limites, inteiros, unicidade, enums).
- **Fallback seguro**: JSON inválido, payload fora do contrato ou resposta vazia não quebram a tela — viram um aviso amarelo (`fallback: true`) com um resumo padrão. Em um **ajuste incremental**, o fallback mantém a tela anterior em vez de descartá-la. Erros de API viram mensagem amigável em pt-BR, sem vazar detalhes internos.
- **Validação de entrada**: prompt com `trim`, 1–500 caracteres; delimitadores `<PEDIDO_DO_USUARIO>` removidos do texto do usuário; `<` do contexto e da tela atual é escapado para não fechar os blocos delimitados.
- **Contexto mínimo**: só metadados dos dados vão para o modelo; o contexto é revalidado no servidor (se inválido, segue vazio).
- **Tela atual validada**: antes de virar follow-up, a tela atual é validada pelo mesmo schema Zod (e limitada a 8 KB) no servidor; se inválida, o pedido vira uma geração nova.
- **Persistência validada**: a última tela salva no `localStorage` passa pelo schema Zod ao ser restaurada; payload inválido é ignorado.
- **Confirmação e Desfazer**: “Limpar” e “Substituir por exemplo” (quando já existem dados do usuário) abrem um modal de confirmação acessível: foco inicial em “Cancelar”, foco preso no modal (`Tab`/`Shift+Tab`), `Esc`/backdrop fecham, resto da página fica `inert`/`aria-hidden` e o scroll é bloqueado. Sem dados, “Exemplo” carrega direto; se os dados atuais já são o exemplo, nada é recarregado e uma mensagem avisa. A ação guarda um snapshot anterior e oferece “Desfazer” enquanto os dados não mudarem; se o conjunto anterior já era o próprio exemplo (comparação por conteúdo, ignorando ids), o Desfazer não aparece. **Limpar** encerra a sessão (remove tela gerada, barra de ajuste, tela persistida e volta o prompt ao padrão) e também fica disponível sem transações quando há tela gerada/prompt customizado para resetar; **Desfazer um Limpar** restaura a sessão completa (dados + tela + prompt). Textos do modal e feedbacks se adaptam a singular/plural e ao que realmente existe (dados e/ou sessão).
- **Rate limit**: 10 requisições/minuto por IP em memória (protege a chave da Groq contra abuso). Em produção multi-instância, troque por Redis/Upstash.
- **Timeout e retry**: cliente Groq com `timeout: 15s` e `maxRetries: 1`.
- **UI de app**: topbar sticky com logo, layout em duas colunas (painel de dados + copiloto), painel de dados recolhível, chips de sugestão, `aria-live`, `aria-busy`, `aria-expanded`, skeleton de loading, proteção contra respostas fora de ordem e `ErrorBoundary` em volta do renderer.
- **Tipagem de ponta a ponta**: props dos cards derivadas do schema Zod; `import type` evita levar Zod ao bundle do cliente.

---

## Troubleshooting

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| "GROQ_API_KEY não configurada" | falta `.env.local` | copie `.env.example` e preencha a chave; reinicie o `npm run dev` |
| "Chave da Groq inválida ou sem permissão" (401/403) | chave errada/revogada | gere uma nova em console.groq.com/keys |
| "O modelo configurado não está disponível" (404) | `GROQ_MODEL` inválido/descontinuado | use `openai/gpt-oss-120b` ou outro modelo ativo em console.groq.com/docs/models |
| "Muitas requisições" (429) | limite da Groq ou rate limit local | aguarde alguns segundos |
| Aviso amarelo de fallback | a IA respondeu fora do contrato | tente reformular o pedido; o log do servidor mostra o motivo |
| `400` da Groq | modelo sem suporte a `json_schema` strict | mantenha `openai/gpt-oss-120b` (ou `openai/gpt-oss-20b`) |
| Dados somem ao trocar de navegador | persistência é local (`localStorage`) | exporte/recarregue via CSV; sync em servidor fica para o roadmap |
| Preview social aponta para localhost | `NEXT_PUBLIC_SITE_URL` não definida | defina a URL pública do deploy no ambiente |

---

## Próximos passos para evoluir

- **Editar transações** e importar **OFX** além de CSV.
- **Persistência em servidor** (SQLite/Postgres) com autenticação, mantendo o resumo de metadados para a IA.
- **Histórico de versões**: manter várias telas/versões na conversa com desfazer entre ajustes.
- **Streaming de UI**: usar o Vercel AI SDK (`streamObject`/`streamUI`) para renderizar os cards progressivamente.
- **Rate limit distribuído**: Redis/Upstash para múltiplas instâncias.
- **Testes de componente**: adicionar Testing Library + jsdom para cobrir os cards e o renderer no DOM.
