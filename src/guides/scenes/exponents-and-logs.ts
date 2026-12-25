import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const chain = () => {
  const nums = [64, 32, 16, 8, 4, 2, 1];
  return nums.flatMap((n, i) => [
    tile(44 + i * 66, 40, 54, 32, n, i === 0 ? 'on' : '', 15),
    ...(i < nums.length - 1 ? [label(44 + i * 66 + 33, 46, '÷2', 'm dim', 10)] : []),
  ]);
};

export default [
  {
    h: ['How many halvings for 64?', 'كام تنصيفة للـ 64؟'],
    p: ['The row shows a pile of 64 cut in half over and over. Every step replaces a number with its half: 64 → 32 → 16, and so on down to 1. How many cuts does it take to reach 1?', 'الصف بيوضّح كومة 64 وهي بتتقصّ نصين مرة ورا مرة. كل خطوة بتحوّل الرقم لنصه: 64 → 32 → 16، وهكذا لحد 1. القصّ بياخد كام خطوة عشان نوصل لـ 1؟'],
    do: ['pick the number of cuts.', 'اختار عدد القصّات.'],
    hint: ['Count the steps from box to box, not the boxes themselves: 64 → 32 is cut 1, 32 → 16 is cut 2.', 'عد الخطوات من صندوق لصندوق، مش الصناديق نفسها: 64 → 32 هي القصّة 1، و32 → 16 هي القصّة 2.'],
    more: ['Six cuts: 64 → 32 → 16 → 8 → 4 → 2 → 1. That is exactly what `log₂ 64` means: the number of halvings that take you down to 1. Read it the other way and 2 × 2 × 2 × 2 × 2 × 2 = 64, so 2⁶ = 64 and log₂ 64 = 6.', 'ست قصّات: 64 → 32 → 16 → 8 → 4 → 2 → 1. وده بالظبط معنى `log₂ 64`: عدد التنصيفات اللي توّديك لـ 1. اقراها بالعكس وهتلاقي 2 × 2 × 2 × 2 × 2 × 2 = 64، يبقى 2⁶ = 64 و log₂ 64 = 6.'],
    stage: predict({
      h: 132,
      draw: () => [...chain(), label(240, 86, 'each step divides by 2', 'm dim', 12), label(240, 112, 'how many steps until 1?', 'm', 14)],
      ask: ['How many cuts does it take to turn 64 into 1?', 'الـ 64 بيتحوّل لـ 1 بكام قصّة؟'],
      opts: [['5', '5'], ['7', '7'], ['6', '6']],
      a: 2,
      ok: ['Six cuts: 64 → 32 → 16 → 8 → 4 → 2 → 1. That is log₂ 64 = 6, because 2⁶ = 64.', 'ست قصّات: 64 → 32 → 16 → 8 → 4 → 2 → 1. وده log₂ 64 = 6، لأن 2⁶ = 64.'],
      no: ['Count the steps between the boxes: 64 → 32, 32 → 16, 16 → 8, 8 → 4, 4 → 2, 2 → 1. Six in total, not seven.', 'عد الخطوات بين الصناديق: 64 → 32، 32 → 16، 16 → 8، 8 → 4، 4 → 2، 2 → 1. ستة في المجموع، مش سبعة.'],
    }),
  },
  {
    h: ['Put the halving loop together', 'ركّب loop التنصيف'],
    p: ['Five lines make a program that counts how many times a number can be cut in half before it reaches 1. Press them in the right order.', 'خمس سطور بيعملوا برنامج بيعد كام مرة الرقم يتقسم على 2 قبل ما يوصل لـ 1. دوس عليهم بالترتيب الصح.'],
    do: ['press the lines in order.', 'دوس على السطور بالترتيب.'],
    hint: ['The counter starts at zero before the loop. The loop keeps going while the number is still bigger than 1, and the answer is printed after the loop ends.', 'العدّاد بيبدأ من صفر قبل الـ loop. والـ loop بتكمل طول ما الرقم لسه أكبر من 1، والإجابة بتتطبع بعد ما الـ loop تخلص.'],
    more: ['`steps = 0` sets up the counter. `while n > 1:` checks whether there is still something to cut; `n = n / 2` makes the number smaller so the loop can finish one day, and `steps = steps + 1` counts the cut. `print(steps)` runs once, after the loop. For n = 1024 it prints 10.', '`steps = 0` بتجهّز العدّاد. `while n > 1:` بتتأكد إن فيه لسه حاجة تتقص؛ و`n = n / 2` بتصغّر الرقم عشان الـ loop تخلص يوم من الأيام، و`steps = steps + 1` بتعد القصّة. و`print(steps)` بتشتغل مرة واحدة بعد الـ loop. لـ n = 1024 بتطبع 10.'],
    stage: order({
      items: [
        ['steps = 0', 'steps = 0'],
        ['while n > 1:', 'while n > 1:'],
        ['n = n / 2', 'n = n / 2'],
        ['steps = steps + 1', 'steps = steps + 1'],
        ['print(steps)', 'print(steps)'],
      ],
      mix: [2, 0, 4, 1, 3],
      ok: ['In order: start the counter at 0, loop while n > 1, halve n, add 1 to steps, and print after the loop. For n = 1024 the program prints 10.', 'بالترتيب: ابدأ العدّاد من 0، ولف طول ما n > 1، ونصّف n، وزوّد steps بواحد، واطبع بعد الـ loop. لـ n = 1024 البرنامج بيطبع 10.'],
      no: ['Not that one here. `steps = 0` comes before anything else, the loop header comes before the lines inside it, and `print(steps)` comes after the loop ends.', 'دي مش مكانها هنا. `steps = 0` بتيجي قبل أي حاجة، وسطر الـ loop بتيجي قبل السطور اللي جوّاها، و`print(steps)` بتيجي بعد ما الـ loop تخلص.'],
    }),
  },
  {
    h: ['Watch the pile double', 'شوف الكومة بتتضاعف'],
    p: ['This program starts with `p = 1` and multiplies it by 2 four times. Step through it and watch `p` grow. What does it print at the end?', 'البرنامج ده بيبدأ بـ `p = 1` وبيضربه في 2 أربع مرات. امشي عليه خطوة خطوة وشوف `p` بتكبر. بيطبع إيه في الآخر؟'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['Each pass of the loop doubles `p`: 1 → 2 → 4 → 8 → 16. Count how many passes there are, not how big the last number is.', 'كل لفّة في الـ loop بتضاعف `p`: 1 → 2 → 4 → 8 → 16. عد اللفّات، مش حجم آخر رقم.'],
    more: ['It prints `16`. After `k` doublings the pile is `2ᵏ`, so four doublings give 2⁴ = 16. That is the doubling direction of exponents; halving 16 back down to 1 would take 4 cuts, which is log₂ 16.', 'بتطبع `16`. بعد `k` مضاعفة الكومة بتبقى `2ᵏ`، فأربع مضاعفات بتدّي 2⁴ = 16. ده اتجاه المضاعفة بتاع الأسس؛ وتنصيف الـ 16 لحد 1 هياخد 4 قصّات، وده log₂ 16.'],
    stage: trace({
      src: 'p = 1\nfor k in range(0, 4):\n  p = p * 2\nprint(p)',
      ok: ['It prints 16. p doubles four times: 1 → 2 → 4 → 8 → 16.', 'بتطبع 16. الـ p بتتضاعف أربع مرات: 1 → 2 → 4 → 8 → 16.'],
    }),
  },
  {
    h: ['Which line halves the number?', 'أنهي سطر بينصّف الرقم؟'],
    p: ['`halvings(n)` should count how many halvings take `n` down to 1, so `halvings(1000000)` should print `20`. One blank inside the loop is missing. Pick the expression that makes the program print 20.', '`halvings(n)` المفروض تعد كام تنصيفة توّدي `n` لـ 1، فـ `halvings(1000000)` المفروض تطبع `20`. فيه خانة ناقصة جوّه الـ loop. اختار التعبير اللي بيخلي البرنامج يطبع 20.'],
    do: ['pick the expression for the blank.', 'اختار التعبير اللي يحل محل الخانة.'],
    hint: ['Each round of the loop has to bring `n` closer to 1. Subtracting 2 takes half a million rounds, and the simulator stops after 1,500 steps.', 'كل لفّة لازم تقرّب `n` من 1. الطرح بـ 2 بياخد نص مليون لفّة، والمحاكي بيقف بعد 1,500 خطوة.'],
    more: ['`n / 2` halves the number each round: one million → 500,000 → 250,000 → ... → 1 in 20 rounds, because 2²⁰ = 1,048,576 is just over a million. `n - 2` would need 500,000 rounds and `n * 2` makes n grow, so both hit the simulator’s step limit.', '`n / 2` بتنصّف الرقم كل لفّة: مليون → 500,000 → 250,000 → ... → 1 في 20 لفّة، لأن 2²⁰ = 1,048,576 أكبر من المليون بشوية. إنما `n - 2` محتاجة 500,000 لفّة و`n * 2` بتكبّر n، فالاتنين بيخبطوا في حد الخطوات بتاع المحاكي.'],
    stage: fill({
      src: 'function halvings(n):\n  steps = 0\n  while n > 1:\n    n = ___\n    steps = steps + 1\n  return steps\nprint(halvings(1000000))',
      opts: ['n / 2', 'n - 2', 'n * 2'],
      goal: '20',
      ok: ['`n / 2` is right: one million needs 20 halvings, since 2²⁰ = 1,048,576. Subtracting 2 is far too slow and multiplying never brings n down to 1.', '`n / 2` هي الصح: المليون محتاج 20 تنصيفة، لأن 2²⁰ = 1,048,576. الطرح بـ 2 بطيء جدًا والضرب عمره ما يوصّل n لـ 1.'],
      no: ['That choice does not halve n the way the loop needs: try the expression that divides it by 2.', 'الاختيار ده مش بينصّف n بالطريقة اللي الـ loop محتاجاها: جرّب التعبير اللي بيقسمها على 2.'],
    }),
  },
  {
    h: ['The halving counter says 1 instead of 10', 'عدّاد التنصيف بيقول 1 بدل 10'],
    p: ['`halvings(1024)` should print `10`, because 2¹⁰ = 1024, but the program prints `1`. Press the line with the mistake.', '`halvings(1024)` المفروض تطبع `10`، لأن 2¹⁰ = 1024، إنما البرنامج بيطبع `1`. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['Look at where `return steps` sits. Whatever is inside the loop body happens on every single round.', 'بص على مكان `return steps`. أي حاجة جوّه جسم الـ loop بتتنفذ في كل لفّة.'],
    more: ['Line 6, `return steps`, is indented inside the `while` loop, so the function returns after the very first halving and steps is still 1. Move `return steps` to the left, after the loop body, and `halvings(1024)` prints 10.', 'السطر 6، `return steps`، مزاح لجوّه الـ `while`، فالدالة بترجّع بعد أول تنصيفة وsteps لسه 1. حرّك `return steps` لبرّه بعد جسم الـ loop، و`halvings(1024)` هتطبع 10.'],
    stage: bug({
      src: 'function halvings(n):\n  steps = 0\n  while n > 1:\n    n = n / 2\n    steps = steps + 1\n    return steps\nprint(halvings(1024))',
      line: 6,
      ok: ['`return steps` is inside the loop, so the function stops after one halving. After the loop it counts all 10.', '`return steps` جوّه الـ loop، فالدالة بتوقف بعد تنصيفة واحدة. بعد الـ loop هيعد كل الـ 10.'],
      no: ['That line is fine. Look for a line that ends the function too early.', 'السطر ده سليم. دوّر على سطر بيخلص الدالة بدري.'],
    }),
  },
] satisfies Scene[];
