import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const sumRow = () => [
  label(240, 22, 'add the numbers 1 to 10', 'm dim', 12),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => tile(42 + i * 44, 58, 38, 34, n, i === 9 ? 'on' : '', 15)),
  label(240, 102, '1 + 2 + 3 + ... + 10 = ?', 'm', 17),
  label(240, 128, 'shortcut: n × (n + 1) / 2', 'm dim', 12),
];

const dominoes = () => [
  tile(84, 50, 64, 42, 'n = 1', 'on', 15),
  label(128, 56, '⇒', 'm dim', 16),
  tile(174, 50, 64, 42, 'n = k', 'on', 15),
  label(218, 56, '⇒', 'm dim', 16),
  tile(274, 50, 84, 42, 'n = k + 1', 'on', 14),
  label(370, 56, '⇒', 'm dim', 16),
  tile(432, 50, 74, 42, 'all n', 'on', 14),
  label(240, 96, 'each one knocks down the next', 'm dim', 12),
];

export default [
  {
    h: ['Add 1 to 10 the fast way', 'اجمع من 1 لـ 10 بالطريقة السريعة'],
    p: ['Adding 1 + 2 + 3 + ... + 10 one by one works, but there is a shortcut: `n × (n + 1) / 2`. For n = 10 that is 10 × 11 / 2. What is the sum?', 'الجمع 1 + 2 + 3 + ... + 10 واحد واحد بيشتغل، إنما فيه طريق أسرع: `n × (n + 1) / 2`. لـ n = 10 دي 10 × 11 / 2. يبقى المجموع كام؟'],
    do: ['pick the sum.', 'اختار المجموع.'],
    hint: ['First multiply 10 × 11, then divide by 2. Pair the numbers instead: (1 + 10) + (2 + 9) + ... gives five pairs that each add to 11.', 'الأول اضرب 10 × 11، وبعدين اقسم على 2. أو اجمعهم في أزواج: (1 + 10) + (2 + 9) + ... بتديك خمس أزواج كل واحد مجموعها 11.'],
    more: ['55. Pair the numbers from the two ends: 1 + 10 = 11, 2 + 9 = 11, and so on. Five pairs of 11 make 55. For any n, the same pairing gives `n × (n + 1) / 2`: n numbers, each pair worth n + 1, and n / 2 pairs. And that is the statement we prove by induction next.', '55. اجمع الأرقام من الطرفين: 1 + 10 = 11، و2 + 9 = 11، وهكذا. خمس أزواج من 11 تطلع 55. لأي n، نفس التجميع بيدّي `n × (n + 1) / 2`: فيه n رقم، كل زوج قيمته n + 1، وفيه n / 2 زوج. ودي بالظبط الجملة اللي هنثبتها بالاستقراء بعد شوية.'],
    stage: predict({
      h: 150,
      draw: () => sumRow(),
      ask: ['What is 1 + 2 + 3 + ... + 10?', 'كام 1 + 2 + 3 + ... + 10؟'],
      opts: [['45', '45'], ['55', '55'], ['66', '66']],
      a: 1,
      ok: ['55: 10 × 11 / 2 = 110 / 2 = 55.', '55: 10 × 11 / 2 = 110 / 2 = 55.'],
      no: ['Check 10 × 11 / 2. 45 is 1 + 2 + ... + 9, one number short, and 66 is 1 + 2 + ... + 11.', 'راجع 10 × 11 / 2. الـ 45 هي 1 + 2 + ... + 9، ناقصة رقم، والـ 66 هي 1 + 2 + ... + 11.'],
    }),
  },
  {
    h: ['Order the induction argument', 'رتّب خطوات الاستقراء'],
    p: ['To prove that a statement is true for every whole number, induction uses four moves: a base case, an assumption, a step, and a conclusion. Press them in the right order.', 'عشان تثبت إن جملة صح لكل الأعداد الصحيحة، الاستقراء بيستخدم أربع خطوات: حالة الأساس، افتراض، الخطوة، والاستنتاج. دوس عليهم بالترتيب الصح.'],
    do: ['press the steps in order.', 'دوس على الخطوات بالترتيب.'],
    hint: ['Start at the bottom of the ladder: the smallest number has to work first. Then you are allowed to assume the statement for k.', 'ابدأ من أول درجة في السلم: أصغر رقم لازم يشتغل الأول. وبعدها يحقّ لك تفترض إن الجملة صح لـ k.'],
    more: ['Induction works like dominoes. First check the base case by hand, usually n = 1 or n = 0. Assume the statement is true for some k (not all k, just one arbitrary k). That assumption is called the induction hypothesis. Then prove that the statement must hold for k + 1 too. Since it holds for 1, and every number knocks down the next one, it holds for all whole numbers.', 'الاستقراء شبه الدومينو. الأول اتأكد من حالة الأساس بإيدك، وعادةً n = 1 أو n = 0. افترض إن الجملة صح لبعض k (مش لكل k، لـ k واحد عشوائي). الافتراض ده اسمه فرضية الاستقراء. وبعدين اثبت إن الجملة لازم تشتغل لـ k + 1 كمان. وبما إنها شغالة لـ 1، وكل رقم بيوقع اللي بعده، تبقى شغالة لكل الأعداد الصحيحة.'],
    stage: order({
      items: [
        ['Base case: check n = 1 by hand', 'حالة الأساس: اتأكد من n = 1 بإيدك'],
        ['Assume it works for some k', 'افترض إنها شغالة لبعض k'],
        ['Show that it must then work for k + 1', 'اثبت إنها لازم تشتغل بعدها لـ k + 1'],
        ['Conclude it works for every whole number', 'استنتج إنها شغالة لكل عدد صحيح'],
      ],
      mix: [1, 3, 0, 2],
      ok: ['Base case, assume k, show k + 1, conclude for all n: like dominoes, the first one falls and each one knocks down the next.', 'حالة الأساس، افترض k، اثبت k + 1، استنتج لكل n: زي الدومينو، أول واحد يقع وكل واحد بيوقع اللي بعده.'],
      no: ['Not yet. You cannot assume anything until the base case is checked, and the conclusion comes only after the k + 1 step.', 'لسه. مش مسموح تفترض أي حاجة قبل ما تتأكد من حالة الأساس، والاستنتاج بييجي بس بعد خطوة k + 1.'],
    }),
  },
  {
    h: ['Follow the recursive sum', 'امشي ورا الجمع التكراري'],
    p: ['`sum_to(n)` adds every number from 1 up to n by calling itself on a smaller number. Step through `sum_to(4)` and watch the calls pile up and then unwind. What does it print?', '`sum_to(n)` بتجمع كل الأرقام من 1 لحد n عن طريق إنها تنادي نفسها برقم أصغر. امشي على `sum_to(4)` خطوة خطوة وشوف النداءات بتتراكم وبعدين بتفك. بتطبع إيه؟'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['The calls wait like a stack of plates: sum_to(4) waits for sum_to(3), which waits for sum_to(2), and so on down to sum_to(0). Then the answers come back 0 → 1 → 3 → 6 → 10.', 'النداءات مستنية زي طبق فوق طبق: sum_to(4) مستنية sum_to(3)، ودي مستنية sum_to(2)، وهكذا لحد sum_to(0). وبعدين الإجابات ترجع 0 → 1 → 3 → 6 → 10.'],
    more: ['It prints `10`, which is 4 + 3 + 2 + 1. The base case `sum_to(0) = 0` stops the chain. This is the same recursion used by the merge sort and the tree traversals you met earlier, and induction is the tool that proves it right: `sum_to(n)` returns n × (n + 1) / 2 for every n.', 'بتطبع `10`، وده 4 + 3 + 2 + 1. حالة الأساس `sum_to(0) = 0` هي اللي بتوقف السلسلة. ده نفس الـ recursion اللي بيستخدمه الـ merge sort ولفّات الشجر اللي شفتها قبل كده، والاستقراء هو الأداة اللي تثبت إنه صح: `sum_to(n)` بترجّع n × (n + 1) / 2 لأي n.'],
    stage: trace({
      src: 'function sum_to(n):\n  if n == 0:\n    return 0\n  return n + sum_to(n - 1)\nprint(sum_to(4))',
      ok: ['It prints 10: 4 + 3 + 2 + 1 = 10, and the base case returns 0 when n reaches 0.', 'بتطبع 10: 4 + 3 + 2 + 1 = 10، وحالة الأساس بترجّع 0 لما n توصل لـ 0.'],
    }),
  },
  {
    h: ['Keep the loop invariant true', 'حافظ على ثبات الـ loop'],
    p: ['This loop finds the biggest number in a list. Before the loop starts, `best` holds the first number. Each round, `best` must stay the biggest number seen so far; that is the loop invariant. Pick the condition for the blank so the loop prints `9`.', 'الـ loop دي بتلاقي أكبر رقم في الليستة. قبل ما الـ loop تبدأ، `best` شايلة أول رقم. في كل لفّة، `best` لازم تفضل أكبر رقم اتشاف لحد دلوقتي؛ وده اسمه ثبات الـ loop (loop invariant). اختار الشرط اللي يحل محل الخانة عشان الـ loop تطبع `9`.'],
    do: ['pick the condition.', 'اختار الشرط.'],
    hint: ['`best` starts at 3. Which comparison replaces it only when the new number beats the current record?', '`best` بتبدأ بـ 3. أنهي مقارنة تبدّلها بس لما الرقم الجديد يكسر الرقم القياسي الحالي؟'],
    more: ['`nums[i] > best` replaces the record only with a bigger number, so `best` climbs 3 → 9 and stays 9. With `nums[i] < best` it would climb down to 2, finding the minimum. And `i > best` compares an index with a value, which is meaningless. This invariant loop is the same one that proves the greedy and dynamic-programming loops later: say what stays true after every round, and induction does the rest.', '`nums[i] > best` بتبدّل الرقم القياسي بس برقم أكبر، فالـ `best` بتطلع 3 → 9 وتفضل 9. بـ `nums[i] < best` كانت هتنزل لـ 2، يعني بتلاقي الأصغر. و`i > best` بتقارن index بقيمة، وده ملوش معنى. وloop الثبات دي هي نفسها اللي تثبت loops الـ greedy والـ dynamic programming بعد كده: قول إيه اللي يفضل صح بعد كل لفّة، والاستقراء يعمل الباقي.'],
    stage: fill({
      src: 'nums = [3, 9, 2, 7]\nbest = nums[0]\nfor i in range(1, length(nums)):\n  if ___:\n    best = nums[i]\nprint(best)',
      opts: ['nums[i] < best', 'i > best', 'nums[i] > best'],
      goal: '9',
      ok: ['`nums[i] > best` keeps the biggest number seen so far. After 9 takes the lead, 2 and 7 cannot beat it.', '`nums[i] > best` بتحافظ على أكبر رقم اتشاف لحد دلوقتي. بعد ما 9 أخدت الصدارة، 2 و7 مش قادرين يغلبوها.'],
      no: ['That keeps the wrong record: check what `best` ends up holding for [3, 9, 2, 7].', 'ده بيحافظ على الرقم القياسي الغلط: شوف `best` بتوصل لإيه في [3, 9, 2, 7].'],
    }),
  },
  {
    h: ['The base case is off by one', 'حالة الأساس ناقصة واحد'],
    p: ['`sum_to(4)` should print `10`, but the program prints `11`. Press the line with the mistake.', '`sum_to(4)` المفروض تطبع `10`، إنما البرنامج بيطبع `11`. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['The loop always unwinds down to `n = 0`. What should the sum of no numbers at all be?', 'الـ recursion دايمًا بتنزل لحد `n = 0`. مجموع مفيش أرقام خالص المفروض يبقى كام؟'],
    more: ['Line 3 returns 1 when n reaches 0, so every call is one too big: 4 + 3 + 2 + 1 + 1 = 11. The base case must return 0, the sum of an empty list. Broken base cases are the most common recursion bug; checking the smallest input by hand catches them quickly, which is exactly why induction starts there.', 'السطر 3 بيرجّع 1 لما n توصل لـ 0، فكل نداء بيزيد واحد: 4 + 3 + 2 + 1 + 1 = 11. حالة الأساس لازم ترجّع 0، مجموع ليستة فاضية. حالات الأساس الغلط أكتر بَج شائع في الـ recursion؛ وفحص أصغر إدخال بإيدك بيكشفها بسرعة، وده بالظبط سبب إن الاستقراء بيبدأ من هناك.'],
    stage: bug({
      src: 'function sum_to(n):\n  if n == 0:\n    return 1\n  return n + sum_to(n - 1)\nprint(sum_to(4))',
      line: 3,
      ok: ['The base case must be `return 0`: the sum of nothing is 0, so sum_to(4) = 4 + 3 + 2 + 1 + 0 = 10.', 'حالة الأساس لازم تكون `return 0`: مجموع مفيش حاجة هو 0، فـ sum_to(4) = 4 + 3 + 2 + 1 + 0 = 10.'],
      no: ['That line is fine. Look at what the function returns when n reaches 0.', 'السطر ده سليم. بص على الدالة بترجّع إيه لما n توصل لـ 0.'],
    }),
  },
] satisfies Scene[];
