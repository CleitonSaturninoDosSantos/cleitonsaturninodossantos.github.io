[![Meu simulador de funil comercial · Cleiton Saturnino](capa.svg)](https://cleitonsaturninodossantos.github.io/marketing/#simulador)

# Como calculo o custo por visita a um imóvel


[Simulador em português](https://cleitonsaturninodossantos.github.io/marketing/#simulador) · [English version](https://cleitonsaturninodossantos.github.io/marketing/en/#simulador) · [Código](index.html) · [Meu portfólio](../README.md)

Um anúncio pode trazer muitos contatos sem gerar uma visita. Fiz esta página para o consultor imobiliário acompanhar quem pediu informações, quem visitou o imóvel e quem comprou. Assim, consigo comparar as campanhas de um mesmo empreendimento.

Publiquei as versões em português e inglês no GitHub Pages. Usei HTML e CSS para a apresentação. No [JavaScript do simulador](../assets/consultoria.js), calculo as etapas no navegador e atualizo o gráfico a cada alteração. Na seção da Inplanta, explico como integrei o formulário nativo do Meta Ads e o Tally a uma única carteira de contatos.

## Como comparar os canais de aquisição

Deixei o funil ao lado dos campos da calculadora. Em telas estreitas, ele aparece logo abaixo dos campos. Os custos e a conversão da campanha ficam no painel de resultados.

No [funil multicanal](https://cleitonsaturninodossantos.github.io/marketing/#funil), mantenho uma simulação com **12 mil contatos**. Distribuo os leads de acordo com o peso de cada canal e atribuo as unidades restantes às maiores partes fracionárias. Assim, a soma continua em 12 mil mesmo depois do arredondamento. O título mostra o total geral e os filtros mostram apenas a parcela selecionada. Selecione uma plataforma ou um ícone para comparar o volume de leads, a qualificação, as visitas realizadas e as vendas. Calculo a conversão dividindo as vendas pelos contatos da seleção.

Separei as entradas do Meta Ads em Instagram, Facebook e anúncios que levam ao WhatsApp. Quem veio por um desses anúncios de mensagem entra apenas em WhatsApp. No Google Ads, separei Search, YouTube e Display. TikTok Ads e Site completam as oito origens. No canal Site, simulo contatos de acessos diretos ou busca orgânica, com verba de anúncios igual a zero. Se a pessoa chegou ao site por um anúncio, mantenho o contato no canal pago de origem. Os [valores do exemplo](funil.js) são fictícios e cada pessoa entra em uma única origem. A densidade das partículas ilustra o volume relativo.

Ao clicar em **Usar estes dados no simulador**, você leva a verba e as quatro contagens para a calculadora. As edições ficam no navegador e preservam o exemplo original do painel. O controle de animação do menu também pausa o fluxo. Testo os totais por canal e plataforma, a navegação pelo teclado, o movimento reduzido e a transferência dos valores em [check.py](../check.py).

## Como interpreto os dados do mercado

Na seção [Mercado](https://cleitonsaturninodossantos.github.io/marketing/#mercado), mostro a taxa de vendas da simulação ao lado da faixa que 41,4% das imobiliárias relataram no Benchmark Imobiliário Brasil 2026. Divido as vendas pelo total de contatos. Com zero contatos ou dados inválidos, uso um traço. Identifico os valores iniciais como exemplo.

Separei a conversão de visitantes em leads, os agendamentos com IA, o caso da Prolar e o crescimento anual de vendas das parceiras do Marketplace QuintoAndar. Cada indicador traz o link da fonte e o ano de publicação. Uma visita agendada pode ser cancelada. No simulador, conto só as realizadas.

## Como organizo as soluções

Na [página de soluções](solucoes/index.html) e na [versão em inglês](en/solutions/index.html), mostro o que entrego em marketing, mídia paga, CRM, consultoria de vendas com IA, páginas e criativos. Cada seção tem um exemplo e um indicador. Os exemplos são ilustrativos. A qualificação pelo WhatsApp da Inplanta segue em desenvolvimento.

O portfólio e as páginas comerciais usam o mesmo [menu flutuante](../assets/menu.css). No portfólio, o link **Marketing** leva ao site imobiliário. **Soluções** e sua [lista de serviços](../assets/menu.js) aparecem apenas nas páginas comerciais. O nome **Soluções** leva ao catálogo. O botão ao lado abre a lista com acesso direto à página de cada serviço. No teclado, uso as setas para navegar e Escape para fechar a lista e voltar ao botão. No celular, outro Escape fecha o menu principal.

Na [navegação](navegacao.js), identifico o serviço pela lista de assuntos permitidos. Ao trocar de idioma na proposta, mantenho o serviço correspondente. O texto de uma URL desconhecida fica fora da mensagem. O botão do WhatsApp continua sob o controle do visitante.

### Páginas de cada serviço

| Serviço | Português | English |
|---|---|---|
| Assessoria | [Marketing](solucoes/assessoria-de-marketing-digital/index.html) | [Marketing advisory](en/solutions/marketing-advisory/index.html) |
| Anúncios | [Mídia paga](solucoes/midia-paga/index.html) | [Paid media](en/solutions/paid-media/index.html) |
| Carteira | [CRM](solucoes/crm/index.html) | [CRM](en/solutions/crm/index.html) |
| Atendimento | [Vendas com IA](solucoes/consultoria-de-vendas/index.html) | [Sales with AI](en/solutions/sales-consulting/index.html) |
| Sites | [Páginas](solucoes/paginas/index.html) | [Pages](en/solutions/pages/index.html) |
| Criação | [Criativos](solucoes/criativos/index.html) | [Ad creative](en/solutions/ad-creative/index.html) |

Os textos dos guias estão em [services.json](../scripts/services.json). Reaproveito o cabeçalho, as entregas e os links de proposta dos dois catálogos. Ao mudar essas fontes, executo `python3 scripts/build_services.py` na raiz e versiono os arquivos gerados. Para conferir se as páginas publicáveis estão em dia, executo `python3 scripts/build_services.py --check`. O GitHub Pages serve os arquivos HTML diretamente. Os exemplos simulam situações de trabalho com dados fictícios.

## Comparação de campanhas

Na calculadora, salve a primeira campanha como referência e altere os dados da segunda. Use períodos equivalentes e o mesmo critério para contar compradores. Se não houve visita, o custo por visita fica indefinido. Mantenho os valores na memória da página até a redefinição ou a saída.

## Clientes e cases

Criei uma [galeria de cases](https://cleitonsaturninodossantos.github.io/cases/) em [dois idiomas](https://cleitonsaturninodossantos.github.io/cases/en/). Você pode abrir uma história pelo nome do cliente, navegar pelas setas do teclado ou compartilhar o link. Na proposta, o assunto já corresponde à história escolhida. Os exemplos ao lado dos relatos são ilustrativos.

Na seção [Clientes e cases](https://cleitonsaturninodossantos.github.io/marketing/#clientes) mostro como identifiquei o problema de cada cliente e o que entreguei. Para a Inplanta, integrei dois fluxos de captação. Para a Riva, padronizei os registros no CRM e criei painéis. Para Hugo Dias, adaptei as chamadas dos anúncios ao destino de cada clique. Mantenho os indicadores de mercado em uma seção própria. A lista identifica clientes atendidos. Não atribuo citações a essas marcas.

Organizei as marcas em duas faixas horizontais. Na primeira, mostro as sete empresas. Na segunda, apresento Bruno Paiva, Hugo Dias, Adenilson Azevedo e Cristiane Oliveira. Os onze links abrem os perfis do Instagram em outra aba. Os três atalhos abaixo levam aos cases nesta página.

As faixas se movem em sentidos opostos e param ao passar o mouse. Com o teclado, a pausa do menu ou a preferência por movimento reduzido, é possível percorrer as faixas manualmente. A repetição visual fica fora da navegação por teclado e da leitura por tecnologias assistivas.

As assinaturas visuais foram consultadas em 30/12/2026. Uso os arquivos de [Riva](https://www.scribd.com/document/837619651/Riva-Incorporadora-Horizontal), [Direcional](https://www.linkedin.com/posts/direcional-engenharia_nasce-uma-nova-marca-direcional-activity-6768655521986727936-6dmV), [VIC](https://vicengenharia.vagas.solides.com.br/), [My Broker](https://www.mybroker.com.br/) e [MRV](https://seeklogo.com/free-vector-logos/mrv). O emblema da [Inplanta](https://www.inplantaimoveis.com.br/) vem do site da imobiliária, sem enviar o endereço da página de origem. Se a imagem não carregar, mantenho as iniciais. Para a [Imobiliária Sales](https://www.instagram.com/imobiliaria_sales/), uso uma cópia local da foto de perfil de 30/12/2026. As iniciais IS aparecem se a imagem falhar.

Na faixa dos profissionais, uso as fotos exibidas em 30/12/2026 nos perfis de [Bruno Paiva](https://www.instagram.com/brunopaiva_consultor/), [Hugo Dias](https://www.instagram.com/hugodiasls/), [Adenilson Azevedo](https://www.instagram.com/a.inacio.a/) e [Cristiane Oliveira](https://www.instagram.com/cristianeoliveira.imoveis/). Guardei as miniaturas em `assets/clientes/` para que a página carregue as fotos sem depender de links temporários. Se uma foto falhar, as iniciais ficam visíveis. Para atualizar uma foto nas duas versões da página, substituo o PNG correspondente no repositório.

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

Para conferir o novo menu, inicio o servidor na raiz do projeto com `python -m http.server 8000 --bind 127.0.0.1`. Abro [os testes locais](http://127.0.0.1:8000/marketing/_tests/menu.html) e clico em **Executar testes**. Verifico as quatro páginas de entrada em dez larguras, as doze páginas de serviço em três larguras, os exemplos, as doze combinações de assunto e idioma e um endereço inválido. O teste não abre o WhatsApp. Os arquivos deste teste estão [no repositório](_tests/menu.html).

Para o simulador e a navegação já existente, repito os testes nas duas versões com [Playwright](../check.py). Para rodar o site localmente, sigo os [passos do portfólio](../README.md#como-testo-no-meu-computador).

---

[Meu perfil](https://github.com/CleitonSaturninoDosSantos) · [Meu portfólio](https://cleitonsaturninodossantos.github.io/) · [LinkedIn](https://www.linkedin.com/in/cleitonsaturnino/)
