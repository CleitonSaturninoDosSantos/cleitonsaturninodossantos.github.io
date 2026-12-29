[![Meu simulador de funil comercial · Cleiton Saturnino](capa.svg)](https://cleitonsaturninodossantos.github.io/marketing/#simulador)

# Minha página de serviços e o simulador de funil


[Simulador em português](https://cleitonsaturninodossantos.github.io/marketing/#simulador) · [English version](https://cleitonsaturninodossantos.github.io/marketing/en/#simulador) · [Código](index.html) · [Meu portfólio](../README.md)

Em uma conversa sobre tráfego pago, eu gosto de perguntar quantos contatos chegaram até a venda. Criei esta página para que gestores e equipes comerciais consigam fazer essa conta comigo usando os números da própria operação.

Publiquei as versões em português e inglês no GitHub Pages. Usei HTML, CSS e JavaScript para calcular os indicadores no navegador. Reaproveitei as animações e o controle de movimento do portfólio.

## Como faço a conta

Começo com um exemplo fictício de **R$ 3.000 de mídia, 150 contatos, 30 oportunidades e 6 vendas**.

| Indicador | Conta que faço | Resultado |
| --- | --- | --- |
| Custo por contato | R$ 3.000 ÷ 150 | R$ 20 |
| Custo por oportunidade | R$ 3.000 ÷ 30 | R$ 100 |
| Mídia por venda | R$ 3.000 ÷ 6 | R$ 500 |
| Conversão de contato em venda | 6 ÷ 150 × 100 | 4% |

Se eu mantiver a verba e reduzir as vendas para três, o custo de mídia por venda passa para R$ 1.000. É aí que eu investigaria o que aconteceu entre a chegada do contato e o fechamento. Nessa conta considero apenas a verba de anúncios. Salários e comissões ficam de fora.

## O que verifico antes de publicar

- Com zero vendas, mostro um traço no custo por venda para evitar uma divisão por zero.
- Se eu informar 31 vendas para 30 oportunidades, bloqueio a leitura dos indicadores até corrigir a sequência.
- Quando escolho um serviço, preparo o texto do WhatsApp sem incluir os valores digitados. O visitante decide se envia a mensagem.

Repito esses testes nas duas versões com [Playwright](../check.py). Para rodar o site localmente, sigo os [passos do portfólio](../README.md#como-testo-no-meu-computador).

---

[Meu perfil](https://github.com/CleitonSaturninoDosSantos) · [Meu portfólio](https://cleitonsaturninodossantos.github.io/) · [LinkedIn](https://www.linkedin.com/in/cleitonsaturnino/)
