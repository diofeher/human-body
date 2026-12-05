# TODO

Material educativo: animações 3D de exercícios com peso corporal sobre o atlas. Cada exercício ensina
os músculos, o movimento das articulações e a execução. Um push em `main` publica o site.

## Como trabalhar neste projeto
- **Novo exercício:** basta um `src/exercises/<id>.json` (o `id` é o hash da URL) e exportar com
  `tools/convert/build-exercise.sh <asset>` (cerca de 3 min; `RENDERS=<pasta>` grava imagens de
  verificação, **sempre olhar as imagens**: os números não pegam tudo). Os `.glb` e os `.json` de
  `public/exercises/` são gerados; não editar à mão. Exemplos: `bridge.json` (movimento `free`),
  `benchdip.json` (mãos fixas e `props`), `birddog.json` (um pose por braço e perna).
- **Verificação rápida de chão e objetos** (sem resolver músculos, algumas dezenas de segundos para
  vários arquivos): `CLEARANCE_ONLY=a.json,b.json` (ver `tools/convert/exercise.py`).
- **Lado esquerdo:** é o direito espelhado no espaço da sala. Se o corpo estiver deslocado ou deitado
  de lado, o exportador espelha a posição (`side_world`); ver a abdução.
- **Commits e PRs:** sem linhas de atribuição a IA (regra do projeto). Todo exercício novo entra com
  `reviewed: false`.
- **Testes:** `npm test`. Um checkout em `.claude/worktrees/` dentro do repositório não deve ser
  coletado (excluído na configuração).

## Exercícios (19 pedidos)
Publicados: agachamento, avanço parado, flexão de braços (#2); ponte de glúteos e elevação de
panturrilha (#3); bom-dia, terra unilateral, abdução deitado, cadeirinha, prancha e mergulho no banco
(#4); perdigueiro e inseto morto (#7).

Faltam 9, por ordem de recomendação:
1. **Coluna que dobra e cabeça que gira** (abdominal curto, abdominal completo, super-homem).
   Proposta: dividir o esqueleto em três peças: pelve (sacro, L1–L5 hoje no `trunk`), tórax (T1–T12,
   costelas, esterno, e braços presos a ele) e cabeça (crânio e C1–C7), com articulações em T12/L1 e
   em C7. Os músculos do tronco passam a ter pesos entre as peças (como `hipFemur`). Também resolve a
   cabeça que atravessa o chão na ponte e que encosta no chão no perdigueiro.
2. **Escápula e clavícula móveis** (barra fixa, remada invertida, flexão pike, elevação de braços,
   polichinelo, burpee). Muda todos os exercícios com braço (flexão e mergulho hoje deixam a escápula
   parada). Precisa de design e de decisão antes de começar. Barra fixa e remada também precisam de
   uma barra (`props`) e de mãos que seguram.

## Pendências
- Ponte: o crânio fica até 85 mm abaixo do chão no topo. O teste (`KNOWN_BELOW_FLOOR_MM`) permite esse
  valor; remover a exceção quando a cabeça girar.
- Perdigueiro: a cabeça acompanha o tronco e encosta no chão.
- Perdigueiro e inseto morto mostram só um lado (braço direito e perna esquerda); a instrução manda
  trocar o lado na repetição seguinte.
- Bom-dia: uma ponta dos isquiotibiais se afasta das outras perto da pelve no fundo.
- Mergulho: os dedos são retos e passam da borda do banco; escápula e clavícula não se movem.
- Prancha: o abdômen não se deforma (isométrico, tronco rígido).
- Agachamento: pontas dos isquiotibiais atravessam o glúteo no fundo; glúteos se encontram no meio;
  dobra no topo do reto femoral; borda do glúteo irregular.
- Flexão: escápula e clavícula não se movem.
- Avanço: mostra só a perna direita à frente.
- Verificação automática: só compara músculos com os ossos listados em `solids` de cada exercício
  (por exemplo, a flexão não compara com as costelas) e os objetos (`props`) não entram na colisão
  muscular. O chão e os `props` são verificados só contra ossos.
- O teste de saltos dos músculos permite 2,5 mm para membros parados (`maxJumpNoPushMm`).
- Testar em um celular de verdade.
- Antes de adicionar versões erradas do movimento, permitir mais de um movimento por exercício.
- O nome de cada exercício na barra de navegação é ordenado por nome; não há ordem didática.

## Antes de publicar para outras pessoas
- Revisão dos movimentos, das instruções de execução, dos erros comuns e dos músculos por um
  profissional qualificado (fisioterapeuta ou profissional de educação física). A aprovação de
  2026-11-27 cobre só agachamento, avanço e flexão; os outros 10 continuam "não revisado".
- O destaque indica os músculos normalmente usados, não mede a ativação.
- Verificar a licença de qualquer material novo (modelos, capturas de movimento).
- Qualquer mudança no movimento, nas orientações, nos erros comuns ou nos músculos pede nova revisão.

## Documentos
Design e plano de cada etapa em `docs/superpowers/specs/` e `docs/superpowers/plans/`.
