import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const bag = () => [
  label(240, 20, 'a bag of 10 tiles: 3 red, 7 blue', 'm dim', 12),
  ...[0, 1, 2].map((i) => tile(130 + i * 60, 58, 50, 34, 'R', 'on', 16)),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => tile(84 + i * 52, 100, 44, 34, 'B', '', 16)),
  label(240, 144, 'P(red) = ?', 'm', 18),
  label(240, 166, 'one tile is drawn at random', 'm dim', 11),
];

const dicePairs = () => [
  label(240, 22, 'two dice, both must add up to 7', 'm dim', 12),
  ...[
    ['1', '6'],
    ['2', '5'],
    ['3', '4'],
    ['4', '3'],
    ['5', '2'],
    ['6', '1'],
  ].flatMap(([a, b], i) => [
    tile(64 + i * 70, 62, 30, 30, a, 'on', 15),
    tile(64 + i * 70, 94, 30, 30, b, 'on', 15),
  ]),
  label(240, 132, '6 winning pairs out of 36 possible', 'm dim', 12),
];

export default [
  {
    h: ['Red or blue?', 'أحمر ولا أزرق؟'],
    p: ['A bag holds 10 tiles: 3 are red and 7 are blue. You shake the bag and draw one tile without looking. What is the probability that the tile is red?', 'كيس فيه 10 قطع: 3 منهم حمرا و7 زرقا. تِرَجّر الكيس وتسحب قطعة واحدة من غير ما تبص. إيه احتمال إن القطعة اللي سحبتها تبقى حمرا؟'],
    do: ['pick the probability of red.', 'اختار احتمال الأحمر.'],
    hint: ['Probability = the outcomes you want ÷ all the outcomes that can happen. How many tiles are red, and how many tiles are there in total?', 'الاحتمال = النتايج اللي عايزها ÷ كل النتايج الممكنة. فيه كام قطعة حمرا، وفيه كام قطعة في المجموع؟'],
    more: ['3 out of 10: `P(red) = 3/10 = 0.3`, or 30%. All 10 tiles are equally likely to come out, so the bottom of the fraction is 10, not 7. Choosing `3/7` would be right only if you had already seen that the tile is not blue; `7/10` is the chance of blue.', '3 من 10: `P(red) = 3/10 = 0.3`، أو 30%. كل الـ 10 قطع احتمالاتها متساوية إنها تطلع، فمقام الكسر 10 مش 7. اختيار `3/7` كان هيبقى صح بس لو كنت عرفت إن القطعة مش زرقا؛ إنما `7/10` ده احتمال الأزرق.'],
    stage: predict({
      h: 180,
      draw: () => bag(),
      ask: ['What is the probability that the tile you draw is red?', 'إيه احتمال إن القطعة اللي هتسحبها تبقى حمرا؟'],
      opts: [['7/10', '7/10'], ['3/7', '3/7'], ['3/10', '3/10']],
      a: 2,
      ok: ['3/10: 3 red tiles out of 10 tiles in total. That is 0.3, or 30%.', '3/10: 3 قطع حمرا من 10 قطع في المجموع. يعني 0.3 أو 30%.'],
      no: ['Look at the bottom of the fraction: it is the number of all the tiles, not just the blue ones.', 'بص على مقام الكسر: هو عدد كل القطع، مش الأزرق بس.'],
    }),
  },
  {
    h: ['Order the two-dice count', 'رتّب عدّ الحجرين'],
    p: ['You roll two fair dice. Four sentences describe how to work out the probability that the two numbers add up to 7. Press them in the right order.', 'بترمي حجرين نرد عدلين. أربع جمل بيوصفوا طريقة حساب احتمال إن الرقمين مجموعهم 7. دوس عليهم بالترتيب الصح.'],
    do: ['press the sentences in order.', 'دوس على الجمل بالترتيب.'],
    hint: ['First find out how many equally likely pairs exist in total, then count how many of them are winners, and divide at the end.', 'الأول اكتشف إجمالي الأزواج المتساوية الاحتمال، وبعدين عد كام زوج منهم كسبان، وفي الآخر اقسم.'],
    more: ['The first die has 6 faces and, for each of them, the second die has 6 faces too, giving 6 × 6 = 36 equally likely pairs. Six of those pairs add to 7: (1,6), (2,5), (3,4), (4,3), (5,2) and (6,1). So the probability is 6/36 = 1/6, about 0.167. The dice look identical, but (1,6) and (6,1) are different outcomes because two separate dice are rolled.', 'الحجر الأول ليه 6 أوجه، وكل وجه منهم الحجر التاني ليه 6 أوجه كمان، يبقى 6 × 6 = 36 زوج متساوي الاحتمال. ستة من الأزواج دي مجموعهم 7: (1,6)، (2,5)، (3,4)، (4,3)، (5,2)، (6,1). فالاحتمال 6/36 = 1/6، حوالي 0.167. الحجرين شكلهم واحد، بس (1,6) و(6,1) نتيجتين مختلفتين لأن فيه حجرين منفصلين بيترموا.'],
    stage: order({
      items: [
        ['The first die has 6 possible faces', 'الحجر الأول ليه 6 أوجه ممكنة'],
        ['For each face, the second die also has 6 faces', 'لكل وجه، الحجر التاني ليه 6 أوجه كمان'],
        ['Multiply: 6 × 6 = 36 equally likely pairs', 'اضرب: 6 × 6 = 36 زوج متساوي الاحتمال'],
        ['Count the 6 pairs that add to 7, then divide: 6/36', 'عد الـ 6 أزواج اللي مجموعهم 7، وبعدين اقسم: 6/36'],
      ],
      mix: [2, 0, 3, 1],
      ok: ['6 × 6 = 36 pairs in total, and 6 of them add to 7, so the probability is 6/36 = 1/6.', '6 × 6 = 36 زوج في المجموع، و6 منهم مجموعهم 7، فالاحتمال 6/36 = 1/6.'],
      no: ['Not yet. Count all the possible pairs first, then count the winning ones, and divide only at the end.', 'لسه. عد كل الأزواج الممكنة الأول، وبعدين عد الأزواج الكسبانة، واقسم في الآخر بس.'],
    }),
  },
  {
    h: ['Watch the birthday collision grow', 'شوف تصادم عيد الميلاد بيكبر'],
    p: ['This program puts 23 keys into a hash table with 365 buckets and works out the chance that at least two keys land in the same bucket. It starts from `safe = 1.0` and keeps multiplying by the chance that the next key misses every bucket already taken. Step through it and see what it prints.', 'البرنامج ده بيحط 23 مفتاح في hash table فيه 365 خانة، وبيحسب احتمال إن مفتاحين على الأقل يقعوا في نفس الخانة. بيبدأ من `safe = 1.0` وبيضرب باستمرار في احتمال إن المفتاح الجاي يفوّت كل الخانات اللي اتاخدت. امشي عليه خطوة خطوة وشوف بيطبع إيه.'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['`safe` is the chance that no two keys collide. The function returns `1 - safe`, the opposite: the chance that at least one collision happens.', '`safe` هو احتمال إن مفيش أي تصادم. الدالة بترجّع `1 - safe`، يعني العكس: احتمال إن يحصل تصادم واحد على الأقل.'],
    more: ['It prints `51`, so the chance is about 51%, more than a coin flip. After 23 keys `safe` has dropped to about 0.49. That is the birthday paradox: with 365 possible slots, just 23 keys are enough, because there are 23 × 22 / 2 = 253 pairs that could collide, not 23. In general, collisions become likely once you have about √n keys for n buckets.', 'بتطبع `51`، يعني الاحتمال حوالي 51%، أكتر من tossing عملة. بعد 23 مفتاح الـ `safe` نزلت لحوالي 0.49. دي مفارقة عيد الميلاد: بـ 365 خانة، 23 مفتاح بس كفاية، لأن فيه 23 × 22 / 2 = 253 زوج ممكن يتصادموا، مش 23. عمومًا، التصادم بيبقى محتمل أول ما عدد المفاتيح يوصل حوالي √n لـ n خانة.'],
    stage: trace({
      src: 'function collision_chance(people, buckets):\n  safe = 1.0\n  for k in range(0, people):\n    safe = safe * (buckets - k) / buckets\n  return 1 - safe\nprint(round(collision_chance(23, 365) * 100))',
      ok: ['It prints 51: with 23 keys in 365 buckets, the chance of a collision is about 51%.', 'بتطبع 51: بـ 23 مفتاح في 365 خانة، احتمال التصادم حوالي 51%.'],
    }),
  },
  {
    h: ['What is a fair die worth?', 'الحجر العدل قيمته كام؟'],
    p: ['The expected value of a fair die is the average of its six faces: (1 + 2 + 3 + 4 + 5 + 6) / 6. The program adds up the faces in `total`. Pick the expression for the blank so that it prints `3.5`.', 'القيمة المتوقعة لحجر نرد عدل هي متوسط أوجهه الستة: (1 + 2 + 3 + 4 + 5 + 6) / 6. البرنامج بيجمع الأوجه في `total`. اختار التعبير اللي يحل محل الخانة ويخليه يطبع `3.5`.'],
    do: ['pick the print expression.', 'اختار تعبير الطباعة.'],
    hint: ['`total` is the sum 21, not the average. A fair die has 6 faces, and each one is equally likely.', '`total` هو المجموع 21، مش المتوسط. الحجر العدل ليه 6 أوجه، وكلهم نفس احتمالهم.'],
    more: ['`total / 6` gives 21 / 6 = 3.5. You can never roll 3.5, but if you roll the die a thousand times and average the results, you land very close to it. `total` alone is the sum of the faces, not the average, and `total / 2` has nothing to do with the number of faces. Expected value is the long-run average payoff, which is why insurance and game designers price things with it.', '`total / 6` بتدّي 21 / 6 = 3.5. عمرك ما هترمي 3.5، بس لو رميت الحجر ألف مرة وجمعت المتوسط هتوصل قريب جدًا منها. `total` لوحدها هي مجموع الأوجه مش المتوسط، و`total / 2` ملهاش علاقة بعدد الأوجه. القيمة المتوقعة هي متوسط المكسب على المدى الطويل، وعشان كده شركات التأمين ومصممي الألعاب بيسعّروا بيها.'],
    stage: fill({
      src: 'faces = [1, 2, 3, 4, 5, 6]\ntotal = 0\nfor f in faces:\n  total = total + f\nprint(___)',
      opts: ['total / 2', 'total', 'total / 6'],
      goal: '3.5',
      ok: ['`total / 6` = 21 / 6 = 3.5: the sum of the faces divided by how many faces there are.', '`total / 6` = 21 / 6 = 3.5: مجموع الأوجه مقسوم على عددها.'],
      no: ['That does not divide by the number of faces. A fair die has six faces, each with probability 1/6.', 'ده مش بيقسم على عدد الأوجه. الحجر العدل ليه ستة أوجه، كل واحد فيهم احتماله 1/6.'],
    }),
  },
  {
    h: ['The collision chance is upside down', 'احتمال التصادم مقلوب'],
    p: ['`collision_chance(people, buckets)` should return the chance that at least two keys collide. With 23 people and 365 buckets it should print `51` (percent), but the program prints `49`. Press the line with the mistake.', '`collision_chance(people, buckets)` المفروض ترجّع احتمال إن مفتاحين على الأقل يتصادموا. بـ 23 شخص و365 خانة المفروض تطبع `51` (في المية)، إنما البرنامج بيطبع `49`. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['`safe` is the probability that there is NO collision. The function should return the chance that there IS one.', '`safe` هو احتمال إن مفيش تصادم خالص. الدالة المفروض ترجّع احتمال إن فيه تصادم.'],
    more: ['Line 5 returns `safe`, which is the chance of no collision at all. `safe` and `1 - safe` add up to 1, the two possible stories (a collision or none), so the collision chance is `1 - safe`. With `return 1 - safe` the program prints 51. A quick sanity check: `safe` starts at 1 and only shrinks, so a collision chance that starts at 1 for 0 people would be wrong too.', 'السطر 5 بيرجّع `safe`، وده احتمال إن مفيش تصادم أصلًا. `safe` و`1 - safe` مجموعهم 1، وهما الاحتمالين الممكنين (تصادم أو لأ)، فاحتمال التصادم هو `1 - safe`. بـ `return 1 - safe` البرنامج بيطبع 51. فحص سريع: `safe` بتبدأ من 1 وبتقل بس، فاحتمال تصادم بيبدأ من 1 مع 0 أشخاص كان هيبقى غلط كمان.'],
    stage: bug({
      src: 'function collision_chance(people, buckets):\n  safe = 1.0\n  for k in range(0, people):\n    safe = safe * (buckets - k) / buckets\n  return safe\nprint(round(collision_chance(23, 365) * 100))',
      line: 5,
      ok: ['It should be `return 1 - safe`: safe is the chance of no collision, so the collision chance is its complement.', 'المفروض تكون `return 1 - safe`: الـ safe هو احتمال إن مفيش تصادم، فاحتمال التصادم هو مكمّله.'],
      no: ['That line is fine. Look for a line that returns the wrong story: no collision instead of a collision.', 'السطر ده سليم. دوّر على سطر بيرجّع القصة الغلط: مفيش تصادم بدل ما فيه تصادم.'],
    }),
  },
] satisfies Scene[];
