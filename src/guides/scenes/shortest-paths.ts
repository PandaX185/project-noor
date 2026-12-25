import { predict, fill, trace, order, bug, tile, type Scene } from '../kit';
import { drawGraph, type Pt } from '../draw';

const P: Pt = { A: [64, 96], C: [190, 172], B: [248, 56], D: [404, 128] };
const E: [string, string][] = [['A', 'B'], ['A', 'C'], ['C', 'B'], ['B', 'D'], ['C', 'D']];
const W: Record<string, number> = { 'A-B': 4, 'A-C': 2, 'C-B': 1, 'B-D': 4, 'C-D': 8 };

const drawMap = () => drawGraph(P, E, {
  hotN: ['C'],
  hotE: ['C-B', 'C-D'],
  w: W,
  extra: [
    tile(60, 238, 96, 34, 'A: 0', '', 14),
    tile(168, 238, 96, 34, 'C: 2', 'on', 14),
    tile(276, 238, 96, 34, 'B: ?', 'on', 14),
    tile(384, 238, 96, 34, 'D: 999', '', 14),
  ],
});

export default [
  {
    h: ['After C is settled, what is dist[B]?', 'بعد ما C تتثبّت، dist[B] بقت كام؟'],
    p: ['A has been settled with time 0, and its cables gave B 4 and C 2. C is the nearest unsettled station, so it is settled next with time 2, and now its own cables are relaxed: C–B costs 1 and C–D costs 8. The boxes under the map show `dist` just before those two cables are relaxed. What does `dist[B]` become?', 'A اتثبّتت على 0، وكابلاتها ادّت B وقت 4 وC وقت 2. وC هي أقرب محطة لسه مش منتهية، فعلشان كده اتثبّتت بعدها بوقت 2، ودلوقتي كابلاتها بتتروّح: C–B وزنها 1 وC–D وزنها 8. الصناديق اللي تحت الخريطة فيها `dist` قبل ما الكابلين دول يتروّحوا. `dist[B]` بقت كام؟'],
    do: ['pick the new time for B.', 'اختار الوقت الجديد لـ B.'],
    hint: ['A route that ends with the cable C–B costs dist[C] plus the weight of that cable. Compare that number with the 4 that B already has.', 'الطريق اللي بينتهي بكابل C–B تكلفته dist[C] زايد وزن الكابل. قارن الرقم ده مع الـ 4 اللي B عندها بالفعل.'],
    more: ['dist[B] = dist[C] + 1 = 2 + 1 = 3, which is smaller than the 4 that A offered, so B drops to 3 and `before[B]` becomes C. In the same round D gets 2 + 8 = 10 (it was still at 999); then B, settled at 3, lowers D to 3 + 4 = 7. D at 10 was only an offer, not a promise: that is exactly why a station is final only once it is settled. Notice the edge C–A as well: A is already done, so walking back to it can never improve anything and it is skipped.', 'dist[B] = dist[C] + 1 = 2 + 1 = 3، وده أصغر من الـ 4 اللي عرضتها A، فعلشان كده B تنزل لـ 3 و`before[B]` تبقى C. وفي نفس الجولة D تاخد 2 + 8 = 10 (كانت لسه على 999)؛ وبعدين B اللي اتثبّتت على 3 تنزّل D لـ 3 + 4 = 7. الـ 10 اللي كانت على D كانت عرض مش وعد نهائي: وعشان كده المحطة مبتتحسمش غير لما تتثبّت. وبالمناسبة بص على الحافة C–A كمان: A خلصت خلاص، فالمشي وراها عمره ما بيحسّن حاجة وبيتعدّى عليها.'],
    stage: predict({
      h: 270,
      draw: () => drawMap(),
      ask: ['What does dist[B] become after C relaxes its cables?', 'dist[B] بقت كام بعد ما C تريّح كابلاتها؟'],
      opts: [['3', '3'], ['4', '4'], ['5', '5']],
      a: 0,
      ok: ['3. dist[B] = dist[C] + 1 = 2 + 1 = 3, which beats the 4 from A, so B drops to 3 before its own turn comes.', '3. dist[B] = dist[C] + 1 = 2 + 1 = 3، وده بيغلب الـ 4 اللي جت من A، فعلشان كده B تنزل لـ 3 قبل ما دورها ييجي.'],
      no: ['The new route to B ends with the cable C–B, which costs 1. Add 1 to dist[C], the time of the station being settled, not to old dist[B].', 'الطريق الجديد لـ B بينتهي بكابل C–B اللي وزنه 1. زوّد 1 على dist[C]، وقت المحطة اللي بتتثبّت، مش على dist[B] القديمة.'],
    }),
  },
  {
    h: ['Put one round of Dijkstra in order', 'رتّب جولة واحدة من الـ Dijkstra'],
    p: ['Dijkstra is a small recipe that repeats one round until nothing is left to settle. The five pieces of a round are listed here in a jumbled order. Press them in the order the code runs them, starting from the setup that happens once before the loop.', 'الـ Dijkstra وصفة صغيرة بتكرّر جولة واحدة لحد ما مفيش حاجة تفضل تتثبّت. الخمس قطع بتوع الجولة متعلّين هنا بترتيب مبعثر. دوس عليهم بالترتيب اللي الكود بيشغّلهم بيه، بداية من التحضير اللي بيحصل مرة واحدة قبل اللفة.'],
    do: ['press the pieces in order.', 'دوس على القطع بالترتيب.'],
    hint: ['Nothing can be picked before every station has a starting time. And a station is marked done before its cables are relaxed, never after: once it is done, nothing is allowed to change its time again.', 'مفيش حاجة تتختار قبل ما كل المحطات يبقى ليها وقت بداية. والمحطة بتتعلّم إنها خلصت قبل ما كابلاتها تتروّح، مش بعد كده: أول ما تخلص، مفيش حاجة مسموح لها تغيّر وقتها تاني.'],
    more: ['Setup once: fill every distance with 999 and set the start to 0. Then each round: pick the unsettled station with the smallest time, mark it done, relax its cables, and repeat. The loop stops when the nearest unsettled station is still at 999 (nothing reachable is left), or earlier if you only want one goal and stop as soon as it is settled. On the warehouse map the rounds pick A (0), C (2), B (3), D (7), E (9), and after E is settled the next scan finds nobody below 999.', 'التحضير مرة واحدة: املأ كل المسافات بـ 999 وحط البداية على 0. وبعدين كل جولة: اختار المحطة اللي مش منتهية وأصغر وقت، علّمها إنها خلصت، ريّح كابلاتها، وكرّر. واللفة بتقف لما أقرب محطة مش منتهية تفضل لسه على 999 (يعني مفيش حاجة متوصّل بيها فاضلة)، أو بدري لو إنت عايز هدف واحد بس وبتوقف أول ما يتثبّت. وعلى خريطة المخزن الجولات بتختار A (0)، C (2)، B (3)، D (7)، E (9)، وبعد ما E تتثبّت البحث الجاي مش بيلاقي حد أقل من 999.'],
    stage: order({
      items: [
        ['Fill dist with 999 and set dist[start] = 0', 'املأ dist بـ 999 وحط dist[start] = 0'],
        ['Pick the unsettled station with the smallest dist', 'اختار المحطة اللي مش منتهية وأصغر dist'],
        ['Mark it done: its time is final', 'علّمها إنها خلصت: وقتها بقى نهائي'],
        ['Relax its cables: new = dist[u] + w, update dist[v] if smaller', 'ريّح كابلاتها: new = dist[u] + w، وحدّث dist[v] لو أصغر'],
        ['Stop when no unsettled station has a time below 999', 'قف لما مفيش محطة لسه مش منتهية وقتها أقل من 999'],
      ],
      mix: [3, 1, 4, 0, 2],
      ok: ['Fill, pick, mark, relax, stop: that is Dijkstra. Marking comes before relaxing because a settled station is final, and nothing may improve it again. The scan for the smallest time runs again after every relaxation, so a station that just got a better offer is chosen next.', 'املأ، اختار، علّم، ريّح، قف: ده الـ Dijkstra. التعليم بييجي قبل الترويح لأن المحطة اللي خلصت بقت نهائية، ومفيش حاجة مسموح لها تحسّنها تاني. والبحث عن أصغر وقت بيشتغل تاني بعد كل ترويحة، فعلشان كده أي محطة لسه اتقدم لها عرض أحسن بتتختار هي الجاية.'],
      no: ['Think about one round: what has to be filled before any station can be picked, and what do you do with the station you picked before you look at its cables?', 'فكّر في جولة واحدة: إيه اللي لازم يتملى قبل ما أي محطة تتختار، وبتعمل إيه في المحطة اللي اخترتها قبل ما تبص على كابلاتها؟'],
    }),
  },
  {
    h: ['Follow Dijkstra on the four-station map', 'امشي ورا Dijkstra على خريطة الأربع محطات'],
    p: ['This is `dijkstra` called on the four-station map: A is joined to B (4) and C (2), B is joined to C (1) and D (4), and C is joined to D (8). Step through it with the Next line button and watch `dist` and `done` change. What does the last line print?', 'ده الـ `dijkstra` بينادى على خريطة الأربع محطات: A متوصّلة بـ B (4) وC (2)، وB متوصّلة بـ C (1) وD (4)، وC متوصّلة بـ D (8). امشي عليه بزرار السطر الجاي وشوف `dist` و`done` بيتغيّروا. آخر سطر بيطبع إيه؟'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['The scan takes the unsettled station with the smallest dist: A first, then C (2 beats B at 4). After C is settled B becomes 3 and D becomes 10; then B is next and lowers D to 7.', 'البحث بياخد المحطة اللي مش منتهية وأصغر dist: A الأول، وبعدين C (2 بتغلب B اللي على 4). وبعد ما C تتثبّت B تبقى 3 وD تبقى 10؛ وبعدين B هي الجاية وتنزّل D لـ 7.'],
    more: ['Dijkstra settles A (0), C (2), B (3), D (7), and prints {A: 0, B: 3, C: 2, D: 7}. D was at 10 after C and then dropped to 7 after B: a time is final only once its station is marked done. The record comes out in key order (A, B, C, D, the order the keys were added to it), not in the order the stations were settled.', 'الـ Dijkstra بيثبّت A (0)، C (2)، B (3)، D (7)، وبيطبع {A: 0, B: 3, C: 2, D: 7}. الـ D كانت على 10 بعد C وبعدين نزلت لـ 7 بعد B: الوقت مبيفضلش نهائي غير لما المحطة بتاعته تتعلّم إنها خلصت. والسجل بيطلع بترتيب المفاتيح (A، B، C، D، بالترتيب اللي المفاتيح اتضافت بيه)، مش بترتيب تثبيت المحطات.'],
    stage: trace({
      src: 'g = {}\ng["A"] = {"B": 4, "C": 2}\ng["B"] = {"A": 4, "C": 1, "D": 4}\ng["C"] = {"A": 2, "B": 1, "D": 8}\ng["D"] = {"B": 4, "C": 8}\nfunction dijkstra(g, start):\n  dist = {}\n  done = {}\n  for name in g:\n    dist[name] = 999\n  dist[start] = 0\n  for round in range(0, length(g)):\n    u = ""\n    best = 999\n    for name in g:\n      if not (name in done):\n        if dist[name] < best:\n          best = dist[name]\n          u = name\n    if u == "":\n      break\n    done[u] = true\n    for v in g[u]:\n      new = dist[u] + g[u][v]\n      if new < dist[v]:\n        dist[v] = new\n  return dist\nprint(dijkstra(g, "A"))',
      ok: ['{A: 0, B: 3, C: 2, D: 7}. A is settled at 0, C at 2, B at 3 (after C beats the 4 that A offered) and D at 7 (after B beats the 10 that C offered).', '{A: 0, B: 3, C: 2, D: 7}. A بتتثبّت على 0، وC على 2، وB على 3 (بعد ما C غلبت الـ 4 اللي عرضتها A)، وD على 7 (بعد ما B غلبت الـ 10 اللي عرضتها C).'],
    }),
  },
  {
    h: ['What gets stored when a cable improves a time?', 'إيه اللي بيتخزّن لما كابل يحسّن وقت؟'],
    p: ['This is the same Dijkstra on the four-station map. The blank is the line that actually writes an improved time into `dist`. Pick the value that makes the program print `{A: 0, B: 3, C: 2, D: 7}`.', 'ده نفس الـ Dijkstra على خريطة الأربع محطات. الفراغ هو السطر اللي بيكتب فعلًا الوقت المحسّن جوّه `dist`. اختار القيمة اللي بتخلّي البرنامج يطبع `{A: 0, B: 3, C: 2, D: 7}`.'],
    do: ['pick the value.', 'اختار القيمة.'],
    hint: ['The candidate time is computed on the line before: `new = dist[u] + g[u][v]`. The assignment should store exactly that candidate, and the `if` already checked that it is better than the old value.', 'الوقت المرشّح بيتحسب في السطر اللي قبله: `new = dist[u] + g[u][v]`. والإسناد المفروض يخزّن المرشّح ده بالظبط، والـ `if` خلاص اتأكد إنه أحسن من القديم.'],
    more: ['`new`: it holds dist[u] + g[u][v], the time of the best route found so far that ends with the cable u–v, and the `if new < dist[v]` guard lets it through only when it beats the old time. Both calls print {A: 0, B: 3, C: 2, D: 7}. `dist[u]` stores the time of the station being settled, so every neighbour would claim to be as close as u: the record comes out {A: 0, B: 0, C: 0, D: 0}. `g[u][v]` stores just the weight of this one cable: the record comes out {A: 0, B: 1, C: 2, D: 4}, which forgets everything it took to reach u.', '`new`: هي فيها dist[u] + g[u][v]، وقت أحسن طريق اتلقي لحد دلوقتي وبينتهي بكابل u–v، والشرط `if new < dist[v]` بيعدّيها بس لما تغلب الوقت القديم. والناتج {A: 0, B: 3, C: 2, D: 7}. أما `dist[u]` فتخزّن وقت المحطة اللي بتتثبّت، فكل جار هيدّعي إنه قريب زي u: والسجل يطلع {A: 0, B: 0, C: 0, D: 0}. و`g[u][v]` بتخزّن وزن الكابل الواحد بس: والسجل يطلع {A: 0, B: 1, C: 2, D: 4}، وده بينسى كل اللي اتاخد عشان نوصل لـ u.'],
    stage: fill({
      src: 'g = {}\ng["A"] = {"B": 4, "C": 2}\ng["B"] = {"A": 4, "C": 1, "D": 4}\ng["C"] = {"A": 2, "B": 1, "D": 8}\ng["D"] = {"B": 4, "C": 8}\nfunction dijkstra(g, start):\n  dist = {}\n  done = {}\n  for name in g:\n    dist[name] = 999\n  dist[start] = 0\n  for round in range(0, length(g)):\n    u = ""\n    best = 999\n    for name in g:\n      if not (name in done):\n        if dist[name] < best:\n          best = dist[name]\n          u = name\n    if u == "":\n      break\n    done[u] = true\n    for v in g[u]:\n      new = dist[u] + g[u][v]\n      if new < dist[v]:\n        dist[v] = ___\n  return dist\nprint(dijkstra(g, "A"))',
      opts: ['new', 'dist[u]', 'g[u][v]'],
      goal: '{A: 0, B: 3, C: 2, D: 7}',
      ok: ['new: it holds dist[u] + g[u][v], the candidate time, and the if above it already checked that it is smaller than the old dist[v]. The program prints {A: 0, B: 3, C: 2, D: 7}.', 'new: هي فيها dist[u] + g[u][v]، الوقت المرشّح، والشرط اللي فوق خلاص اتأكد إنه أصغر من dist[v] القديمة. والبرنامج بيطبع {A: 0, B: 3, C: 2, D: 7}.'],
      no: ['The program should print {A: 0, B: 3, C: 2, D: 7}. If every distance comes out as 0, you stored the time of the station being settled. If they come out as single cable weights, you stored the weight of one cable instead of dist[u] plus that weight.', 'البرنامج المفروض يطبع {A: 0, B: 3, C: 2, D: 7}. لو كل المسافات طلعت 0، يبقى خزّنت وقت المحطة اللي بتتثبّت. ولو طلعت أوزان كابل واحد، يبقى خزّنت وزن كابل واحد بدل dist[u] زائد الوزن ده.'],
    }),
  },
  {
    h: ['The start ends up at 7', 'البداية نفسها خلصت على 7'],
    p: ['This Dijkstra program on the five-station warehouse map should print `{A: 0, B: 3, C: 2, D: 7, E: 9}`, but it prints `{A: 7, B: 16, C: 19, D: 11, E: 9}`: even the start ends up at 7. Press the line with the mistake.', 'برنامج الـ Dijkstra ده على خريطة المخزن اللي فيها خمس محطات المفروض يطبع `{A: 0, B: 3, C: 2, D: 7, E: 9}`، بس هو بيطبع `{A: 7, B: 16, C: 19, D: 11, E: 9}`: حتى البداية خلصت على 7. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['Each cable offers a time. Should the code always accept the offer, or only when it is better than the time the station already has?', 'كل كابل بيعرض وقت. المفروض الكود يقبل العرض على طول، ولا بس لما يكون أحسن من الوقت اللي المحطة عندها بالفعل؟'],
    more: ['Line 26 writes `dist[v] = new` without asking whether new is smaller than dist[v]. Once E is settled, its cable back to B offers 9 + 7 = 16, which replaces B\'s good time 3; then C is reached again with 19, D with 11, and at the very end E\'s cable turns A into 7. Put `if new < dist[v]:` in front of the assignment (and indent it under the if) and the record is {A: 0, B: 3, C: 2, D: 7, E: 9} again.', 'السطر 26 بيكتب `dist[v] = new` من غير ما يسأل إذا كان new أصغر من dist[v]. أول ما E تتثبّت، كابلها الراجع لـ B بيعرض 9 + 7 = 16، وده بيبدّل وقت B الحلو 3؛ وبعدين C تتوصل تاني بـ 19، وD بـ 11، وفي الآخر خالص كابل E يخلّي A تبقى 7. حط `if new < dist[v]:` قبل الإسناد (واعمل إزاحة للسطر تحته) والسجل يرجع {A: 0, B: 3, C: 2, D: 7, E: 9} تاني.'],
    stage: bug({
      src: 'g = {}\ng["A"] = {"B": 4, "C": 2}\ng["B"] = {"A": 4, "C": 1, "D": 4, "E": 7}\ng["C"] = {"A": 2, "B": 1, "D": 8, "E": 10}\ng["D"] = {"B": 4, "C": 8, "E": 2}\ng["E"] = {"B": 7, "C": 10, "D": 2}\nfunction dijkstra(g, start):\n  dist = {}\n  done = {}\n  for name in g:\n    dist[name] = 999\n  dist[start] = 0\n  for round in range(0, length(g)):\n    u = ""\n    best = 999\n    for name in g:\n      if not (name in done):\n        if dist[name] < best:\n          best = dist[name]\n          u = name\n    if u == "":\n      break\n    done[u] = true\n    for v in g[u]:\n      new = dist[u] + g[u][v]\n      dist[v] = new\n  return dist\nprint(dijkstra(g, "A"))',
      line: 26,
      ok: ['Line 26, dist[v] = new, runs every time a cable is relaxed, so a worse time overwrites a better one. It belongs inside if new < dist[v]:.', 'السطر 26، dist[v] = new، بيشتغل كل مرة كابل يتروّح، فعلشان كده وقت أوحش بيبدّل وقت أحسن. ومكانه الصح جوّه if new < dist[v]:.'],
      no: ['The loop, the scan for the nearest unsettled station and the done check are all fine: the program does settle A, C, B, D, E in that order. The mistake is in what happens to a station that already has a good time when a worse offer arrives later.', 'اللفة والبحث عن أقرب محطة لسه مش منتهية وفحص الـ done كلهم تمام: البرنامج بيثبّت A، C، B، D، E بالترتيب ده فعلًا. الغلط في اللي بيحصل للمحطة اللي عندها وقت حلو لما يوصلها عرض أوحش بعد كده.'],
    }),
  },
] satisfies Scene[];
