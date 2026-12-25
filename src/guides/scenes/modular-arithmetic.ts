import { predict, order, trace, fill, bug, label, tile, type Scene } from '../kit';

const clock = () => [
  label(240, 18, 'a 12-hour clock face, laid out in a row', 'm dim', 12),
  ...[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => tile(28 + i * 38.5, 52, 32, 32, n, n === 10 || n === 3 ? 'on' : '', 14)),
  label(240, 96, 'start at 10, move on 5 hours: where do you land?', 'm', 14),
];

const wrapRow = () => [
  label(240, 20, 'position wraps around a ring of 5 slots', 'm dim', 12),
  ...[0, 1, 2, 3, 4].map((i) => tile(120 + i * 60, 56, 46, 36, i, i === 4 ? 'on' : '', 16)),
  label(430, 62, '↺', 'm dim', 20),
  label(240, 100, '4 + 1 = 5, and 5 wraps back to 0', 'm dim', 12),
];

export default [
  {
    h: ['10 o’clock plus 5 hours', 'الساعة 10 زائد 5 ساعات'],
    p: ['It is 10 o’clock and your shift lasts 5 hours. The row shows a 12-hour clock laid out flat. If you start at 10 and count on 5 hours, wrapping round after 12, which hour do you land on?', 'الساعة 10 وشيفتك مدتها 5 ساعات. الصف بيوضّح ساعة 12 ساعة مفرودة. لو بدأت من 10 وعدّيت 5 ساعات، ولفّيت بعد 12، هتوصل لآنهي ساعة؟'],
    do: ['pick the hour you land on.', 'اختار الساعة اللي هتوصلها.'],
    hint: ['Count on the flat row from 10: 11, 12, then back to 1, 2, 3. The answer is not the same as 10 + 5 in ordinary arithmetic.', 'عد على الصف من 10: 11، 12، وبعدين ارجع لـ 1، 2، 3. الإجابة مش زي 10 + 5 في الحساب العادي.'],
    more: ['3 o’clock, because 10 + 5 = 15 and 15 − 12 = 3. In modular arithmetic you write `15 % 12 = 3` and say 15 ≡ 3 (mod 12). The number 12 is called the modulus: every time you reach it, you start over at 0, and on a clock 0 is shown as 12.', 'الساعة 3، لأن 10 + 5 = 15 و15 − 12 = 3. في حساب الباقي بتكتب `15 % 12 = 3` وبتقول 15 ≡ 3 (mod 12). الرقم 12 اسمه المعامل (modulus): كل مرة توصل له بتبدأ من 0، وعلى الساعة الـ 0 بتتكتب 12.'],
    stage: predict({
      h: 116,
      draw: () => clock(),
      ask: ['Starting at 10, what hour is it 5 hours later?', 'لو بدأت من 10، تبقى الساعة كام بعد 5 ساعات؟'],
      opts: [['15', '15'], ['3', '3'], ['2', '2']],
      a: 1,
      ok: ['3 o’clock: 10 + 5 = 15, and 15 % 12 = 3. The 12 wraps around to 0.', 'الساعة 3: 10 + 5 = 15، و15 % 12 = 3. الـ 12 بتلف وترجع 0.'],
      no: ['A clock never shows 15. Keep counting on the row: after 12 comes 1, not 13.', 'الساعة عمرها ما بتوريّ 15. كمّل عد على الصف: بعد 12 تيجي 1 مش 13.'],
    }),
  },
  {
    h: ['Order the wrapping count', 'رتّب عدّ اللفّات'],
    p: ['A ring buffer has 5 slots numbered 0 to 4, and `pos` starts at 0. Four sentences describe how the next slot is chosen after each item is stored. Press them in the right order.', 'الـ ring buffer فيه 5 خانات من 0 لـ 4، والـ `pos` بتبدأ من 0. أربع جمل بيوصفوا إزاي الخانة اللي بعدها بتتحدد بعد كل عنصر يتخزن. دوس عليهم بالترتيب الصح.'],
    do: ['press the sentences in order.', 'دوس على الجمل بالترتيب.'],
    hint: ['Storing the item comes before moving the pointer. The pointer moves by one, and only when it would pass the last slot does it wrap to 0.', 'تخزين العنصر بييجي قبل تحريك المؤشر. المؤشر بيتحرك واحد، وبس لما يعدّي آخر خانة بيلف لـ 0.'],
    more: ['`pos` starts at 0 and moves one slot each time: 0, 1, 2, 3, 4. After slot 4 the next position would be 5, which does not exist, so `(pos + 1) % 5` wraps it back to 0. That is how ring buffers, circular queues and hash-table indexes stay inside a fixed array, and `% size` is the whole trick.', 'الـ `pos` بتبدأ من 0 وبتتحرك خانة كل مرة: 0، 1، 2، 3، 4. بعد الخانة 4 المكان الجاي هيبقى 5، وده مش موجود، فـ `(pos + 1) % 5` بتلفّه لـ 0. كده الـ ring buffers والـ circular queues وindexes الـ hash table بتفضل جوّه array بحجم ثابت، و`% size` هي الحيلة كلها.'],
    stage: order({
      items: [
        ['Store the item at buffer[pos]', 'خزّن العنصر عند buffer[pos]'],
        ['Move pos forward by one: pos + 1', 'حرّك pos لقدّام واحد: pos + 1'],
        ['Take the result modulo 5', 'خد الناتج باقي القسمة على 5'],
        ['Position 5 becomes 0, so the next write wraps round', 'المكان 5 يبقى 0، فالكتابة الجاية تلف'],
      ],
      mix: [2, 0, 3, 1],
      ok: ['Store first, then add 1, then take % 5: position 5 wraps to 0 and the ring never overflows.', 'خزّن الأول، وبعدين زوّد 1، وبعدين خد % 5: المكان 5 بيلف لـ 0 والـ ring عمره ما يطفح.'],
      no: ['Not yet. The item goes into the current slot before the pointer moves, and the wrap happens at 5, not at 4.', 'لسه. العنصر بيدخل الخانة الحالية قبل ما المؤشر يتحرك، واللفّة بتحصل عند 5 مش عند 4.'],
    }),
  },
  {
    h: ['Watch the ring buffer go round', 'شوف الـ ring buffer بيلف'],
    p: ['A ring buffer with 5 slots keeps writing items `a` to `g`. Each time, it stores the item at `pos` and then moves `pos` to `(pos + 1) % size`. Step through it and watch what happens when `f` and `g` arrive.', 'ring buffer فيه 5 خانات بيروح بيكتب العناصر من `a` لـ `g`. كل مرة بيخزّن العنصر عند `pos` وبعدين بيحرّك `pos` لـ `(pos + 1) % size`. امشي عليه خطوة خطوة وشوف بيحصل إيه لما يوصل `f` و`g`.'],
    do: ['step until the last line.', 'كمّل خطوة خطوة لحد آخر سطر.'],
    hint: ['Seven items went in, but only five slots exist. `f` and `g` overwrite the oldest items, `a` and `b`, and `pos` comes back to 0.', 'سبعة عناصر دخلوا، إنما فيه خمس خانات بس. `f` و`g` بيكتبوا فوق أقدم عنصرين، `a` و`b`، والـ `pos` بترجع 0.'],
    more: ['It prints `["f", "g", "c", "d", "e"]`, then `2` for `pos`. The buffer wraps: after `e` at slot 4, `pos` becomes `5 % 5 = 0`, so `f` lands in slot 0 and `g` in slot 1, pushing out `a` and `b`. Because `%` returns a non-negative answer, `(pos + 1) % 5` is always 0 to 4, which is why it is safer than checking `if pos == 5: pos = 0` in code with negative values.', 'بتطبع `["f", "g", "c", "d", "e"]`، وبعدين `2` للـ `pos`. الـ buffer لف: بعد `e` في الخانة 4، `pos` بقت `5 % 5 = 0`، فـ `f` نزلت في الخانة 0 و`g` في الخانة 1، وطلّعوا `a` و`b`. وبما إن `%` بترجّع إجابة مش سالبة، `(pos + 1) % 5` دايمًا من 0 لـ 4، وعشان كده أأمن من `if pos == 5: pos = 0` في كود فيه أرقام سالبة.'],
    stage: trace({
      src: 'size = 5\nbuffer = ["", "", "", "", ""]\npos = 0\nfor item in ["a", "b", "c", "d", "e", "f", "g"]:\n  buffer[pos] = item\n  pos = (pos + 1) % size\nprint(buffer)\nprint(pos)',
      ok: ['It prints ["f", "g", "c", "d", "e"] and then 2: f and g overwrote a and b, and pos points at the next free slot, 2.', 'بتطبع ["f", "g", "c", "d", "e"] وبعدين 2: f وg كتبوا فوق a وb، والـ pos بيشاور على الخانة الفاضية اللي بعدها، 2.'],
    }),
  },
  {
    h: ['Which index finds the newest item?', 'أنهي index بيلاقي أحدث عنصر؟'],
    p: ['Five items `a` to `e` were just written into a ring buffer of size 5, so `pos` wrapped back to 0. The newest item, `e`, sits at the slot just behind `pos`. Pick the expression for the blank so that the program prints `4`, the index of `e`.', 'خمس عناصر من `a` لـ `e` لسه مكتوبين في ring buffer حجمه 5، فالـ `pos` لف ورجع 0. أحدث عنصر، `e`، قاعد في الخانة اللي قبل `pos` بشوية. اختار التعبير اللي يحل محل الخانة عشان البرنامج يطبع `4`، وهو index الـ `e`.'],
    do: ['pick the index expression.', 'اختار تعبير الـ index.'],
    hint: ['Go one step back from `pos = 0`: that is −1, which is outside the buffer. You need the slot that is −1 wrapped round to the end of a ring of size 5.', 'ارجع خطوة لورا من `pos = 0`: يبقى −1، وده برّه الـ buffer. إنت عايز الخانة −1 ملفوفة لآخر الـ ring اللي حجمه 5.'],
    more: ['`(pos - 1) % size` gives `-1 % 5 = 4`, the last slot. `pos - 1` alone gives −1, and reading `buffer[-1]` is an error in this simulator (and means the last item only in some languages, like Python). `pos % size` is just 0. In languages like C or Java, `%` keeps the minus sign, so for code that must run everywhere write `(pos - 1 + size) % size`.', '`(pos - 1) % size` بتدّي `-1 % 5 = 4`، آخر خانة. `pos - 1` لوحدها بتدّي −1، وقراءة `buffer[-1]` غلط في المحاكي ده (وفي لغات زي Python معناها آخر عنصر). و`pos % size` هي 0 بس. في لغات زي C أو Java علامة الـ `%` بتفضل سالبة، فلو عايز كود يشتغل في أي مكان اكتب `(pos - 1 + size) % size`.'],
    stage: fill({
      src: 'size = 5\nbuffer = ["a", "b", "c", "d", "e"]\npos = 0\nprint(___)',
      opts: ['pos - 1', '(pos - 1) % size', 'pos % size'],
      goal: '4',
      ok: ['`(pos - 1) % size` = `-1 % 5` = 4, the index of the newest item e.', '`(pos - 1) % size` = `-1 % 5` = 4، وهو index أحدث عنصر e.'],
      no: ['That does not wrap −1 round to the end of the ring: the index must be between 0 and 4, and −1 is outside the buffer.', 'ده مش بيلف −1 لآخر الـ ring: الـ index لازم يكون بين 0 و4، والـ −1 برّه الـ buffer.'],
    }),
  },
  {
    h: ['Midnight shows up as 0', 'نص الليل بتظهر 0'],
    p: ['`to_clock(hour)` turns a 24-hour hour into a 12-hour clock reading, so 0 (midnight) should become 12, 13 should become 1 and 23 should become 11. It works for 13 and 23, but `to_clock(0)` prints `0`. Press the line with the mistake.', '`to_clock(hour)` بتحوّل الساعة بنظام 24 لساعة نظام 12، فـ 0 (نص الليل) المفروض تبقى 12، و13 تبقى 1، و23 تبقى 11. شغالة مع 13 و23، إنما `to_clock(0)` بتطبع `0`. دوس على السطر الغلط.'],
    do: ['press the line with the mistake.', 'دوس على السطر الغلط.'],
    hint: ['On a 12-hour clock the hours run 1 to 12, never 0. What does `0 % 12` and `12 % 12` give?', 'في ساعة 12 ساعة الساعات من 1 لـ 12، وعمرها ما تبقى 0. `0 % 12` و`12 % 12` بيدّوا كام؟'],
    more: ['Line 2 returns `hour % 12`, which maps midnight and noon to 0, and that is not a number a 12-hour clock shows. The fix is `(hour + 11) % 12 + 1`: hour 0 gives `11 % 12 + 1 = 12`, hour 12 gives `23 % 12 + 1 = 12`, and hour 13 gives `24 % 12 + 1 = 1`. The extra + 1 shifts the range from 0–11 to 1–12.', 'السطر 2 بيرجّع `hour % 12`، وده بيحوّل نص الليل والظهر لـ 0، وده مش رقم بيظهر على ساعة 12 ساعة. الحل `(hour + 11) % 12 + 1`: الساعة 0 بتدّي `11 % 12 + 1 = 12`، والساعة 12 بتدّي `23 % 12 + 1 = 12`، والساعة 13 بتدّي `24 % 12 + 1 = 1`. الـ + 1 الزيادة بتنقل المدى من 0–11 لـ 1–12.'],
    stage: bug({
      src: 'function to_clock(hour):\n  return hour % 12\nprint(to_clock(0))\nprint(to_clock(13))',
      line: 2,
      ok: ['It should be `return (hour + 11) % 12 + 1`: 0 becomes 12, 12 stays 12, and 13 becomes 1.', 'المفروض تكون `return (hour + 11) % 12 + 1`: الـ 0 يبقى 12، والـ 12 يفضل 12، والـ 13 يبقى 1.'],
      no: ['That line is fine. Look for a line that turns midnight into 0 instead of 12.', 'السطر ده سليم. دوّر على سطر بيحوّل نص الليل لـ 0 بدل 12.'],
    }),
  },
] satisfies Scene[];
