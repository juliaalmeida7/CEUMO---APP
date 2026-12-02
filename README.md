# CEUMO · Nossa casa. Nossa comunidade.

App da casa CEUMO: calendário de sessões e encontros, marcação de consultas pelo WhatsApp,
cantina com pedidos, avisos, e uma área interna para médiuns e responsáveis de cada setor.

O projeto nasceu no [Lovable](https://lovable.dev/projects/845072cb-9ff1-45d5-954a-b7f923474cda)
e roda em **TanStack Start + React + TypeScript + Tailwind**, com banco e login no
**Lovable Cloud (Supabase)**.

## Telas

| Endereço               | Tela                           | Quem acessa                                 |
| ---------------------- | ------------------------------ | ------------------------------------------- |
| `/`                    | Início                         | Todos                                       |
| `/calendario`          | Calendário da casa             | Todos (obrigações só para escalados)        |
| `/consultas`           | Consultas pelo WhatsApp        | Todos                                       |
| `/cantina`             | Cardápio e pedidos             | Todos veem; pedir exige conta               |
| `/informacoes`         | Sobre o CEUMO                  | Todos                                       |
| `/avisos`              | Avisos da casa                 | Todos (avisos para médiuns só para médiuns) |
| `/privacidade`         | Aviso de privacidade (LGPD)    | Todos                                       |
| `/entrar`              | Entrar com telefone e cadastro | Todos                                       |
| `/medium`              | Minha ficha / médiuns da casa  | Médiuns ativos                              |
| `/mensalidade`         | Mensalidade                    | Médiuns ativos                              |
| `/admin`               | Painel da administração        | Quem tem alguma atribuição                  |
| `/admin/atribuicoes`   | Atribuições dos setores        | Acesso total                                |
| `/admin/configuracoes` | WhatsApp e Pix da casa         | Acesso total                                |
| `/admin/escala`        | Escala das obrigações          | Escala dos cambonos / acesso total          |
| `/admin/auditoria`     | Registro de ações              | Acesso total                                |

As permissões são garantidas pelo banco (RLS e funções com verificação), não só pela tela.

## Rodar no computador

Precisa de Node.js 22 ou mais novo.

```sh
git clone https://github.com/juliaalmeida7/CEUMO---APP.git
cd CEUMO---APP
cp .env.example .env
npm install
npm run dev
```

Outros comandos:

- `npm test` — testes das regras da casa e das rotas
- `npm run build` — build de produção
- `npm run lint` — verificação de código

O GitHub Actions (`.github/workflows/ci.yml`) roda testes e build a cada push na `main`.

## Banco de dados

O esquema está em `drizzle/migrations/` e é gerenciado pelo Lovable. Mudanças de tabela devem
ser pedidas no editor do Lovable, não editadas à mão (veja `AGENTS.md`).

## Pendências da casa

Veja `roadmap.md`: logo original, envio de SMS para o login, cardápio e mensalidades reais,
e o primeiro acesso das administradoras.
