# Cleiton Saturnino dos Santos · Portfólio

[Português](https://cleitonsaturninodossantos.github.io/) · [English](https://cleitonsaturninodossantos.github.io/?lang=en)

Reuni três experiências com papéis distintos. Executei o laboratório orientado do Cloud Trilhas, participei do TCC da equipe Kadmus e estruturei o CRM de Carreira. A simulação é didática e não se conecta a uma conta AWS.

## Execução e testes

Abra index.html em um navegador. A consulta de repositórios públicos só é feita em HTTPS. Na ausência da API, o link do GitHub continua disponível.

- Execute `node test.cjs` com Node 20 ou superior para testar a lógica com dados simulados.
- Em um ambiente virtual Python, instale `pip install playwright==1.51.0` e `playwright install chromium`. Execute `python check.py` para testar as duas larguras, os idiomas e a simulação no navegador.
- O workflow de verificação roda em pushes, pull requests, acionamento manual e semanalmente. Não grava commits nem altera o perfil.

## Cenários interativos

Os exemplos abaixo são simulações no navegador. Nenhum cenário acessa a AWS ou dados de candidatos.

| Estudo | Decisão | Limite da demonstração |
| --- | --- | --- |
| [AWS](https://cleitonsaturninodossantos.github.io/#aws) | Comparar resposta local, porta e rota HTTP com a verificação do balanceador | A resposta local não comprova conectividade externa. |
| [Kadmus](https://cleitonsaturninodossantos.github.io/#kadmus) | Conferir se a capacidade desejada está entre 2 e 6 instâncias | Exemplo parcial de CloudFormation, sem implantação ou teste de carga. |
| [CRM](https://cleitonsaturninodossantos.github.io/#crm) | Distinguir duplicidade de vaga, login pendente e envio confirmado | Eventos e comprovante fictícios, sem integração com o portal. |

Referências técnicas da AWS · [Health checks](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) · [Auto Scaling no CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-autoscaling-autoscalinggroup.html)
