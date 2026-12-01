# Leve3

[![CI](https://github.com/felipelrib/leve3/actions/workflows/ci.yml/badge.svg)](https://github.com/felipelrib/leve3/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/felipelrib/leve3/graph/badge.svg)](https://codecov.io/gh/felipelrib/leve3)

Loja de roupas online com a promoção "Leve 3, pague 2".

- **Sistema em produção:** https://leve3.vercel.app/
- **Build no GitHub Actions:** https://github.com/felipelrib/leve3/actions/workflows/ci.yml
- **Relatório de cobertura:** https://codecov.io/gh/felipelrib/leve3

## Integrantes

- Felipe Ribeiro

## Sobre o sistema

O Leve3 é uma pequena loja virtual de roupas. Todos os valores são tratados internamente em centavos (números inteiros) e exibidos em reais (`R$ 1.234,56`).

Funcionalidades:

- **Catálogo** com 10 produtos em quatro categorias (Camisetas, Calças, Vestidos e Acessórios): busca por nome sem diferenciar maiúsculas nem acentos, filtro por categoria e ordenação por preço.
- **Carrinho**: adicionar produtos, alterar quantidades, remover e esvaziar. Produtos desconhecidos, quantidades menores que 1 e quantidades acima do estoque são recusados.
- **Promoção "Leve 3, pague 2"**: a cada 3 itens no carrinho (de quaisquer produtos), um sai de graça; as unidades gratuitas são sempre as mais baratas.
- **Cupons** (um por carrinho, sem diferenciar maiúsculas):
  - `DEZ`: 10% de desconto sobre o valor após a promoção;
  - `MENOS20`: R$ 20,00 de desconto quando esse valor é de pelo menos R$ 100,00;
  - `VERAO`: expirou em 01/03/2026 e é recusado com a mensagem de cupom expirado.
- **Frete** pelo primeiro dígito do CEP (`12345-678` ou `12345678`): 0–1 → R$ 10,00; 2–3 → R$ 15,00; 4–6 → R$ 25,00; 7–9 → R$ 20,00. Grátis a partir de R$ 200,00 (após promoção e cupom).
- **Resumo do pedido** com subtotal, desconto da promoção, desconto do cupom, frete e total.
- **Checkout** com validação de nome (nome e sobrenome), e-mail e CEP. O pedido recebe um número sequencial (`#0001`), entra no histórico ("Meus pedidos") e o carrinho é esvaziado.
- **Persistência** do carrinho e do histórico no `localStorage` do navegador.

## Tecnologias

- **TypeScript + React + Vite**: interface web (SPA estática). As regras de negócio ficam em `src/domain/`, em TypeScript puro, sem dependência do React; os componentes em `src/components/` apenas exibem os dados e repassam as ações do usuário.
- **Vitest**: testes de unidade, com **@vitest/coverage-v8** para medir a cobertura (relatórios `text` e `lcov`, mínimo de 80% de linhas, ramos, funções e comandos).
- **Testing Library** (`@testing-library/react`, `user-event`, `jest-dom`) com **jsdom**: testes dos componentes React pelo que o usuário vê e faz.
- **Playwright** (Chromium): testes end-to-end contra o build de produção servido pelo `vite preview`.
- **ESLint** com `typescript-eslint`: análise estática.
- **GitHub Actions**: a cada commit, roda lint, testes de unidade com cobertura e testes e2e no Linux, macOS e Windows.
- **Codecov**: recebe o relatório `lcov` enviado pelo job do Ubuntu.
- **Vercel**: hospedagem do build estático (`dist/`).

O relógio usado para validar a validade dos cupons é injetado (`Clock`), e o armazenamento usa uma interface no formato do `localStorage` (`KeyValueStorage`). Nos testes de unidade, usamos um relógio fixo e um armazenamento em memória.

## Uso de IA

O escopo do sistema (funcionalidades, regras de promoção, cupons e frete) e o plano de commits foram definidos por mim, a partir de um projeto anterior meu ([shopping-cart](https://github.com/felipelrib/shopping-cart)). O escopo de cada teste também foi idealizado por mim, seguindo uma lógica de TDD/spec-driven development: cada etapa do plano descreve o comportamento esperado, e os testes que o especificam entram no mesmo commit que o código que os faz passar. A implementação dos testes e do código foi gerada com Claude Code (Anthropic), commit a commit, seguindo esse plano; revisei os testes e o código de cada etapa.

## Execução dos testes

Pré-requisitos: Node.js 22 ou mais recente e npm.

```bash
npm ci
```

Testes de unidade (Vitest):

```bash
npm test
```

Testes de unidade com relatório de cobertura (texto no terminal e `coverage/lcov.info`):

```bash
npm run coverage
```

Testes end-to-end (Playwright). Na primeira vez, instale o Chromium; o Playwright gera o build e sobe o servidor sozinho:

```bash
npx playwright install chromium
npm run e2e
```

Lint:

```bash
npm run lint
```

Para rodar a aplicação localmente: `npm run dev` e abra o endereço exibido no terminal.
