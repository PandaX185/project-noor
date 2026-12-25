import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const outfits = () => [
  label(240, 22, 'an outfit = one shirt + one pair of trousers', 'm dim', 12),
  tile(110, 64, 120, 42, '3 shirts', 'on', 16),
  label(200, 72, '×', 'm', 26),
  tile(300, 64, 140, 42, '4 trousers', 'on', 15),
  label(240, 112, 'each shirt goes with every pair', 'm dim', 12),
  label(240, 138, 'how many outfits?', 'm', 15),
];

export default [
  {
    h: ['Shirts and trousers', 'قمصان وبناطيل'],
    p: ['A wardrobe has 3 shirts and 4 pairs of trousers. Every outfit is one shirt together with one pair of trousers. How many different outfits can you make?', 'دولاب فيه 3 قمصان و4 بناطيل. كل طقم هو قميص واحد مع بنطلون واحد. تقدر تعمل كام طقم مختلف؟'],
    do: ['pick the number of outfits.', 'اختار عدد الأطقم.'],
    hint: ['For each of the 3 shirts there are 4 pairs of trousers that go with it. That is 3 groups of 4, not 3 plus 4.', 'لكل قميص من الـ 3 فيه 4 بناطيل تمشي معاه. يعني 3 مجموعات كل واحدة فيها 4، مش 3 زائد 4.'],
    more: ['The product rule: step 1 (the shirt) has 3 choices, step 2 (the trousers) has 4 choices, so together there are 3 × 4 = 12 outfits. Adding gives 7, which would only make sense if an outfit were a shirt OR a pair of trousers, never both.', 'قاعدة الضرب: الخطوة 1 (القميص) فيها 3 اختيارات، والخطوة 2 (البنطلون) فيها 4 اختيارات، فالاتنين مع بعض 3 × 4 = 12 طقم. إنما الجمع بيدّي 7، واللي كان هيبقى صح بس لو الطقم كان قميص أو بنطلون، مش الاتنين مع بعض.'],
    stage: predict({
      h: 158,
      draw: () => outfits(),
      ask: ['3 shirts and 4 pairs of trousers: how many outfits?', '3 قمصان و4 بناطيل: فيه كام طقم؟'],
      opts: [['7', '7'], ['12', '12'], ['24', '24']],
      a: 1,
      ok: ['12 outfits: 3 × 4. Each of the 3 shirts can be worn with each of the 4 pairs of trousers.', '12 طقم: 3 × 4. كل قميص من الـ 3 يتحط مع أي بنطلون من الـ 4.'],
      no: ['Not that one. The choices multiply because both are used together: 3 groups of 4.', 'مش دي. الاختيارات بتتضرب لأن الاتنين بيستخدموا مع بعض: 3 مجموعات كل واحدة 4.'],
    }),
  },
  {
    h: ['Order the podium count', 'رتّب عدّ المتصدرين'],
    p: ['Five runners race, and gold, silver and bronze medals go to the first three, in order. Four sentences describe how to count the possible podiums. Press them in the right order.', 'خمسة عدّائين بيتسابقوا، وميداليات الدهب والفضة والبرونز بتروح لأول تلاتة بالترتيب. أربع جمل بيوصفوا طريقة عد المتصدرين الممكنين. دوس عليهم بالترتيب الصح.'],
    do: ['press the sentences in order.', 'دوس على الجمل بالترتيب.'],
    hint: ['After each medal is given, that runner is no longer free for the next place. Start with gold: all 5 runners are still available.', 'بعد كل ميدالية الرقم ده مش متاح للمكان اللي بعده. ابدأ بالدهب: الخمسة لسه متاحين.'],
    more: ['Gold has 5 choices. Silver then has 4, because the gold runner cannot take it too. Bronze has 3. The product rule gives 5 × 4 × 3 = 60 possible podiums. If the order of the three medalists did not matter, you would divide by 3! = 6 ways to arrange them, and get C(5, 3) = 10.', 'الدهب ليه 5 اختيارات. وبعده الفضة ليها 4، لأن اللي خد الدهب مش هياخدها كمان. والبرونز ليه 3. قاعدة الضرب بتدّي 5 × 4 × 3 = 60 مجموعة متصدرين ممكنة. ولو ترتيب التلاتة ميفرقش، كنت هتقسم على 3! = 6 ترتيبات ليهم، وتطلع C(5, 3) = 10.'],
    stage: order({
      items: [
        ['Gold: pick 1 of the 5 runners', 'الدهب: اختار واحد من الـ 5'],
        ['Silver: pick 1 of the 4 runners left', 'الفضة: اختار واحد من الـ 4 الباقيين'],
        ['Bronze: pick 1 of the 3 runners left', 'البرونز: اختار واحد من الـ 3 الباقيين'],
        ['Multiply: 5 × 4 × 3 = 60 podiums', 'اضرب: 5 × 4 × 3 = 60 مجموعة متصدرين'],
      ],
      mix: [1, 3, 0, 2],
      ok: ['5 × 4 × 3 = 60: each medal takes one runner out of the pool, so the choices fall 5, 4, 3.', '5 × 4 × 3 = 60: كل ميدالية بتشيل عدّاء من المجموعة، فالاختيارات بتنزل 5 و4 و3.'],
      no: ['Think about which medal is decided first, and which runners are still free after that. The multiplication comes last.', 'فكّر أنهي ميدالية بتتحدد الأول، ومين لسه متاح بعد كده. والضرب بييجي في الآخر.'],
    }),
  },
  {
    h: ['Watch the factorial loop', 'شوف loop الـ factorial'],
    p: ['`fact(n)` multiplies every whole number from 1 up to n. Step through it with n = 5 and watch `total` change on every pass. What is returned at the end?', '`fact(n)` بتضرب كل الأعداد الصحيحة من 1 لحد n. امشي عليها خطوة خطوة بـ n = 5 وشوف `total` بتتغير إزاي في كل لفّة. بترجّع إيه في الآخر؟'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['`total` starts at 1, then gets multiplied by 1, 2, 3, 4 and 5 in turn. Multiplying by 1 leaves it unchanged.', '`total` بتبدأ من 1، وبعدين بتتضرب في 1 و2 و3 و4 و5 بالترتيب. الضرب في 1 مش بيغيّرها.'],
    more: ['It prints `120`. `total` goes 1 → 1 → 2 → 6 → 24 → 120 as `i` runs from 1 to 5. That is 5! = 5 × 4 × 3 × 2 × 1. Starting `total` at 0 instead would print 0, which is a classic bug.', 'بتطبع `120`. الـ `total` بتمشي 1 → 1 → 2 → 6 → 24 → 120 مع `i` من 1 لـ 5. وده 5! = 5 × 4 × 3 × 2 × 1. لو بدأت `total` من 0 مكانش هتطبع غير 0، وده بَجّ كلاسيكي.'],
    stage: trace({
      src: 'function fact(n):\n  total = 1\n  for i in range(1, n + 1):\n    total = total * i\n  return total\nprint(fact(5))',
      ok: ['It prints 120: total is multiplied by 1, 2, 3, 4, 5 in turn, so 5! = 120.', 'بتطبع 120: الـ total بتتضرب في 1 و2 و3 و4 و5 بالترتيب، يبقى 5! = 120.'],
    }),
  },
  {
    h: ['Finish the handshake counter', 'كمّل عدّ السلامات'],
    p: ['`choose(n, k)` counts the ways to pick k items out of n when order does not matter. `top` is the product n × (n − 1) × ... for k factors, and `bottom` is k!. Pick the expression for the blank so that `choose(5, 2)` prints 10 and `choose(10, 3)` prints 120.', '`choose(n, k)` بتعد طرق اختيار k حاجة من n لما الترتيب ميفرقش. الـ `top` هو حاصل ضرب n × (n − 1) × ... لـ k عامل، والـ `bottom` هو k!. اختار التعبير اللي يحل محل الخانة عشان `choose(5, 2)` تطبع 10 و`choose(10, 3)` تطبع 120.'],
    do: ['pick the return expression.', 'اختار تعبير الـ return.'],
    hint: ['Ordered picks overcount every group by k! ways: the same k items can be arranged in k! orders. To remove that overcount, divide.', 'الاختيارات المرتبة بتعد كل مجموعة k! مرة زيادة: نفس الـ k عناصر ممكن يترتبوا بـ k! طريقة. عشان تشيل العد الزيادة، اقسم.'],
    more: ['`top // bottom` divides 20 by 2 and gets 10 handshakes among five people. `top - bottom` subtracts k! instead of dividing by it, and plain `top` counts ordered picks: 20 for choose(5, 2) and 720 for choose(10, 3). Whole-number division `//` keeps the result exact.', '`top // bottom` بتقسم 20 على 2 وتطلع 10 سلامات بين خمسة أشخاص. `top - bottom` بتطرح k! بدل ما تقسم عليها، و`top` لوحدها بتعد الاختيارات المرتبة: 20 لـ choose(5, 2) و720 لـ choose(10, 3). والقسمة الصحيحة `//` بتحافظ على النتيجة مظبوطة.'],
    stage: fill({
      src: 'function choose(n, k):\n  top = 1\n  for i in range(0, k):\n    top = top * (n - i)\n  bottom = 1\n  for i in range(1, k + 1):\n    bottom = bottom * i\n  return ___\nprint(choose(5, 2))\nprint(choose(10, 3))',
      opts: ['top // bottom', 'top - bottom', 'top'],
      goal: '10|120',
      ok: ['`top // bottom` gives 10 handshakes among 5 people and 120 ways to pick 3 of 10.', '`top // bottom` بتدّي 10 سلامات بين 5 أشخاص و120 طريقة لاختيار 3 من 10.'],
      no: ['That does not remove the extra orderings. Each group of k items was counted k! times, so divide by k!.', 'ده مش بيشيل الترتيبات الزيادة. كل مجموعة k عناصر اتعدت k! مرة، فاقسم على k!.'],
    }),
  },
  {
    h: ['The factorial always says zero', 'الـ factorial دايمًا بيقول صفر'],
    p: ['`fact(5)` should print 120, but the program prints `0` no matter what n is. Press the line with the mistake.', '`fact(5)` المفروض تطبع 120، إنما البرنامج بيطبع `0` مهما كان n. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['Look at the starting value of `total`. In a product, the starting value must leave the first factor unchanged.', 'بص على قيمة بداية `total`. في أي حاصل ضرب، قيمة البداية لازم تسيب أول عامل زي ما هو.'],
    more: ['Line 2 sets `total = 0`. Zero times anything is still zero, so every multiplication keeps it at 0. A product starts at 1, the multiplicative identity; a sum would start at 0. With `total = 1`, `fact(5)` prints 120.', 'السطر 2 بيحط `total = 0`. الصفر مضروب في أي حاجة يفضل صفر، فكل ضرب بيخليها 0. حاصل الضرب بيبدأ من 1، وهو المحايد الضربي؛ إنما الجمع بيبدأ من 0. بـ `total = 1`، `fact(5)` بتطبع 120.'],
    stage: bug({
      src: 'function fact(n):\n  total = 0\n  for i in range(1, n + 1):\n    total = total * i\n  return total\nprint(fact(5))',
      line: 2,
      ok: ['`total` must start at 1, not 0: 1 × 1 × 2 × 3 × 4 × 5 = 120.', '`total` لازم تبدأ من 1 مش 0: 1 × 1 × 2 × 3 × 4 × 5 = 120.'],
      no: ['That line is fine. Check where `total` gets its first value.', 'السطر ده سليم. بص على المكان اللي `total` بتاخد فيه أول قيمة ليها.'],
    }),
  },
] satisfies Scene[];
