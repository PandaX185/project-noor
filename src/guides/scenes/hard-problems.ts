import { predict, fill, trace, order, bug, label, type Scene } from '../kit';
import { drawGraph, type Pt } from '../draw';

/* Scene 1: a new four-stop map for the same search. */
const P: Pt = { A: [80, 150], B: [390, 70], C: [390, 230], D: [250, 150] };
const E: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D']];
const W: Record<string, number> = { 'A-B': 1, 'A-C': 5, 'B-C': 2, 'A-D': 6, 'B-D': 4, 'C-D': 3 };


export default [
  {
    h: ['How many routes, and how cheap?', 'كام طريق، وأرخصهم بكام؟'],
    p: ['Here is a new, smaller map for the same search from the lesson: four stops, the depot at A, and the minutes on each road. The search starts at A with A marked as visited, tries every order of the other three stops, adds the drive home, and counts every route it completes. Before you run it: what do its two prints show? (First the number of routes tried, then the cheapest total in minutes.)', 'دي خريطة جديدة أصغر لنفس البحث بتاع الدرس: أربع محطات، والمخزن عند A، والدقايق مكتوبة على كل طريق. البحث بيبدأ من A وA متعلّم عليها إنها اتزارت، وبيجرّب كل ترتيب للتلات محطات التانية، ويزوّد طريق الرجوع، ويعدّ كل طريق بيخلّصه. قبل ما تشغّله: السطرين بتاعته هيطبعوا إيه؟ (الأول عدد الطرق اللي اتجرّبت، وبعده أرخص مجموع بالدقايق.)'],
    do: ['pick the pair.', 'اختار الزوج.'],
    hint: ['The other three stops can come in 3 × 2 × 1 orders, and the drive home always counts. Two different orders can cost the same, and the search counts both.', 'التلات محطات التانية ممكن ييجوا بـ 3 × 2 × 1 ترتيب، وطريق الرجوع دايمًا محسوب. وترتيبين مختلفين ممكن يتكلّفوا نفس الحاجة، والبحث بيعدّ الاتنين.'],
    more: ['Six routes, because with the start fixed the other three stops can come in 3 × 2 × 1 = 6 orders. Add up each one with the drive home: A–B–C–D–A = 1 + 2 + 3 + 6 = 12; A–B–D–C–A = 1 + 4 + 3 + 5 = 13; A–C–B–D–A = 5 + 2 + 4 + 6 = 17; A–C–D–B–A = 5 + 3 + 4 + 1 = 13; A–D–B–C–A = 6 + 4 + 2 + 5 = 17; A–D–C–B–A = 6 + 3 + 2 + 1 = 12. The best is 12, and two orders reach it: one is the reverse of the other (the same round trip, driven the other way round). The search does not know that, so `best["tours"]` ends at 6, not 3, and `best["cost"]` is 12. The winning route is the first one that got there, A–B–C–D; the second 12 is not smaller than 12, so it does not replace it. The program prints `6 12` and `["A", "B", "C", "D"]`. With 6 routes instead of 24, the whole search finishes in fewer steps than Sahl allows.', 'ست طرق، لأن البداية ثابتة والتلات محطات التانية ممكن ييجوا بـ 3 × 2 × 1 = 6 ترتيبات. اجمع كل واحد مع طريق الرجوع: A–B–C–D–A = 1 + 2 + 3 + 6 = 12؛ A–B–D–C–A = 1 + 4 + 3 + 5 = 13؛ A–C–B–D–A = 5 + 2 + 4 + 6 = 17؛ A–C–D–B–A = 5 + 3 + 4 + 1 = 13؛ A–D–B–C–A = 6 + 4 + 2 + 5 = 17؛ A–D–C–B–A = 6 + 3 + 2 + 1 = 12. الأحسن 12، وترتيبين وصلوا لها: واحد منهم هو عكس التاني (نفس اللفة بس بالاتجاه التاني). البحث مش عارف ده، فعلشان كده `best["tours"]` بتخلص عند 6 مش 3، و`best["cost"]` هي 12. والطريق الكسبان هو أول واحد وصل، A–B–C–D؛ والتانية 12 مش أصغر من 12، فعلشان كده مش بتحل محلها. والبرنامج بيطبع `6 12` وبعدين `["A", "B", "C", "D"]`. بست طرق بدل 24، البحث كله بيخلص في خطوات أقل من حد Sahl.'],
    stage: predict({
      h: 310,
      draw: () => drawGraph(P, E, { w: W }),
      ask: ['What do the two prints show?', 'السطرين هيطبعوا إيه؟'],
      opts: [['3 12', '3 12'], ['6 12', '6 12'], ['6 13', '6 13'], ['24 12', '24 12']],
      a: 1,
      ok: ['6 12: six routes, cheapest 12 minutes. A–B–C–D–A costs 1 + 2 + 3 + 6 = 12, and so does its reverse A–D–C–B–A (6 + 3 + 2 + 1). The search meets 12 twice and counts both, so it completes 6 routes and keeps 12 as the best (and A–B–C–D as the winning route).', '6 12: ست طرق، وأرخصهم 12 دقيقة. A–B–C–D–A بتكلّف 1 + 2 + 3 + 6 = 12، وعكسها A–D–C–B–A (6 + 3 + 2 + 1) زيّها. البحث بيقابل 12 مرتين ويعدّ الاتنين، فعلشان كده بيخلّص 6 طرق ويسيب 12 كأحسن مجموع (وA–B–C–D كطريق كسبان).'],
      no: ['Every route is an order of B, C, D plus the drive home, so there are 3 × 2 × 1 = 6 of them; 24 is the count for the five-stop map. Two orders share the cheapest total of 12: A–B–C–D–A and A–D–C–B–A. 13 is the cost of A–B–D–C–A, which is not the cheapest.', 'كل طريق هو ترتيب لـ B وC وD مع طريق الرجوع، فعلشان كده هما 3 × 2 × 1 = 6 طرق؛ أما 24 فده عدد خريطة الخمس محطات. وترتيبين بيتشاركوا أرخص مجموع 12: A–B–C–D–A وA–D–C–B–A. والـ 13 ده تكلفة A–B–D–C–A، اللي مش أرخص واحد.'],
      reveal: (v) => {
        v.append(label(240, 280, 'A → B → C → D → A = 1 + 2 + 3 + 6 = 12', 'm', 16), label(240, 302, 'A → D → C → B → A = 6 + 3 + 2 + 1 = 12', 'm', 16));
      },
    }),
  },
  {
    h: ['Put the route search in order', 'رتّب بحث الطرق'],
    p: ['The search that tries every route is a short recipe: prepare the map, then walk down one branch, trying, comparing and undoing. The six steps are listed here in a jumbled order. Press them in the order the code in the lesson runs them.', 'البحث اللي بيجرّب كل طريق وصفة قصيرة: حضّر الخريطة، وبعدين امشي في فرع واحد، وجرّب وقارن وارجع. الست خطوات متعلّين هنا بترتيب مبعثر. دوس عليهم بالترتيب اللي الكود بتاع الدرس بيشغّلهم بيه.'],
    do: ['press the steps in order.', 'دوس على الخطوات بالترتيب.'],
    hint: ['Inside the function the first question is whether the route is already complete; only when it is not does the loop look for a neighbour. After the deeper call returns, the step that put a stop on the route is undone (its partner step, the marking, happened before the call).', 'جوّه الدالة أول سؤال هو: الطريق كمل خلاص؟ ولو لأ بس، اللفة تدوّر على جار تروحله. ولما النداء اللي جوّه يرجع، الخطوة اللي حطّت المحطة في الطريق بتترجع عنها (والخطوة اللي علّمت عليها حصلت قبل النداء).'],
    more: ['Map, start, complete-route check, pick a neighbour, mark and go deeper, undo on the way back. The complete-route check comes first because a full route cannot go deeper: it has nothing left to add, only the leg home to pay for. And every "go deeper" has an undo waiting after the call returns: without `path.pop()` and `seen[nxt] = false`, the next neighbour would be added on top of the old route, and the map would be tried with the wrong list.', 'الخريطة، البداية، اختبار إن الطريق كمل، اختيار الجار، علّم وكمّل جوّه، وارجع في الخطوة وإنت راجع. اختبار إن الطريق كمل بتيجي الأول لأن الطريق الكامل مش ممكن يكمّل: مفيش حاجة فاضلة يتضاف، بس طريق الرجوع اللي يتدفع. وكل "كمّل جوّه" مستنيه تراجع بعد ما النداء يرجع: من غير `path.pop()` و`seen[nxt] = false`، الجار اللي بعده كان هيتضاف فوق الطريق القديم، والخريطة تتجرّب بليستة غلط.'],
    stage: order({
      items: [
        ['Write the map as a record: each stop lists its neighbours and minutes', 'اكتب الخريطة record: كل محطة فيها جيرانها ودقايق الطريق'],
        ['Start the route at A, with A already marked as visited', 'ابدأ الطريق من A، وA متعلّم عليها إنها اتزارت خلاص'],
        ['Route holds every stop: add the drive home and compare with the best total', 'الطريق بقى فيه كل المحطات: زوّد طريق الرجوع وقارن بأحسن مجموع'],
        ['Otherwise take the next neighbour that is not visited yet', 'غير كده خد الجار اللي بعده اللي لسه ما اتزارش'],
        ['Mark it visited, add it to the route, and call search to go deeper', 'علّم عليه إنه اتزار، ضيفه للطريق، ونادي search تكمّل جوّه'],
        ['When the call returns, pop the stop from the route and mark it unvisited', 'لما النداء يرجع، شيل المحطة من الطريق وعلّم عليها إنها ما اتزارتش'],
      ],
      mix: [3, 5, 1, 0, 4, 2],
      ok: ['Map, start, complete-route check, pick a neighbour, mark and go deeper, undo on the way back. The complete-route check comes first because a full route has nothing left to add, only the leg home to pay for. And every "go deeper" has an undo waiting after the call returns: that is the choose, explore, undo pattern of backtracking.', 'الخريطة، البداية، اختبار إن الطريق كمل، اختيار الجار، علّم وكمّل جوّه، وارجع في الخطوة وإنت راجع. اختبار إن الطريق كمل بتيجي الأول لأن الطريق الكامل مفيش حاجة فاضلة يتضافها، بس طريق الرجوع اللي يتدفع. وكل "كمّل جوّه" مستنيه تراجع بعد ما النداء يرجع: ده نمط اختار، استكشف، ارجع بتاع الـ backtracking.'],
      no: ['Think about the function `search`: the first thing it asks is whether the route already has every stop. Picking a neighbour only happens when the answer is no, and whatever was marked and added before the call has to be undone after the call returns.', 'فكّر في الدالة `search`: أول حاجة بتسألها هي هل الطريق فيه كل المحطات خلاص. اختيار الجار بيحصل بس لما الإجابة تبقى لأ، وأي حاجة اتعلّمت واتضافت قبل النداء لازم تترجع بعد ما النداء يرجع.'],
    }),
  },
  {
    h: ['Follow the search to the winning route', 'امشي ورا البحث لحد الطريق الكسبان'],
    p: ['This is the search from code 1, on the five-stop map. Step through it with the Next line button. The first branch goes A → B → C → D → E, compares 22 with 999, and then the search starts backing up and trying other orders. What do the last two lines print when the search finally returns to the top?', 'ده البحث بتاع الكود 1 على خريطة الخمس محطات. امشي عليه بزرار السطر الجاي. أول فرع بيمشي A → B → C → D → E، ويقارن 22 بـ 999، وبعدين البحث يبدأ يرجع لورا ويجرّب ترتيبات تانية. آخر سطرين بيطبعوا إيه لما البحث يرجع أخيرًا لأول نداء؟'],
    do: ['step to the last line.', 'كمّل لحد آخر سطر.'],
    hint: ['You do not need to remember every step. Watch `best["cost"]` drop whenever `path` holds five cities, and look at what `best["path"]` refers to at the end: the route list `path` itself keeps changing as the search backs up.', 'مش لازم تفتكر كل خطوة. بص على `best["cost"]` وهي بتنزل كل مرة `path` يبقى فيه خمس مدن، وبص على `best["path"]` بتشاور على إيه في الآخر: ليستة الطريق نفسها `path` بتفضل تتغير والبحث بيرجع.'],
    more: ['The first complete route is A–B–C–D–E–A: 2 + 6 + 4 + 5 + 5 = 22, so `best` drops from 999 to 22. Going back one step and turning left from D gives A–B–C–E–D–A: 2 + 6 + 5 + 5 + 7 = 25, worse. The search keeps backing up and trying 24 orders in all. The winning one, A–B–E–D–C–A, costs 2 + 3 + 5 + 4 + 4 = 18: nothing found later is smaller, so 18 stays as `best["cost"]` and `best["path"]` keeps its copy, ["A", "B", "E", "D", "C"]. The prints are `24 18` and then that list. Note that at the very end the path list is back to ["A"] and `tours` is 24: the count went up once for every completed route, the same 24 as 4! orders of the other four stops.', 'أول طريق كامل هو A–B–C–D–E–A: 2 + 6 + 4 + 5 + 5 = 22، فعلشان كده `best` بتنزل من 999 لـ 22. ارجع خطوة واحدة ولفّ شمال من D تلاقي A–B–C–E–D–A: 2 + 6 + 5 + 5 + 7 = 25، أوحش. البحث يفضل يرجع لورا ويجرّب 24 ترتيب في الآخر. والطريق الكسبان، A–B–E–D–C–A، بيكلّف 2 + 3 + 5 + 4 + 4 = 18: مفيش حاجة اتلقت بعده أصغر، فعلشان كده 18 تفضل `best["cost"]` و`best["path"]` تفضل شايلة نسختها، ["A", "B", "E", "D", "C"]. السطرين بيطبعوا `24 18` وبعدين الليستة دي. وخد بالك إن الليستة في الآخر رجعت ["A"] و`tours` بقت 24: العدّاد زاد مرة لكل طريق كامل، نفس الـ 24 بتاعت 4! ترتيبات للأربع محطات التانية.'],
    stage: trace({
      src: `g = {}
g["A"] = {"B": 2, "C": 4, "D": 7, "E": 5}
g["B"] = {"A": 2, "C": 6, "D": 5, "E": 3}
g["C"] = {"A": 4, "B": 6, "D": 4, "E": 5}
g["D"] = {"A": 7, "B": 5, "C": 4, "E": 5}
g["E"] = {"A": 5, "B": 3, "C": 5, "D": 5}
best = {"cost": 999, "path": [], "tours": 0}
function search(cur, seen, cost, path):
  if length(path) == length(g):
    best["tours"] = best["tours"] + 1
    total = cost + g[cur]["A"]
    if total < best["cost"]:
      best["cost"] = total
      best["path"] = path.copy()
    return nothing
  for nxt in g[cur]:
    if not seen[nxt]:
      seen[nxt] = true
      path.add(nxt)
      more = cost + g[cur][nxt]
      search(nxt, seen, more, path)
      path.pop()
      seen[nxt] = false
seen = {}
for name in g:
  seen[name] = false
seen["A"] = true
search("A", seen, 0, ["A"])
print(best["tours"], best["cost"])
print(best["path"])`,
      ok: ['24 18, then ["A", "B", "E", "D", "C"]. The search tries all 4! = 24 orders of B, C, D, E; the first route costs 22, and A–B–E–D–C–A costs 2 + 3 + 5 + 4 + 4 = 18, which nothing later beats. When the top call returns `path` is back to ["A"], but `best["path"]` holds a copy, so the winning route survives.', '24 18، وبعدين ["A", "B", "E", "D", "C"]. البحث بيجرّب كل 4! = 24 ترتيب لـ B وC وD وE؛ أول طريق بيكلّف 22، وA–B–E–D–C–A بيكلّف 2 + 3 + 5 + 4 + 4 = 18، ومفيش حاجة بعده غلبته. ولما أول نداء يرجع `path` ترجع ["A"]، بس `best["path"]` شايلة نسخة، فعلشان كده الطريق الكسبان بيفضل موجود.'],
    }),
  },
  {
    h: ['Which visited test finds the route?', 'أنهي اختبار زيارة يلاقي الطريق؟'],
    p: ['This is the same search on the five-stop map, with one piece left blank: the test that decides whether a neighbour can be visited. Pick what goes in the blank so that the program prints `24 18` and then the winning route `["A", "B", "E", "D", "C"]`.', 'ده نفس البحث على خريطة الخمس محطات، بس ناقصه حاجة واحدة: الاختبار اللي بيحدّد هل الجار ينفع يتزار. اختار اللي يروح مكان الفراغ بحيث البرنامج يطبع `24 18` وبعدين الطريق الكسبان `["A", "B", "E", "D", "C"]`.'],
    do: ['pick the expression.', 'اختار التعبير.'],
    hint: ['The undo step writes `seen[nxt] = false`; it does not delete the key. So after a backtrack, is the neighbour still a key in `seen`? The test has to ask whether the neighbour is visited right now, not whether it is listed.', 'خطوة الرجوع بتكتب `seen[nxt] = false`، مش بتمسح المفتاح. يعني بعد ما ترجع، الجار لسه مفتاح في `seen`؟ الاختبار لازم يسأل هل الجار متزار دلوقتي، مش هل اسمه موجود.'],
    more: ['`seen[nxt]`: explore the neighbour only when its flag is false right now. `(nxt in seen)` looks like the same question but is not. Every city is a key in `seen` from the start, because the undo step sets `seen[nxt] = false` instead of deleting the key, and `in` answers "is this key there". So `not (nxt in seen)` is false for every neighbour, the loop never goes deeper, no route is ever completed, and the prints are `0 999` and `[]`. `seen[cur]` and `seen["A"]` are always true (the van stands at a visited city), so they fail the same way. This is why the lesson wrote `if not seen[nxt]`: flag checks read the value, `in` reads the key list.', '`seen[nxt]`: استكشف الجار بس لما علمته تبقى false دلوقتي. أما `(nxt in seen)` فشكلها نفس السؤال بس هي مش كده. كل مدينة مفتاح في `seen` من الأول، لأن خطوة الرجوع بتكتب `seen[nxt] = false` بدل ما تمسح المفتاح، و`in` إجابتها \"المفتاح ده موجود؟\". فعلشان كده `not (nxt in seen)` بتبقى false لكل جار، واللفة عمرها ما تكمّل جوّه، ومفيش طريق بيكمل أصلًا، والسطور بتطبع `0 999` و`[]`. و`seen[cur]` و`seen["A"]` دايمًا true (العربية واقفة في مدينة متزارة)، فعلشان كده بيفشلوا بنفس الطريقة. وعشان كده الدرس كتب `if not seen[nxt]`: فحص العلم بيقرا القيمة، و`in` بيقرا ليستة المفاتيح.'],
    stage: fill({
      src: `g = {}
g["A"] = {"B": 2, "C": 4, "D": 7, "E": 5}
g["B"] = {"A": 2, "C": 6, "D": 5, "E": 3}
g["C"] = {"A": 4, "B": 6, "D": 4, "E": 5}
g["D"] = {"A": 7, "B": 5, "C": 4, "E": 5}
g["E"] = {"A": 5, "B": 3, "C": 5, "D": 5}
best = {"cost": 999, "path": [], "tours": 0}
function search(cur, seen, cost, path):
  if length(path) == length(g):
    best["tours"] = best["tours"] + 1
    total = cost + g[cur]["A"]
    if total < best["cost"]:
      best["cost"] = total
      best["path"] = path.copy()
    return nothing
  for nxt in g[cur]:
    if not seen[nxt]:
      seen[nxt] = true
      path.add(nxt)
      more = cost + g[cur][nxt]
      search(nxt, seen, more, path)
      path.pop()
      seen[nxt] = false
seen = {}
for name in g:
  seen[name] = false
seen["A"] = true
search("A", seen, 0, ["A"])
print(best["tours"], best["cost"])
print(best["path"])`.replace('if not seen[nxt]:', 'if not ___:'),
      opts: ['seen[nxt]', '(nxt in seen)', 'seen[cur]', 'seen["A"]'],
      goal: '24 18|["A", "B", "E", "D", "C"]',
      ok: ['seen[nxt]. The neighbour is explored only when its flag is false right now; the program tries 24 routes, prints 24 18, and ends with ["A", "B", "E", "D", "C"].', 'seen[nxt]. الجار بيتستكشف بس لما علمته تبقى false دلوقتي؛ والبرنامج بيجرّب 24 طريق، ويطبع 24 18، وينتهي بـ ["A", "B", "E", "D", "C"].'],
      no: ['The visited test is the problem. `in` asks whether the key exists, and after a backtrack the key is still there with the value false, so any test built on `in` finds no neighbour at all and the search completes 0 routes. If the count is 0, try the test that reads the flag itself.', 'المشكلة في اختبار الزيارة. `in` بيسأل هل المفتاح موجود، وبعد الرجوع المفتاح لسه موجود وقيمته false، فعلشان كده أي اختبار مبني على `in` مش هيلاقي ولا جار والبحث يخلّص 0 طريق. لو العدّاد طلع 0، جرّب الاختبار اللي بيقرا العلم نفسه.'],
    }),
  },
  {
    h: ['Right total, missing route', 'المجموع صح، والطريق ضايع'],
    p: ['This search on the five-stop map prints `24 18` on its first line, which is right: 24 routes tried, cheapest 18 minutes. But the second line prints `["A"]`: the winning route is the bare depot, not the five cities the van drove through. One line holds the mistake. Press it.', 'البحث ده على خريطة الخمس محطات بيطبع `24 18` في السطر الأول، وده صح: 24 طريق اتجرّبوا، وأرخصهم 18 دقيقة. بس السطر التاني بيطبع `["A"]`: الطريق الكسبان طلع المخزن لوحده، مش الخمس مدن اللي العربية مشيت فيهم. فيه سطر واحد فيه الغلطة. دوس عليه.'],
    do: ['pick the line with the mistake.', 'اختار السطر الغلط.'],
    hint: ['The search updates `best["cost"]` and `best["path"]` at the same moment, and the total comes out right, so the comparison and the sum are fine. Look at what the route entry is given: the same list object that keeps being popped and appended to while the search backtracks?', 'البحث بيحدّث `best["cost"]` و`best["path"]` في نفس اللحظة، والمجموع طالع صح، فعلشان كده المقارنة والجمع تمام. بص على الطريق اللي اتداله: هو نفس الليستة اللي بتتزحلق وتتضاف عليها طول ما البحث بيرجع؟'],
    more: ['Line 14, `best["path"] = path`, stores a reference to the one route list the search reuses. The search then pops back to ["A"] on its way out, and `best["path"]` follows it, because it is the same list. Writing `best["path"] = path.copy()` takes a snapshot of the route at the moment it wins, so the entry keeps ["A", "B", "E", "D", "C"] while `path` goes back to work. The cost is a number, so `best["cost"]` was never in danger; lists handed from one variable to another need `.copy()` whenever they will change later.', 'السطر 14، `best["path"] = path`، بيخزّن إشارة لنفس ليستة الطريق اللي البحث بيعيد استخدامها. وبعدين البحث بيفضل يشيل منها لحد ما ترجع ["A"] في الآخر، و`best["path"]` بتمشي وراها لأنها نفس الليستة. أما `best["path"] = path.copy()` فتاخد صورة للطريق في اللحظة اللي كسب فيها، فعلشان كده `best["path"]` تفضل ["A", "B", "E", "D", "C"] و`path` ترجع تشتغل تاني. المجموع رقم، فعلشان كده `best["cost"]` عمرها ما كانت في خطر؛ الليستات اللي بتتسلّم من متغير لمتغير محتاجة `.copy()` كل ما تكون هتتغير بعدين.'],
    stage: bug({
      src: `g = {}
g["A"] = {"B": 2, "C": 4, "D": 7, "E": 5}
g["B"] = {"A": 2, "C": 6, "D": 5, "E": 3}
g["C"] = {"A": 4, "B": 6, "D": 4, "E": 5}
g["D"] = {"A": 7, "B": 5, "C": 4, "E": 5}
g["E"] = {"A": 5, "B": 3, "C": 5, "D": 5}
best = {"cost": 999, "path": [], "tours": 0}
function search(cur, seen, cost, path):
  if length(path) == length(g):
    best["tours"] = best["tours"] + 1
    total = cost + g[cur]["A"]
    if total < best["cost"]:
      best["cost"] = total
      best["path"] = path.copy()
    return nothing
  for nxt in g[cur]:
    if not seen[nxt]:
      seen[nxt] = true
      path.add(nxt)
      more = cost + g[cur][nxt]
      search(nxt, seen, more, path)
      path.pop()
      seen[nxt] = false
seen = {}
for name in g:
  seen[name] = false
seen["A"] = true
search("A", seen, 0, ["A"])
print(best["tours"], best["cost"])
print(best["path"])`.replace('best["path"] = path.copy()', 'best["path"] = path'),
      line: 14,
      ok: ['Line 14, best["path"] = path, saves the list itself. It should be best["path"] = path.copy(), so the winning route is a snapshot that survives the backtracking.', 'السطر 14، best["path"] = path، بيحفظ الليستة نفسها. المفروض يكون best["path"] = path.copy()، عشان الطريق الكسبان يبقى صورة تفضل موجودة بعد الرجوع.'],
      no: ['The cost line and the comparison are doing their job: 24 and 18 are right. The route is wrong because best["path"] and path are the same list, and path is emptied of extra cities during backtracking. Find the line that saves the route without making a copy.', 'سطر التكلفة والمقارنة شغالين صح: 24 و18 صح. إنما الطريق غلط لأن best["path"] وpath نفس الليستة، وpath بتتخلص من المدن الزيادة وقت الرجوع. دوّر على السطر اللي بيحفظ الطريق من غير ما ياخد نسخة.'],
    }),
  },
] satisfies Scene[];
