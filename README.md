[![Portfólio de Cleiton Saturnino](capa.svg)](https://cleitonsaturninodossantos.github.io/)

# Meu portfólio de Cloud, suporte e automação


[Visite meu site](https://cleitonsaturninodossantos.github.io/) · [English site](https://cleitonsaturninodossantos.github.io/?lang=en) · [Meu perfil no GitHub](https://github.com/CleitonSaturninoDosSantos) · [Testes](https://github.com/CleitonSaturninoDosSantos/cleitonsaturninodossantos.github.io/actions/workflows/check.yml)

Presto serviços de suporte em AWS e automação comercial. Quando um cliente relata uma falha, verifico em que ponto o processo parou, analiso os registros e testo a correção. Neste portfólio, mostro como tomo essas decisões em cinco projetos com três cenários interativos cada.

Em [AWS](https://cleitonsaturninodossantos.github.io/#aws), por exemplo, dá para alternar entre um erro 404, uma conexão recusada e uma resposta 200. Em cada situação, explico o que consigo concluir e o que ainda preciso conferir.

Na seção [Formação](https://cleitonsaturninodossantos.github.io/#formacao), explico o que apliquei nos projetos e compartilho meu [certificado de 300 horas](assets/escola-da-nuvem.pdf). Também conto [como cheguei à tecnologia](https://cleitonsaturninodossantos.github.io/#about).

## O que trouxe para o site

| Projeto | O que fiz | O que mostro na simulação |
| --- | --- | --- |
| [AWS Cloud Labs](https://cleitonsaturninodossantos.github.io/#aws) | Configurei a camada web em um laboratório orientado. | Comparo rota, porta e resposta HTTP. |
| [Portal de matrículas](https://cleitonsaturninodossantos.github.io/#kadmus) | Apresentei o problema de negócio no TCC da equipe Kadmus. | Verifico o limite de 2 a 6 instâncias na proposta da equipe. |
| [CRM de Carreira](https://cleitonsaturninodossantos.github.io/#crm) | Organizei minha busca por emprego. | Distingo uma vaga repetida, um login pendente e um envio confirmado. |
| [INPLANTA](https://cleitonsaturninodossantos.github.io/#inplanta) | Configurei a captação de contatos e desenhei a etapa de qualificação. | Mostro quando pergunto pelo bairro, peço confirmação ou encaminho ao corretor. |
| [CRM Kadmus](https://cleitonsaturninodossantos.github.io/#saas) | Desenhei regras de acesso para equipes comerciais. | Comparo o contato 42 de duas empresas e a consulta sem vínculo. |

Usei dados fictícios nos 15 cenários. Tudo acontece no navegador, sem acessar uma conta AWS, enviar mensagens ou consultar a base de clientes.

## Como construí a experiência

- **Interface.** Usei HTML, CSS e JavaScript. Organizei os cenários por links diretos e mantive a escolha do visitante ao alternar entre português e inglês.
- **Identidade.** Usei meu retrato e meu monograma CS em uma abertura azul. Os botões principais levam aos projetos e ao exemplo de integração de contatos. A seção clara reúne as credenciais e seus links de validação.
- **Leitura.** Em [motion.js](assets/motion.js), mantive a pausa durante a navegação na mesma aba quando o armazenamento de sessão está disponível. Dei prioridade à preferência de movimento reduzido do sistema. Hospedei as fontes e as imagens junto com o site.
- **GitHub.** Consultei a API pública apenas em HTTPS. Mantive o link para o perfil disponível mesmo quando a consulta falha.

Também criei uma [página de serviços com simulador de funil](marketing/README.md) para mostrar a consultores imobiliários como comparo anúncios pelo custo de cada visita e de cada venda.

Nos [cases imobiliários](https://cleitonsaturninodossantos.github.io/cases/), mostro como tratei a duplicidade de cadastros na Inplanta, organizei o acompanhamento na Riva e adaptei as chamadas dos anúncios de Hugo Dias. Cada história tem um endereço próprio.

## Como testo no meu computador

Na raiz do projeto, inicio o servidor com Python e abro [a página local](http://127.0.0.1:8000/).

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

Em outro terminal, uso Node.js 20 ou superior e um ambiente virtual Python ativo.

~~~sh
node test.cjs
python scripts/check_docs.py
python -m pip install playwright==1.51.0
python -m playwright install chromium
python check.py
~~~

Com [Node.js](test.cjs), verifico as escolhas, os idiomas e a resposta da página quando a API está indisponível. Com [Playwright e Chromium](check.py), testo a navegação, o movimento, as simulações e a calculadora em telas de 320 a 1920 px. Também configurei o [GitHub Actions](.github/workflows/check.yml) para repetir as verificações em pushes, pull requests, execução manual e na rotina semanal.

[Meu guia de qualidade e arquitetura](docs/QUALITY.md) · [Robots](robots.txt) · [Sitemap](sitemap.xml) · [Health checks](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) · [Auto Scaling](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-autoscaling-autoscalinggroup.html)

## English

I built this bilingual portfolio so recruiters can follow my reasoning through five projects. Each scenario runs in the browser with fictional data. I used JavaScript, CSS, SVG and WebGL for the interface, and I check navigation, motion controls and calculations with Node.js and Playwright.

---

[Meu perfil](https://github.com/CleitonSaturninoDosSantos) · [Meu portfólio](https://cleitonsaturninodossantos.github.io/) · [LinkedIn](https://www.linkedin.com/in/cleitonsaturnino/)
