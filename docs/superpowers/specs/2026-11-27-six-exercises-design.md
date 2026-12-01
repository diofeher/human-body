# Mais seis exercícios — design

## Intenção
Adicionar bom-dia, terra unilateral, abdução de quadril deitado, cadeirinha, prancha e mergulho
no banco. Como os anteriores, ensinam músculos, movimento das articulações e execução.

## Objetivos e limites
- Todos com `reviewed: false` até revisão por pessoa qualificada. Textos em português, como os atuais.
- Não objetivos: escápula/clavícula móveis, coluna dividida, versões erradas do movimento.
- Não mudar o movimento dos cinco exercícios existentes.
- Anti-objetivo: publicar um exercício que pareça errado. Se um ficar ruim (escápula parada,
  músculo deformado), ele fica de fora e o motivo é informado.
- Mantêm-se as verificações atuais: penetração no osso até 3 mm, sem saltos, até 4 MB por exercício.

## Abordagens
Objetos (parede, banco):
- **A, escolhida:** caixas descritas no JSON, desenhadas pelo navegador e nas imagens de
  verificação. Fáceis de ajustar; aparência simples.
- B: modelar no Blender e exportar no GLB. Qualquer formato; cada ajuste exige nova exportação.
- C: sem objetos. Sem código novo; cadeirinha e mergulho pareceriam flutuar.

Movimento:
- **Escolhida:** estender o movimento `free`.
- Uma função de pose por exercício: ajuste isolado, mas repete os cálculos de braços e pernas.

## Como
- Posições sustentadas: `start` é a posição de entrada e `end` a sustentada; as fases são entrar,
  segurar (`from` = `to` = 1) e sair. Sem código novo no reprodutor.
- Objetos: `"props": [{"box": [largura, altura, profundidade], "at": [x, y, z]}]`, em metros, no
  espaço Y para cima do GLB (o mesmo de `camera.target`), `at` no centro. Cor neutra. Não são
  espelhados; uma caixa centrada em x = 0 serve aos dois lados. Não entram na colisão muscular.
- Extensões de `free`: mãos fixas (prancha, mergulho); apoio nos antebraços (prancha); corpo
  deitado de lado e pernas com movimentos diferentes (abdução). No terra unilateral e na abdução,
  `sides` é `["r", "l"]`, e o teste de assets passa a decidir "dois lados" pelo manifesto/JSON,
  não pelo tipo `lunge`.
- Os dois exercícios unilaterais mostram um só lado trabalhando, como o avanço.
- Cada exercício entra na lista de exercícios, no `build-exercise.sh` e no teste de assets.

## Ordem e entrega
Bom-dia, terra unilateral, abdução, cadeirinha, prancha, mergulho. Um commit por exercício,
um único PR. Atualizar o `TODO.md` (notas antigas sobre branch não mesclado).

## Decisões deixadas para a implementação (propostas)
Músculos (principal / apoio):

| Exercício | Principal | Apoio |
|---|---|---|
| Bom-dia | isquiotibiais, glúteo máximo | eretores da espinha |
| Terra unilateral | glúteo máximo, isquiotibiais | glúteo médio, eretores |
| Abdução deitado | glúteo médio e mínimo | tensor da fáscia lata |
| Cadeirinha | quadríceps | glúteo máximo |
| Prancha | reto do abdome, oblíquos | transverso, glúteo máximo, quadríceps |
| Mergulho | tríceps | peitoral maior, deltoide (parte clavicular) |

Músculos do tronco acompanham o tronco rígido, sem deformar. Ângulos, tempos, orientações,
erros comuns, câmeras e medidas das caixas são ajustados com as imagens de verificação.
