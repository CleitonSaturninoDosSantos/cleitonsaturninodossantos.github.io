[![Meu simulador de funil comercial · Cleiton Saturnino](capa.svg)](https://cleitonsaturninodossantos.github.io/marketing/#simulador)

# Como calculo o custo por visita a um imóvel


[Simulador em português](https://cleitonsaturninodossantos.github.io/marketing/#simulador) · [English version](https://cleitonsaturninodossantos.github.io/marketing/en/#simulador) · [Código](index.html) · [Meu portfólio](../README.md)

Um anúncio pode trazer muitos contatos sem gerar uma visita. Fiz esta página para o consultor imobiliário acompanhar quem pediu informações, quem visitou o imóvel e quem comprou. Assim, consigo comparar as campanhas de um mesmo empreendimento.

Publiquei as versões em português e inglês no GitHub Pages. Usei HTML e CSS para a apresentação. No [JavaScript do simulador](../assets/consultoria.js), calculo as etapas no navegador e atualizo o gráfico a cada alteração. Na seção da Inplanta, explico como integrei o formulário nativo do Meta Ads e o Tally a uma única carteira de contatos.

## Como interpreto os dados do mercado

Na seção [Mercado](https://cleitonsaturninodossantos.github.io/marketing/#mercado), mostro a taxa de vendas da simulação ao lado da faixa que 41,4% das imobiliárias relataram no Benchmark Imobiliário Brasil 2026. Divido as vendas pelo total de contatos. Com zero contatos ou dados inválidos, uso um traço. Identifico os valores iniciais como exemplo.

Separei a conversão de visitantes em leads, os agendamentos com IA, o caso da Prolar e o crescimento anual de vendas das parceiras do Marketplace QuintoAndar. Cada indicador traz o link da fonte e o ano de publicação. Uma visita agendada pode ser cancelada. No simulador, conto só as realizadas.

## Como organizo as soluções

Na [página de soluções](solucoes/index.html) e na [versão em inglês](en/solutions/index.html), mostro o que entrego em marketing, mídia paga, CRM, consultoria de vendas com IA, páginas e criativos. Cada seção tem um exemplo e um indicador. Os exemplos são ilustrativos. A qualificação pelo WhatsApp da Inplanta segue em desenvolvimento.

No menu flutuante, o nome **Soluções** leva ao catálogo. O botão ao lado abre a lista com acesso direto a cada seção. No teclado, uso as setas para navegar e Escape para fechar a lista e voltar ao botão. No celular, outro Escape fecha o menu principal.

Na [navegação](navegacao.js), identifico o serviço pela lista de assuntos permitidos. Ao trocar de idioma na proposta, mantenho o serviço correspondente. O texto de uma URL desconhecida fica fora da mensagem. O botão do WhatsApp continua sob o controle do visitante.

## Como faço a conta

Começo com um exemplo fictício de **R$ 3.000 de mídia, 150 contatos, 30 interessados qualificados, 18 compradores que visitaram o imóvel e 6 vendas**.

| Indicador | Conta que faço | Resultado |
| --- | --- | --- |
| Custo por contato | R$ 3.000 ÷ 150 | R$ 20 |
| Custo por contato qualificado | R$ 3.000 ÷ 30 | R$ 100 |
| Custo por visita | R$ 3.000 ÷ 18 | R$ 166,67 |
| Mídia por venda | R$ 3.000 ÷ 6 | R$ 500 |
| Conversão de contato em venda | 6 ÷ 150 × 100 | 4% |

Para evitar duplicidade, conto cada comprador uma vez por etapa, mesmo se visitar dois imóveis. Neste exemplo, 18 dos 30 qualificados fizeram uma visita, ou seja, 60%.

Se eu mantiver a verba e reduzir as vendas para três, o custo de mídia por venda passa para R$ 1.000. É aí que eu investigaria o que aconteceu entre a chegada do contato e o fechamento. Nessa conta considero apenas a verba de anúncios. Salários e comissões ficam de fora.

## O que verifico antes de publicar

- Com zero vendas, mostro um traço no custo por venda para evitar uma divisão por zero.
- Se eu informar 31 visitas para 30 interessados qualificados, bloqueio a leitura dos indicadores até corrigir a sequência.
- Quando escolho um serviço, preparo o texto do WhatsApp sem incluir os valores digitados. O visitante decide se envia a mensagem.

Para conferir o novo menu, inicio o servidor na raiz do projeto com `python -m http.server 8000 --bind 127.0.0.1`. Abro [os testes locais](http://127.0.0.1:8000/marketing/_tests/menu.html) e clico em **Executar testes**. Verifico as quatro páginas em dez larguras, os exemplos, as doze combinações de assunto e idioma e um endereço inválido. O teste não abre o WhatsApp. Os arquivos deste teste estão [no repositório](_tests/menu.html).

Para o simulador e a navegação já existente, repito os testes nas duas versões com [Playwright](../check.py). Para rodar o site localmente, sigo os [passos do portfólio](../README.md#como-testo-no-meu-computador).

---

[Meu perfil](https://github.com/CleitonSaturninoDosSantos) · [Meu portfólio](https://cleitonsaturninodossantos.github.io/) · [LinkedIn](https://www.linkedin.com/in/cleitonsaturnino/)
