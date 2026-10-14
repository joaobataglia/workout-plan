/* Dados da ficha: um objeto por treino, um item por exercício ({ sec } = título de seção) */
const ABS = "Abdômen";
const D = {
  perna: {
    title: "Perna", time: "~50 min",
    weeks: true,
    items: [
      { week: "A", name: "Leg press 45°", tag: "Quadríceps", sets: "3 × 8–12", rest: "2–3 min", int: "RIR 1",
        how: "Pés na parte baixa/média da plataforma, na largura do quadril. Desça até onde o quadril ainda não descola do encosto e empurre pelo meio do pé.",
        tip: "<strong>Coluna:</strong> se a lombar arredondar no fundo, você desceu demais." },
      { week: "B", name: "Leg press unilateral", tag: "Glúteo e quadríceps", sets: "2 × 8–12 / perna", rest: "2 min", int: "RIR 1",
        how: "Um pé alto e centralizado na plataforma, o outro fora. Descida funda e controlada, empurrando pelo calcanhar.",
        tip: "<strong>Coluna:</strong> mantenha o quadril colado no encosto o tempo todo." },
      { name: "Hip thrust", tag: "Glúteo", sets: "2–3 × 8–12", rest: "2 min", int: "RIR 1",
        how: "Costas apoiadas no banco na altura das escápulas, carga no quadril, pés na largura do quadril e afastados o suficiente para a canela ficar vertical no topo. Suba até alinhar tronco e coxas e segure 1s.",
        tip: "Queixo para baixo e costelas fechadas, para não arquear a lombar no topo." },
      { name: "Flexora sentada", tag: "Posterior de coxa", sets: "3 × 8–12", rest: "1,5 min", int: "Falha",
        how: "Rolo logo acima do tornozelo e coxa bem travada. Incline levemente o tronco à frente para alongar mais o posterior. Desça devagar.",
        tip: "Na última série, ao falhar, continue com parciais na parte alongada." },
      { name: "Cadeira extensora", tag: "Quadríceps", sets: "2 × 12–15", rest: "1,5 min", int: "Falha",
        how: "Joelho alinhado com o eixo da máquina. Desça em 2–3s até o joelho bem dobrado, sem tirar o glúteo do banco, e suba sem pressa de travar em cima.",
        tip: "A parte de baixo é a que mais rende. Se o encosto reclinar, use-o mais para trás: alonga o reto femoral." },
      { name: "Panturrilha no leg press", tag: "Panturrilha", sets: "3 × 10–15", rest: "1 min", int: "Falha",
        how: "Ponta dos pés na borda de baixo da plataforma, joelhos estendidos sem travar. Desça o calcanhar ao máximo e segure 1–2s no alongamento. Suba até a ponta, sem quicar.",
        tip: "Joelho esticado trabalha a panturrilha inteira; sentado pega quase só o sóleo. A pausa embaixo tira o rebote do tendão e deixa o trabalho no músculo." },
      { name: "Adutora", tag: "Interno da coxa", sets: "2 × 10–15", rest: "1 min", int: "Falha",
        how: "Abra devagar até um alongamento confortável, segure 1s aberto e feche sem bater as almofadas." },
      { sec: ABS },
      { name: "Roda abdominal (ab wheel)", tag: "Reto abdominal", sets: "3 × 8–12", rest: "1,5 min", int: "RIR 1",
        how: "De joelhos, role para frente com abdômen e glúteo contraídos. Vá até onde consegue sem a lombar afundar e volte puxando com o abdômen.",
        tip: "<strong>Coluna:</strong> se sentir a lombar, encurte a amplitude. Ela cresce com as semanas." },
      { name: "Lenhador na polia", tag: "Oblíquos", sets: "2 × 12 / lado", rest: "1 min", int: "RIR 1",
        how: "Polia alta, de lado para a máquina. Puxe na diagonal até o quadril oposto, braços quase estendidos. A rotação vem do quadril e da parte alta das costas, com os pés girando junto. Volte devagar.",
        tip: "<strong>Coluna:</strong> lombar firme, sem torcer nela. Quem gira é o quadril." }
    ]
  },
  peito: {
    title: "Peito e costas", time: "~60 min",
    items: [
      { name: "Supino inclinado com halteres", tag: "Peito superior", sets: "3 × 6–10", rest: "2–3 min", int: "RIR 1–2",
        how: "Banco a 30°, escápulas juntas e para baixo. Desça até os halteres na linha do peito com bom alongamento, cotovelos a uns 45° do tronco." },
      { name: "Puxada frontal", tag: "Dorsais", sets: "3 × 8–12", rest: "2 min", int: "RIR 1–2",
        how: "Pegada um pouco mais aberta que os ombros. Puxe levando os cotovelos em direção ao quadril, até o peito alto.",
        tip: "Em cima, estenda os braços por completo e segure 1s no alongamento." },
      { name: "Supino reto (máquina ou barra)", tag: "Peito", sets: "2–3 × 6–10", rest: "2–3 min", int: "RIR 1",
        how: "Escápulas retraídas, pés firmes no chão. Desça controlado até o peito e empurre sem tirar os ombros do banco." },
      { name: "Remada apoiada no peito", tag: "Costas", sets: "3 × 8–12", rest: "2 min", int: "RIR 1",
        how: "Máquina ou T-bar com apoio. Peito colado no apoio o tempo todo. Puxe com os cotovelos, aperte as escápulas e estenda bem na volta.",
        tip: "<strong>Coluna:</strong> substitui a remada curvada, que carrega a lombar." },
      { name: "Crucifixo na polia ou peck deck", tag: "Peito", sets: "2 × 10–15", rest: "1,5 min", int: "Falha",
        how: "Cotovelos levemente flexionados e fixos. Abra até alongar bem o peito e feche apertando no meio." },
      { name: "Pullover na polia", tag: "Dorsais", sets: "2 × 12–15", rest: "1,5 min", int: "Falha",
        how: "Corda ou barra reta na polia alta, tronco levemente inclinado, braços quase estendidos. Traga até as coxas e volte até alongar em cima." },
      { sec: ABS },
      { name: "Abdominal na polia", tag: "Reto abdominal", sets: "3 × 10–15", rest: "1,5 min", int: "RIR 1",
        how: "Ajoelhado, corda atrás da cabeça. Enrole a coluna levando os cotovelos aos joelhos, sem mexer o quadril.",
        tip: "Progrida a carga como em qualquer outro exercício." }
    ]
  },
  bracos: {
    title: "Ombro, bíceps e tríceps", time: "~55 min",
    items: [
      { name: "Desenvolvimento com halteres sentado", tag: "Ombro", sets: "3 × 6–10", rest: "2–3 min", int: "RIR 1–2",
        how: "Banco quase vertical, costas no encosto. Desça até os cotovelos na linha dos ombros e empurre para cima.",
        tip: "<strong>Coluna:</strong> não arqueie a lombar para empurrar mais carga." },
      { name: "Elevação lateral na polia", tag: "Ombro lateral", sets: "3 × 10–15", rest: "1,5 min", int: "Falha",
        how: "Polia baixa, cabo passando por trás do corpo. Suba até a altura do ombro, liderando com o cotovelo." },
      { pair: 1, name: "Rosca inclinada com halteres", tag: "Bíceps", sets: "3 × 8–12", rest: "—", int: "RIR 1",
        how: "Banco a 45–60°, braços pendurados atrás do tronco. Suba sem trazer o cotovelo à frente." },
      { pair: 1, name: "Tríceps francês na polia", tag: "Tríceps", sets: "3 × 8–12", rest: "1,5–2 min", int: "RIR 1",
        how: "De costas para a polia, corda atrás da cabeça. Estenda os braços acima da cabeça, cotovelos apontando para frente.",
        tip: "Acima da cabeça gera mais hipertrofia que o pulley." },
      { pair: 2, name: "Rosca scott", tag: "Bíceps", sets: "2 × 10–15", rest: "—", int: "Falha",
        how: "Axila encaixada no apoio. Desça até quase estender o braço e suba sem tirar o cotovelo do banco." },
      { pair: 2, name: "Tríceps corda", tag: "Tríceps", sets: "2 × 10–15", rest: "1,5 min", int: "Falha",
        how: "Cotovelos colados ao corpo. Estenda e abra a corda embaixo." },
      { name: "Crucifixo invertido (peck deck)", tag: "Ombro posterior", sets: "2 × 12–15", rest: "1 min", int: "Falha",
        how: "De frente para a máquina, braços quase estendidos. Abra para trás até a linha dos ombros." },
      { sec: ABS },
      { name: "Elevação de pernas pendurado", tag: "Reto abdominal (ênfase inferior)", sets: "3 × 10–15", rest: "1,5 min", int: "Falha",
        how: "Pendurado na barra fixa ou na paralela. Suba as pernas e enrole o quadril no final, em vez de só levantar.",
        tip: "Se a pegada cansar antes do abdômen, use a paralela (cadeira do capitão)." }
    ]
  }
};
