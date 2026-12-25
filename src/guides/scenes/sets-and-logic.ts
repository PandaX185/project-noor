import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const rows = () => [
  label(34, 44, 'A', 'm', 18),
  tile(92, 40, 46, 32, '1', 'on', 16),
  tile(144, 40, 46, 32, '2', 'on', 16),
  tile(196, 40, 46, 32, '3', 'on', 16),
  label(34, 96, 'B', 'm', 18),
  tile(92, 92, 46, 32, '2', 'on', 16),
  tile(144, 92, 46, 32, '3', 'on', 16),
  tile(196, 92, 46, 32, '4', 'on', 16),
  label(350, 42, 'A ∩ B ?', 'm', 20),
  label(350, 92, 'in both rows', 'm dim', 12),
  label(240, 140, 'A ∪ B = everything in either row', 'm dim', 12),
];

export default [
  {
    h: ['What is in both sets?', 'إيه اللي موجود في المجموعتين؟'],
    p: ['Set `A` is the row of 1, 2, 3 and set `B` is the row of 2, 3, 4. The intersection `A ∩ B` keeps only the numbers that appear in both rows. Which set is `A ∩ B`?', 'المجموعة `A` هي صف 1 و2 و3 والمجموعة `B` هي صف 2 و3 و4. التقاطع `A ∩ B` بيحتفظ بس بالأرقام اللي موجودة في الصفين. يبقى `A ∩ B` أنهي مجموعة؟'],
    do: ['pick the set that is in both rows.', 'اختار المجموعة اللي في الصفين.'],
    hint: ['Look down both rows at once: 2 and 3 appear twice, while 1 and 4 appear once each.', 'بص على الصفين مع بعض: 2 و3 بيظهروا مرتين، إنما 1 و4 كل واحد بيظهر مرة.'],
    more: ['`{2, 3}`: intersection keeps only what is in both rows. `{1, 2, 3, 4}` would be the union `A ∪ B`, where everything from either row goes in. `{1, 4}` is the symmetric difference: what is in one row but not the other.', '`{2, 3}`: التقاطع بيحتفظ بس باللي في الصفين. `{1, 2, 3, 4}` دي الاتحاد `A ∪ B`، حيث كل حاجة من أي صف بتدخل. و`{1, 4}` دي الفرق المتماثل: اللي في صف ومش في التاني.'],
    stage: predict({
      h: 158,
      draw: () => rows(),
      ask: ['A = {1, 2, 3} and B = {2, 3, 4}. What is A ∩ B?', 'A = {1, 2, 3} و B = {2, 3, 4}. يبقى A ∩ B إيه؟'],
      opts: [['{1, 2, 3, 4}', '{1, 2, 3, 4}'], ['{1, 4}', '{1, 4}'], ['{2, 3}', '{2, 3}']],
      a: 2,
      ok: ['{2, 3}: both rows contain 2 and 3. One set of numbers in both rows, no repeats.', '{2, 3}: الصفين فيهم 2 و3. مجموعة واحدة من الأرقام اللي في الصفين، من غير تكرار.'],
      no: ['Check each number against both rows: a number is in the intersection only if it is in the top row AND in the bottom row.', 'افحص كل رقم في الصفين: الرقم بيدخل التقاطع بس لو موجود في الصف اللي فوق AND في الصف اللي تحت.'],
    }),
  },
  {
    h: ['Order the steps of checking every number', 'رتّب خطوات فحص كل الأرقام'],
    p: ['A function `all_even(nums)` checks the statement "for all numbers in the list, the number is even" (the ∀ version). Press the four steps in the right order.', 'دالة `all_even(nums)` بتتأكد من الجملة "لكل رقم في الليستة، الرقم زوجي" (نسخة الـ ∀). دوس على الخطوات الأربعة بالترتيب الصح.'],
    do: ['press the steps in order.', 'دوس على الخطوات بالترتيب.'],
    hint: ['You only need one odd number to answer false. If no odd number ever shows up, the loop runs out and the answer is true.', 'محتاج رقم فردي واحد عشان ترد false. ولو مفيش أي فردي ظهر، الـ loop بتخلص والإجابة تبقى true.'],
    more: ['Start with the answer `true`, assuming every number passes. Then look at the numbers one by one: the first odd number lets you return `false` straight away, because that is the counterexample. Only if the loop finishes without finding one do you return `true`. For an empty list the loop never runs, so the answer is `true` too.', 'ابدأ بالإجابة `true`، على أساس إن كل الأرقام ناجحة. وبعدين بص على الأرقام واحدة واحدة: أول رقم فردي بيخليك ترجّع `false` على طول، لأنه المثال المضاد. وبس لو الـ loop خلصت من غير ما تلاقيه بترجّع `true`. ولو الليستة فاضية الـ loop مش بتشتغل أصلًا، فالإجابة `true` كمان.'],
    stage: order({
      items: [
        ['Start with the answer true', 'ابدأ والإجابة true'],
        ['Look at the next number', 'بص على الرقم اللي بعده'],
        ['If it is odd, return false straight away', 'لو فردي، ارجّع false على طول'],
        ['If the loop finishes with no odd number, return true', 'لو الـ loop خلصت ومفيش فردي، ارجّع true'],
      ],
      mix: [2, 0, 3, 1],
      ok: ['Exactly right: assume true, check each number, stop at the first counterexample, and return true only when the whole list has been checked.', 'بالظبط كده: افترض true، وافحص كل رقم، وقف عند أول مثال مضاد، وارجّع true بس بعد ما الليستة كلها تتفحص.'],
      no: ['Not here yet. You start with the default answer before you look at any number, and you only return the final answer after the loop has finished.', 'لسه مش هنا. بتبدأ بالإجابة الافتراضية قبل ما تبص على أي رقم، وبترجّع الإجابة النهائية بس بعد ما الـ loop تخلص.'],
    }),
  },
  {
    h: ['Follow the loop that keeps the big evens', 'امشي ورا الـ loop اللي بيحتفظ بالزوجي الكبير'],
    p: ['This loop keeps a number only when two conditions joined by `and` are both true: the number is even AND it is bigger than 2. Step through it and watch the `evens` list grow.', 'الـ loop دي بتحتفظ بالرقم بس لما شرطين متوصلين بـ `and` يبقوا الاتنين true: الرقم زوجي AND أكبر من 2. امشي عليها خطوة خطوة وشوف ليستة `evens` بتكبر.'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['Check both parts for each number: 2 is even, but is it bigger than 2? And 5 is bigger than 2, but is it even?', 'افحص الجزئين لكل رقم: الـ 2 زوجي، إنما هل هو أكبر من 2؟ والـ 5 أكبر من 2، إنما هل هو زوجي؟'],
    more: ['It prints `[8, 4]`. 2 is even but not bigger than 2; 5 and 3 fail the even test; 8 and 4 pass both parts. With `or` instead of `and`, every number would get in, because each one passes at least one of the tests.', 'بتطبع `[8, 4]`. الـ 2 زوجي بس مش أكبر من 2؛ و5 و3 فاشلين في فحص الزوجي؛ و8 و4 ناجحين في الجزئين. لو حطينا `or` مكان `and`، كل الأرقام كانت هتدخل، لأن كل واحد فيهم ناجح في اختبار واحد على الأقل.'],
    stage: trace({
      src: 'nums = [2, 5, 3, 8, 4]\nevens = []\nfor n in nums:\n  if n % 2 == 0 and n > 2:\n    evens.add(n)\nprint(evens)',
      ok: ['It prints [8, 4]: the only numbers that are both even and bigger than 2.', 'بتطبع [8, 4]: الأرقام الوحيدة اللي هي زوجية وأكبر من 2 في نفس الوقت.'],
    }),
  },
  {
    h: ['Which guard uses De Morgan correctly?', 'أنهي شرط بيستخدم دي مورغان صح؟'],
    p: ['A guard should let visitors in only when they are **not** banned **and not** underage. The function below prints one line for each visitor. Pick the expression for the blank that prints `true`, `false`, `false`, `false` for (not banned, not underage), (banned, not underage), (not banned, underage), (banned, underage).', 'الشرط المفروض يسمح للزوار يدخلوا بس لما يكونوا **مش** ممنوعين **ومش** قاصرين. الدالة اللي تحت بتطبع سطر لكل زائر. اختار التعبير اللي يحل محل الخانة ويطبع `true` و`false` و`false` و`false` لـ (مش ممنوع، مش قاصر)، (ممنوع، مش قاصر)، (مش ممنوع، قاصر)، (ممنوع، قاصر).'],
    do: ['pick the guard expression.', 'اختار تعبير الشرط.'],
    hint: ['Test the third visitor, (banned = false, underage = true). The right guard must turn that visitor away.', 'جرّب الزائر التالت، (banned = false و underage = true). الشرط الصح لازم يرفض الزائر ده.'],
    more: ['`not (banned or underage)` lets in only the visitor who is neither banned nor underage. Leaving out the brackets gives `not banned or underage`, which is read as `(not banned) or underage`: that lets in the underage visitor just because they are not banned. De Morgan says `not (a or b)` is `(not a) and (not b)`.', '`not (banned or underage)` بتسمح بس للزائر اللي مش ممنوع ومش قاصر. لو شيلت الأقواس تبقى `not banned or underage`، وبتتقرا `(not banned) or underage`: ودي بتسمح للزائر القاصر يدخل لمجرد إنه مش ممنوع. دي مورغان بتقول `not (a or b)` هي `(not a) and (not b)`.'],
    stage: fill({
      src: 'function can_enter(banned, underage):\n  return ___\nprint(can_enter(false, false))\nprint(can_enter(true, false))\nprint(can_enter(false, true))\nprint(can_enter(true, true))',
      opts: ['not (banned or underage)', 'not banned or underage', 'banned or underage'],
      goal: 'true|false|false|false',
      ok: ['`not (banned or underage)` lets in only the visitor who is neither banned nor underage.', '`not (banned or underage)` بتسمح بس للزائر اللي مش ممنوع ومش قاصر.'],
      no: ['That guard lets the wrong visitor through. Remember that the `not` has to wrap the whole condition inside brackets.', 'الشرط ده بيسمح للزائر الغلط. افتكر إن الـ `not` لازم يلف الشرط كله جوّه أقواس.'],
    }),
  },
  {
    h: ['The guard lets an underage visitor in', 'الشرط بيسمح لزائر قاصر يدخل'],
    p: ['This guard should turn away anyone who is banned or underage. The visitor here is not banned, but is underage, so the program should print `No entry`. Instead it prints `Welcome in`. Press the line with the mistake.', 'الشرط ده المفروض يرفض أي حد ممنوع أو قاصر. الزائر هنا مش ممنوع، إنما قاصر، فالبرنامج المفروض يطبع `No entry`. إنما هو بيطبع `Welcome in`. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['Read the condition the way the computer reads it: `not` binds tightly, so `not banned or underage` is `(not banned) or underage`.', 'اقرا الشرط زي ما الكمبيوتر بيقراه: الـ `not` بتمسك بقوة، فـ `not banned or underage` هي `(not banned) or underage`.'],
    more: ['Line 3 is missing its brackets. `not banned or underage` turns away only banned visitors who are adults, and lets in an underage visitor as soon as `not banned` is true. The fixed guard is `if not (banned or underage):`, which by De Morgan is the same as `if not banned and not underage:`.', 'السطر 3 ناقصه الأقواس. `not banned or underage` بيرفض بس الممنوعين البالغين، وبيسمح للقاصر يدخل أول ما `not banned` تطلع true. الشرط الصح هو `if not (banned or underage):`، وده بدي مورغان نفس `if not banned and not underage:`.'],
    stage: bug({
      src: 'banned = false\nunderage = true\nif not banned or underage:\n  print("Welcome in")\nelse:\n  print("No entry")',
      line: 3,
      ok: ['The brackets are missing: `not (banned or underage)` is false for this visitor, so the program prints `No entry`.', 'الأقواس ناقصة: `not (banned or underage)` بتطلع false للزائر ده، فالبرنامج بيطبع `No entry`.'],
      no: ['That line is fine. Look at how the `not` is grouped with the `or`.', 'السطر ده سليم. بص على الـ `not` متجمّع مع الـ `or` إزاي.'],
    }),
  },
] satisfies Scene[];
