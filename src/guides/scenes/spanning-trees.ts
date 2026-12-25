import { predict, fill, trace, order, bug, label, type Scene } from '../kit';
import { drawGraph, type Pt } from '../draw';

const P: Pt = { A: [64, 150], B: [205, 60], C: [195, 245], D: [360, 245], E: [410, 120] };
const E: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['B', 'E'], ['D', 'E']];
const W: Record<string, number> = { 'A-B': 3, 'A-C': 2, 'B-C': 1, 'B-D': 5, 'C-D': 8, 'C-E': 6, 'B-E': 7, 'D-E': 2 };

const drawMap = () => drawGraph(P, E, {
  hotE: ['B-C', 'A-C', 'D-E'],
  w: W,
  extra: [
    label(240, 276, 'sorted cables: B-C 1, A-C 2, D-E 2, A-B 3', 'm dim', 12),
    label(240, 296, 'then: B-D 5, C-E 6, B-E 7, C-D 8', 'm dim', 12),
  ],
});

export default [
  {
    h: ['Which cable does Kruskal keep next?', 'أنهي كابل Kruskal هتضمه بعد كده؟'],
    p: ['This is the warehouse map from the lesson, with the prices in thousands of pounds. Kruskal has already kept B–C (1), A–C (2) and D–E (2); those three cables are highlighted, and the lines under the map list the cables in sorted order. The next cable on the list is A–B (3). Kruskal checks it, and if it skips it, checks the one after. Which cable is the next one that Kruskal keeps?', 'دي خريطة المخزن بتاعة الدرس، والأسعار بالألف جنيه. Kruskal ضمّت خلاص B–C (1) وA–C (2) وD–E (2)؛ والتلات كابلات دول متعلّمين، والسطرين اللي تحت الخريطة فيهم الكابلات مرتّبة. والكابل اللي بعدهم في الليستة هو A–B (3). Kruskal بتبص عليه، ولو سيبته بتبص على اللي بعده. أنهي كابل هو اللي Kruskal هتضمه بعد كده؟'],
    do: ['pick the cable.', 'اختار الكابل.'],
    hint: ['Two stations are in the same group when you can already reach one from the other along kept cables. A cable whose ends are in the same group is skipped; the first cable whose ends are in different groups is kept.', 'المحطتين بيبقوا في نفس المجموعة لما تقدر توصل من واحدة للتانية بالكابلات اللي اتضمّت. والكابل اللي طرفيه في نفس المجموعة بيتساب؛ وأول كابل طرفيه في مجموعتين مختلفتين بيتاخد.'],
    more: ['A–B (3) is checked first and skipped: A, C and B are already joined through A–C and B–C, so A–B would close the loop A–C–B. The next cable is B–D (5): B is in the group {A, B, C} and D is in {D, E}, so Kruskal keeps it and the two groups become one. That is the fourth cable, 1 + 2 + 2 + 5 = 10 thousand pounds. The three cables left (C–E 6, B–E 7, C–D 8) all have their two ends in that one big group now, so all three are skipped.', 'A–B (3) هي أول واحدة تتشاف وبتتساب: A وC وB خلاص متوصلين عن طريق A–C وB–C، فعلشان كده A–B كانت هتقفل الدايرة A–C–B. والكابل اللي بعدها هو B–D (5): B في مجموعة {A, B, C} وD في {D, E}، فعلشان كده Kruskal بتضمه والمجموعتين يبقوا واحدة. ده الكابل الرابع، 1 + 2 + 2 + 5 = 10 آلاف جنيه. والتلات كابلات اللي فضلوا (C–E 6 وB–E 7 وC–D 8) طرفيهم كلهم بقوا في المجموعة الكبيرة دي، فعلشان كده التلاتة بيتسابوا.'],
    stage: predict({
      h: 310,
      draw: () => drawMap(),
      ask: ['Which cable does Kruskal keep next?', 'أنهي كابل Kruskal هتضمه بعد كده؟'],
      opts: [['A–B (3)', 'A–B (3)'], ['B–D (5)', 'B–D (5)'], ['C–E (6)', 'C–E (6)']],
      a: 1,
      ok: ['B–D (5). A–B (3) comes first on the list, but both its ends are already in the group {A, B, C}, so it is skipped; B–D joins {A, B, C} with {D, E} and is kept. Total: 10 thousand pounds.', 'B–D (5). الـ A–B (3) هي الأولى في الليستة، بس طرفيها خلاص في مجموعة {A, B, C}، فعلشان كده بتتساب؛ وB–D بتضم {A, B, C} مع {D, E} وبتتاخد. المجموع: 10 آلاف جنيه.'],
      no: ['Look at the groups the three kept cables have built: {A, B, C} and {D, E}. A cable is kept only when its two ends are in different groups.', 'بص على المجموعات اللي التلات كابلات اللي اتضمّت بنوها: {A, B, C} و{D, E}. الكابل بيتاخد بس لما طرفيه يكونوا في مجموعتين مختلفتين.'],
    }),
  },
  {
    h: ['Put Kruskal\'s rounds in order', 'رتّب جولات Kruskal'],
    p: ['Kruskal\'s algorithm is a short recipe: prepare the cables, then walk the list doing the same check on every cable. The six steps are listed here in a jumbled order. Press them in the order the code runs them.', 'خوارزمية Kruskal وصفة قصيرة: حضّر الكابلات، وبعدين امشي على الليستة وعمل نفس الفحص على كل كابل. الست خطوات متعلّين هنا بترتيب مبعثر. دوس عليهم بالترتيب اللي الكود بيشغّلهم بيه.'],
    do: ['press the steps in order.', 'دوس على الخطوات بالترتيب.'],
    hint: ['Nothing can be compared before the groups exist, and no cable can be taken before the list is sorted. Inside the walk, the two roots are looked up first; the decision about keeping or skipping the cable comes after.', 'مفيش حاجة تتقارن قبل ما المجموعات تبقى موجودة، ومفيش كابل يتاخد قبل ما الليستة تترتب. وجوّه المشية، الجذرين بيتجابوا الأول؛ وبعدين بييجي القرار إن الكابل يتاخد ولا يتساب.'],
    more: ['Prepare: every cable once with its price, sorted from cheapest to dearest, and every station in its own group. Then for each cable: find the roots of its two ends. Different roots: keep it and union the two groups. Same root: skip it, because it would close a loop. On the warehouse map, B–C (1), A–C (2) and D–E (2) pass the test, A–B (3) fails it, B–D (5) passes it, and the rest fail. Four cables, 10 thousand pounds.', 'حضّر: كل كابل مرة واحدة مع سعره، مرتّبين من الأرخص للأغلى، وكل محطة في مجموعتها. وبعدين لكل كابل: هات جذري طرفيه. جذرين مختلفين: خد الكابل ووَحّد المجموعتين. نفس الجذر: سيبه، لأنه هيعمل دايرة. وعلى خريطة المخزن، B–C (1) وA–C (2) وD–E (2) بيعدّوا الاختبار، وA–B (3) بتفشل فيه، وB–D (5) بتعدّي، والباقي بيفشلوا. أربع كابلات، 10 آلاف جنيه.'],
    stage: order({
      items: [
        ['List every cable once with its price', 'اكتب كل كابل مرة واحدة مع سعره'],
        ['Sort the cables from cheapest to dearest', 'رتّب الكابلات من الأرخص للأغلى'],
        ['Start with every station in its own group', 'ابدأ وكل محطة في مجموعتها'],
        ['Take the next cable and find the roots of its two ends', 'خد الكابل اللي بعده وهات جذر طرفيه'],
        ['Different roots: keep the cable and union the two groups', 'جذرين مختلفين: خد الكابل ووَحّد المجموعتين'],
        ['Same root: skip the cable, it would make a loop', 'نفس الجذر: سيب الكابل، كان هيعمل دايرة'],
      ],
      mix: [3, 5, 1, 0, 4, 2],
      ok: ['List, sort, start groups, find roots, keep and union on different roots, skip on the same root. The two middle steps are the heart of Kruskal: the roots from find decide everything, and union only happens when the cable is kept.', 'اكتب، رتّب، ابدأ المجموعات، هات الجذور، خد ووَحّد لو الجذور مختلفة، سيب لو الجذرين واحد. الخطوتين اللي في النص هما قلب Kruskal: الجذور اللي بتيجي من find هي اللي بتحدّد كل حاجة، والـ union بيحصل بس لما الكابل يتاخد.'],
      no: ['Think about how the cables become ready: you cannot skip or keep a cable before the list is ordered, and the roots of its ends have to be known before you can compare them.', 'فكّر إزاي الكابلات بتبقى جاهزة: مش ممكن تسيب أو تاخد كابل قبل ما الليستة تترتب، ولازم تعرف جذري طرفيه قبل ما تقارنهم.'],
    }),
  },
  {
    h: ['Follow Prim as the tree grows from A', 'امشي ورا Prim والشجرة بتكبر من A'],
    p: ['This is `prim` from the lesson called on the five-station map, starting at A. Step through it with the Next line button. In each round the inner loops look for the cheapest cable leaving the tree, and `intree[bv] = true` brings in the station at its outside end. What does the last line print?', 'ده الـ `prim` بتاع الدرس بينادى على خريطة الخمس محطات، بداية من A. امشي عليه بزرار السطر الجاي. في كل جولة اللفّتين اللي جوّه بيدوّروا على أرخص كابل خارج من الشجرة، و`intree[bv] = true` بتدخّل المحطة اللي في طرفه اللي برّه. آخر سطر بيطبع إيه؟'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['In each round look only at cables with one end in `intree` and the other end outside it. A–B (3) never qualifies once both A and B are inside, which is why it is never picked.', 'في كل جولة بص بس على الكابلات اللي طرفها جوّه `intree` وطرفها التاني برّه. والـ A–B (3) عمرها ما تنفع أول ما A وB يبقوا الاتنين جوّه، وعشان كده عمرها ما بتتاخد.'],
    more: ['The list is ["A-C 2", "C-B 1", "B-D 5", "D-E 2"], total 10. A–C (2) brings in C; C–B (1) brings in B; the cables leaving {A, B, C} are B–D (5), B–E (7), C–D (8) and C–E (6), so B–D (5) brings in D; finally D–E (2) brings in E. Four rounds for five stations: n - 1 cables. Starting from C would pick the same four cables in a different order, C–B (1), C–A (2), B–D (5), D–E (2), and the total would still be 10.', 'الليستة هي ["A-C 2", "C-B 1", "B-D 5", "D-E 2"]، والمجموع 10. الـ A–C (2) تدخّل C؛ والـ C–B (1) تدخّل B؛ والكابلات الخارجة من {A, B, C} هي B–D (5) وB–E (7) وC–D (8) وC–E (6)، فعلشان كده B–D (5) تدخّل D؛ وفي الآخر D–E (2) تدخّل E. أربع جولات لخمس محطات: n - 1 كابل. والبداية من C كانت هتاخد نفس الأربع كابلات بترتيب مختلف، C–B (1) وC–A (2) وB–D (5) وD–E (2)، والمجموع يفضل 10.'],
    stage: trace({
      src: 'g = {}\ng["A"] = {"B": 3, "C": 2}\ng["B"] = {"A": 3, "C": 1, "D": 5, "E": 7}\ng["C"] = {"A": 2, "B": 1, "D": 8, "E": 6}\ng["D"] = {"B": 5, "C": 8, "E": 2}\ng["E"] = {"B": 7, "C": 6, "D": 2}\nfunction prim(g, start):\n  intree = {}\n  intree[start] = true\n  picked = []\n  for round in range(0, length(g) - 1):\n    best = 999\n    bu = ""\n    bv = ""\n    for u in g:\n      if u in intree:\n        for v in g[u]:\n          if not (v in intree):\n            if g[u][v] < best:\n              best = g[u][v]\n              bu = u\n              bv = v\n    if bu == "":\n      break\n    intree[bv] = true\n    edge = bu + "-" + bv + " " + text(best)\n    picked.add(edge)\n  return picked\nprint(prim(g, "A"))',
      ok: ['["A-C 2", "C-B 1", "B-D 5", "D-E 2"]. Four cables, 2 + 1 + 5 + 2 = 10: the tree grows A to C to B to D to E, always along the cheapest cable leaving it.', '["A-C 2", "C-B 1", "B-D 5", "D-E 2"]. أربع كابلات، 2 + 1 + 5 + 2 = 10: الشجرة بتكبر من A لـ C لـ B لـ D لـ E، ودايمًا على أرخص كابل خارج منها.'],
    }),
  },
  {
    h: ['When may Kruskal keep a cable?', 'إمتى Kruskal تضم الكابل؟'],
    p: ['This is the `kruskal` function from the lesson on the five-station map; it returns the total price of the cables it keeps. The blank is the condition that decides whether a cable joins the plan or is skipped. Pick the condition that makes the program print `10`.', 'ده الـ `kruskal` بتاع الدرس على خريطة الخمس محطات؛ الدالة بترجّع السعر الكلي للكابلات اللي بتضمها. والفراغ هو الشرط اللي بيحدّد الكابل داخل الخطة ولا بيتساب. اختار الشرط اللي بيخلّي البرنامج يطبع `10`.'],
    do: ['pick the condition.', 'اختار الشرط.'],
    hint: ['The cable is welcome only when its two ends are in different groups. `ra` and `rb` are the roots of its two ends, from `find`: the same root means the same group.', 'الكابل مرحّب بيه بس لما طرفيه يكونوا في مجموعتين مختلفتين. والـ `ra` و`rb` هما جذري طرفيه، من `find`: نفس الجذر معناه نفس المجموعة.'],
    more: ['`ra != rb`: the roots are different, so the cable joins two groups without making a loop; it is kept and the groups are merged with `parent[ra] = rb`. The program prints 10. `ra == rb` is the opposite test: it throws away every cable that joins two different groups, so no cable is ever kept and the function returns 0. `e[1] != e[2]` compares the station names at the two ends of the cable, which are always different, so every cable is kept, loops included: the function returns 34.', '`ra != rb`: الجذرين مختلفين، فالكابل بيضم مجموعتين من غير ما يعمل دايرة؛ بيتاخد والمجموعتين بيتدمجوا بـ `parent[ra] = rb`. والبرنامج بيطبع 10. أما `ra == rb` فهو الاختبار بالعكس: بيرمي كل كابل بيضم مجموعتين مختلفتين، فعلشان كده مفيش كابل بيتاخد أصلًا والدالة بترجّع 0. و`e[1] != e[2]` بتقارن أسماء المحطات في طرفي الكابل، وهما دايمًا مختلفين، فعلشان كده كل الكابلات بتتاخد، بالدواير: والدالة بترجّع 34.'],
    stage: fill({
      src: 'g = {}\ng["A"] = {"B": 3, "C": 2}\ng["B"] = {"A": 3, "C": 1, "D": 5, "E": 7}\ng["C"] = {"A": 2, "B": 1, "D": 8, "E": 6}\ng["D"] = {"B": 5, "C": 8, "E": 2}\ng["E"] = {"B": 7, "C": 6, "D": 2}\nfunction find(parent, x):\n  while parent[x] != x:\n    x = parent[x]\n  return x\nfunction kruskal(g):\n  edges = []\n  for u in g:\n    for v in g[u]:\n      if u < v:\n        edges.add([g[u][v], u, v])\n  edges.sort()\n  parent = {}\n  for name in g:\n    parent[name] = name\n  total = 0\n  for e in edges:\n    ra = find(parent, e[1])\n    rb = find(parent, e[2])\n    if ___:\n      parent[ra] = rb\n      total = total + e[0]\n  return total\nprint(kruskal(g))',
      opts: ['ra != rb', 'ra == rb', 'e[1] != e[2]'],
      goal: '10',
      ok: ['ra != rb: keep the cable only when its ends have different roots, that is, when they are in different groups. B–C, A–C, D–E and B–D are kept, and the program prints 10.', 'ra != rb: خد الكابل بس لما طرفيه يكونوا بجذرين مختلفين، يعني في مجموعتين مختلفتين. وB–C وA–C وD–E وB–D بيتاخدوا، والبرنامج بيطبع 10.'],
      no: ['The program should print 10. If you got 0, no cable was kept at all: check which side of the test the different groups are on. If you got 34, every cable was kept, loops included: the test must look at the groups of the ends, not at the names of the stations.', 'البرنامج المفروض يطبع 10. لو طلعلك 0، يبقى مفيش كابل اتاخد أصلًا: بص على أنهي ناحية في الاختبار فيها المجموعات المختلفة. ولو طلعلك 34، يبقى كل الكابلات اتاخدت، بالدواير: الاختبار لازم يبص على مجموعتي الطرفين، مش على أسماء المحطات.'],
    }),
  },
  {
    h: ['Kruskal pays for every cable', 'Kruskal دفعت تمن كل الكابلات'],
    p: ['This Kruskal program on the warehouse map should print `10`: four cables, B–C (1), A–C (2), D–E (2) and B–D (5). Instead it prints `34`, the sum of all eight cables, loops included. Press the line with the mistake.', 'برنامج الـ Kruskal ده على خريطة المخزن المفروض يطبع `10`: أربع كابلات، B–C (1) وA–C (2) وD–E (2) وB–D (5). بس هو بيطبع `34`، مجموع التمانية كابلات كلهم بالدواير. دوس على السطر الغلط.'],
    do: ['pick the line with the mistake.', 'اختار السطر الغلط.'],
    hint: ['Every cable is a possible offer, and each offer should pass one test before the groups are merged. Which test is missing between `find` and `parent[ra] = rb`?', 'كل كابل عرض ممكن، وكل عرض المفروض يعدّي اختبار واحد قبل ما المجموعتين يتدمجوا. أنهي اختبار ناقص بين `find` و`parent[ra] = rb`؟'],
    more: ['Line 25 runs `parent[ra] = rb` for every cable, so the loop test is never asked: A–B (3), C–E (6), B–E (7) and C–D (8) are all added although their ends are already connected. Sum: 1 + 2 + 2 + 3 + 5 + 6 + 7 + 8 = 34. Wrapping the merge in `if ra != rb:` keeps only B–C, A–C, D–E and B–D, and prints 10. Four cables out of eight, and the four missing are exactly the ones that would make loops: A–B closes A–C–B, C–E closes C–B–D–E, B–E closes B–C–E, and C–D closes C–B–D.', 'السطر 25 بيشغّل `parent[ra] = rb` على كل كابل، فعلشان كده اختبار الدايرة عمره ما بيتسأل: A–B (3) وC–E (6) وB–E (7) وC–D (8) كلهم بيتضافوا رغم إن طرفيهم خلاص متوصلين. المجموع: 1 + 2 + 2 + 3 + 5 + 6 + 7 + 8 = 34. ولو لفّيت الدمج جوّه `if ra != rb:` يبقى بس B–C وA–C وD–E وB–D، والبرنامج يطبع 10. أربع كابلات من تمانية، والأربعة اللي ناقصين هما بالظبط اللي كانوا هيعملوا دواير: A–B تقفل A–C–B، وC–E تقفل C–B–D–E، وB–E تقفل B–C–E، وC–D تقفل C–B–D.'],
    stage: bug({
      src: 'g = {}\ng["A"] = {"B": 3, "C": 2}\ng["B"] = {"A": 3, "C": 1, "D": 5, "E": 7}\ng["C"] = {"A": 2, "B": 1, "D": 8, "E": 6}\ng["D"] = {"B": 5, "C": 8, "E": 2}\ng["E"] = {"B": 7, "C": 6, "D": 2}\nfunction find(parent, x):\n  while parent[x] != x:\n    x = parent[x]\n  return x\nfunction kruskal(g):\n  edges = []\n  for u in g:\n    for v in g[u]:\n      if u < v:\n        edges.add([g[u][v], u, v])\n  edges.sort()\n  parent = {}\n  for name in g:\n    parent[name] = name\n  total = 0\n  for e in edges:\n    ra = find(parent, e[1])\n    rb = find(parent, e[2])\n    parent[ra] = rb\n    total = total + e[0]\n  return total\nprint(kruskal(g))',
      line: 25,
      ok: ['Line 25, parent[ra] = rb, runs for every cable without checking the roots. It belongs inside if ra != rb:.', 'السطر 25، parent[ra] = rb، بيشتغل على كل كابل من غير ما يبص على الجذور. ومكانه الصح جوّه if ra != rb:.'],
      no: ['The listing of the cables, the sort, and the two find calls are all right: the program does visit the cables in price order. The mistake is that a cable is merged into the plan even when its two ends already share a root, which is exactly the case that makes a loop.', 'كتابة الكابلات والترتيب ونداءات الـ find التلاتة كلهم تمام: البرنامج بيمشي على الكابلات بترتيب سعرها فعلًا. الغلط إن الكابل بيتدمج في الخطة حتى لو طرفيه خلاص ليهم نفس الجذر، ودي بالظبط الحالة اللي بتعمل دايرة.'],
    }),
  },
] satisfies Scene[];
