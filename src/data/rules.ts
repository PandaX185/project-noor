// The rules of Sahl, the teaching language in src/sims/mini.ts. Shown in the lessons (Rules.astro) and together on the language page.
// Words in CAPITALS in a form stand for something you fill in. same: Python, JavaScript, Java, C.
type T = [en: string, ar: string];
export interface Rule { name: T; form?: string; rules: T[]; same?: [string, string, string, string] }
export const langs = ['Python', 'JavaScript', 'Java', 'C'];
export const rules: Record<string, Rule[]> = {
  programs: [
    { name: ['Statements and comments', 'الأوامر والملحوظات'], form: 'STATEMENT\n# COMMENT', rules: [
      ['One statement per line. The end of the line ends the statement, so no semicolon is needed.', 'أمر واحد في كل سطر. آخر السطر هو آخر الأمر، فمش محتاج semicolon.'],
      ['Statements run from top to bottom.', 'الأوامر بتتنفّذ من فوق لتحت.'],
      ['From `#` to the end of the line is a comment and is ignored, unless the `#` is inside quotation marks.', 'من أول `#` لآخر السطر comment وبيتجاهل، إلا لو الـ `#` جوّه علامات تنصيص.'],
      ['Empty lines mean nothing. Use them to separate ideas.', 'السطر الفاضي ملوش معنى. استخدمه تفصل بين الأفكار.'],
    ], same: ['x = 1   # comment', 'x = 1;  // comment', 'x = 1;  // comment', 'x = 1;  /* comment */'] },
    { name: ['Showing something', 'عرض حاجة'], form: 'print(VALUE, VALUE, …)', rules: [
      ['`print` takes any number of values and puts one space between them.', 'الـ `print` بتاخد أي عدد قيم وبتحط مسافة واحدة بينهم.'],
      ['Each `print` makes one new line on the screen.', 'كل `print` بتعمل سطر جديد على الشاشة.'],
      ['Text is shown without its quotation marks. A calculation is worked out first.', 'الـ text بيظهر من غير علامات التنصيص. والحسبة بتتحسب الأول.'],
    ], same: ['print("Tea:", 10)', 'console.log("Tea:", 10);', 'System.out.println("Tea: " + 10);', 'printf("Tea: %d\\n", 10);'] },
  ],
  variables: [
    { name: ['Assignment', 'التخزين (assignment)'], form: 'NAME = EXPRESSION', rules: [
      ['First the right side is worked out completely. Then the result is stored under the name on the left.', 'الأول الناحية اليمين بتتحسب كلها. وبعدها الناتج يتخزّن تحت الاسم اللي على الشمال.'],
      ['If the name is new, it is created. If it exists, its old value is replaced and lost.', 'لو الاسم جديد بيتعمل. ولو موجود قيمته القديمة بتتبدل وتروح.'],
      ['Reading a name that has never been given a value is an error.', 'لو قريت اسم عمره ما خد قيمة، ده خطأ.'],
      ['A name may later hold a value of another type.', 'الاسم ممكن بعدين يشيل قيمة من نوع تاني.'],
    ], same: ['total = 10', 'let total = 10;\ntotal = 15;', 'int total = 10;\ntotal = 15;', 'int total = 10;\ntotal = 15;'] },
    { name: ['Names', 'الأسامي'], rules: [
      ['A name starts with a letter or `_`. After that, letters, digits and `_` are allowed. No spaces, no `-`.', 'الاسم بيبدأ بحرف أو `_`. وبعدها حروف وأرقام و `_`. من غير مسافات ومن غير `-`.'],
      ['Capital and small letters differ: `Total` and `total` are two names.', 'الحروف الكبيرة غير الصغيرة: `Total` و `total` اسمين مختلفين.'],
      ['The reserved words of the language, such as `if` and `return`, cannot be names.', 'الكلمات المحجوزة في اللغة زي `if` و `return` مينفعش تبقى أسامي.'],
    ], same: ['tea_price', 'teaPrice', 'teaPrice', 'tea_price'] },
  ],
  types: [
    { name: ['The basic types', 'الأنواع الأساسية'], form: 'number     10   2.5   -3\ntext       "tea"   ""\nboolean    true   false\nnothing    nothing', rules: [
      ['There is one kind of number, for whole numbers and fractions alike. It is a 64-bit floating-point number.', 'فيه نوع واحد للأرقام، الصحيحة والكسور. وهو floating point بـ 64 bit.'],
      ['Text stands between double quotation marks and must end on the same line. It cannot contain a double quotation mark itself.', 'الـ text بيبقى بين علامتين تنصيص مزدوجة ولازم يخلص في نفس السطر. ومينفعش يبقى جوّاه علامة تنصيص مزدوجة.'],
      ['`nothing` means that there is no value. It is not 0 and not an empty text.', 'الـ `nothing` معناها مفيش قيمة. مش 0 ومش text فاضي.'],
      ['`type(VALUE)` gives the name of the type as text.', 'الـ `type(VALUE)` بترجّع اسم النوع كـ text.'],
    ], same: ['int  float  str  bool  None', 'number  string  boolean\nnull  undefined', 'int  double  String\nboolean  null', 'int  double  char*\nbool  NULL'] },
    { name: ['Converting', 'التحويل'], form: 'number(TEXT)\ntext(VALUE)\nfloor(NUMBER)   round(NUMBER)', rules: [
      ['Sahl never converts by itself. `"Tea: " + 10` is an error; `"Tea: " + text(10)` is correct.', 'لغة Sahl عمرها ما بتحوّل من نفسها. `"Tea: " + 10` خطأ، و `"Tea: " + text(10)` صح.'],
      ['`number` accepts only text that is completely a number. `number("10 pounds")` is an error.', 'الـ `number` بتقبل بس text كله رقم. `number("10 pounds")` خطأ.'],
      ['`floor` goes down to the next whole number, `round` to the nearest one.', 'الـ `floor` بتنزل لأقرب رقم صحيح تحت، والـ `round` لأقرب واحد.'],
    ], same: ['int("10")\nstr(10)', 'Number("10")\nString(10)', 'Integer.parseInt("10")\nString.valueOf(10)', 'atoi("10")\nsnprintf(s, 9, "%d", 10)'] },
    { name: ['Arithmetic', 'الحساب'], form: 'A + B   A - B   A * B   A / B   A // B   A % B   -A', rules: [
      ['`/` always gives the exact quotient: `7 / 2` is 3.5. `//` rounds down: `7 // 2` is 3. `%` is what is left over: `7 % 2` is 1.', 'الـ `/` دايمًا بتدّي الناتج بالكسر: `7 / 2` بـ 3.5. والـ `//` بتقرّب لتحت: `7 // 2` بـ 3. والـ `%` هو الباقي: `7 % 2` بـ 1.'],
      ['`+` works between two numbers, two texts (joining them) or two lists (joining them). The other operators need two numbers.', 'الـ `+` بتشتغل بين رقمين، أو اتنين text (بتلزقهم)، أو اتنين lists (بتلزقهم). والباقي محتاج رقمين.'],
      ['`*`, `/`, `//` and `%` come before `+` and `-`. Equal rank goes from left to right. Brackets come first.', 'الـ `*` والـ `/` والـ `//` والـ `%` قبل الـ `+` والـ `-`. والمتساويين من الشمال لليمين. والأقواس الأول.'],
      ['Dividing by zero is an error.', 'القسمة على صفر خطأ.'],
    ], same: ['7 / 2    # 3.5\n7 // 2   # 3', '7 / 2              // 3.5\nMath.floor(7 / 2)  // 3', '7 / 2.0   // 3.5\n7 / 2     // 3', '7 / 2.0   /* 3.5 */\n7 / 2     /* 3 */'] },
  ],
  conditions: [
    { name: ['Comparing and combining', 'المقارنة والتركيب'], form: 'A == B   A != B   A < B   A > B   A <= B   A >= B   A in B\nnot A    A and B    A or B', rules: [
      ['Every comparison gives `true` or `false`.', 'كل مقارنة بتدّي `true` أو `false`.'],
      ['`<` and its relatives work between two numbers or two texts (alphabetical order). `==` works between any two values.', 'الـ `<` وأخواتها بين رقمين أو اتنين text (ترتيب أبجدي). والـ `==` بين أي قيمتين.'],
      ['Comparisons cannot be chained. Write `x > 1 and x < 5`, not `1 < x < 5`.', 'المقارنات متتسلسلش. اكتب `x > 1 and x < 5` مش `1 < x < 5`.'],
      ['`not` binds most tightly, then `and`, then `or`.', 'الـ `not` بتمسك الأول، وبعدها `and`، وبعدها `or`.'],
      ['`and` stops at the first `false`, and `or` at the first `true`. The rest is not worked out.', 'الـ `and` بتقف عند أول `false`، والـ `or` عند أول `true`. والباقي مبيتحسبش.'],
    ], same: ['a and b\na or b\nnot a', 'a && b\na || b\n!a', 'a && b\na || b\n!a', 'a && b\na || b\n!a'] },
    { name: ['Choosing', 'الاختيار'], form: 'if CONDITION:\n  LINES\nelse if CONDITION:\n  LINES\nelse:\n  LINES', rules: [
      ['The condition must be `true` or `false`. A number or a text is an error here.', 'الشرط لازم يبقى `true` أو `false`. رقم أو text هنا خطأ.'],
      ['Each first line ends with `:`, and the lines belonging to it are indented by the same number of spaces.', 'كل سطر أول بيخلص بـ `:`، والسطور اللي تبعه داخلة لجوّه بنفس عدد المسافات.'],
      ['The conditions are checked from the top. Only the first true branch runs, and the rest is skipped.', 'الشروط بتتراجع من فوق. أول فرع true بس هو اللي بيتنفّذ، والباقي يتفوّت.'],
      ['`else if` may appear any number of times, `else` at most once and only at the end.', 'الـ `else if` ينفع تتكرر براحتها، والـ `else` مرة بالكتير وفي الآخر بس.'],
    ], same: ['if total >= 100:\n    print("10% off")\nelif total >= 50:\n    print("5% off")\nelse:\n    print("full")', 'if (total >= 100) {\n  console.log("10% off");\n} else if (total >= 50) {\n  console.log("5% off");\n} else {\n  console.log("full");\n}', 'if (total >= 100) {\n  System.out.println("10% off");\n} else {\n  System.out.println("full");\n}', 'if (total >= 100) {\n  puts("10% off");\n} else {\n  puts("full");\n}'] },
  ],
  loops: [
    { name: ['Repeating while something is true', 'التكرار طول ما الشرط صح'], form: 'while CONDITION:\n  LINES', rules: [
      ['The condition is checked before every turn, also before the first. So the lines may run zero times.', 'الشرط بيتراجع قبل كل لفة، وقبل الأولى كمان. يعني السطور ممكن متتنفّذش ولا مرة.'],
      ['Something inside the loop must be able to make the condition false. This page stops a program after 1,500 steps.', 'لازم حاجة جوّه الـ loop تقدر تخلّي الشرط false. الصفحة هنا بتوقّف البرنامج بعد 1500 خطوة.'],
    ], same: ['while left > 0:\n    left = left - 1', 'while (left > 0) {\n  left = left - 1;\n}', 'while (left > 0) {\n  left = left - 1;\n}', 'while (left > 0) {\n  left = left - 1;\n}'] },
    { name: ['Going through a collection', 'المشي على مجموعة'], form: 'for NAME in COLLECTION:\n  LINES', rules: [
      ['The collection may be a list (its items), a text (its characters) or a record (its keys).', 'المجموعة ممكن تبقى list (عناصرها) أو text (حروفه) أو record (الـ keys بتاعته).'],
      ['In each turn the name receives the next one. After the loop it still holds the last.', 'كل لفة الاسم بياخد اللي بعده. وبعد الـ loop بيفضل شايل الأخير.'],
      ['`range(A, B)` gives the whole numbers from A up to, but not including, B.', 'الـ `range(A, B)` بتدّي الأرقام الصحيحة من A لحد قبل B.'],
    ], same: ['for item in items:\n    print(item)\nfor i in range(0, 5):\n    print(i)', 'for (const item of items) {\n  console.log(item);\n}\nfor (let i = 0; i < 5; i++) {\n  console.log(i);\n}', 'for (String item : items) {\n  System.out.println(item);\n}\nfor (int i = 0; i < 5; i++) {\n  System.out.println(i);\n}', 'for (int i = 0; i < 5; i++) {\n  printf("%d\\n", i);\n}'] },
    { name: ['Leaving and skipping', 'الخروج والتفويت'], form: 'break\ncontinue', rules: [
      ['`break` leaves the innermost loop at once.', 'الـ `break` بتخرج من أقرب loop فورًا.'],
      ['`continue` skips the rest of this turn and begins the next one.', 'الـ `continue` بتفوّت باقي اللفة وتبدأ اللي بعدها.'],
    ] },
  ],
  functions: [
    { name: ['Defining', 'التعريف'], form: 'function NAME(PARAMETER, PARAMETER, …):\n  LINES\n  return EXPRESSION', rules: [
      ['The definition only stores the function. It must have been reached before the first call.', 'التعريف بيخزّن الـ function بس. ولازم البرنامج يعدّي عليه قبل أول نداء.'],
      ['`return` ends the call at once and hands back one value. Without `return` the call gives `nothing`.', 'الـ `return` بتنهي النداء فورًا وترجّع قيمة واحدة. ومن غيرها النداء بيدّي `nothing`.'],
    ], same: ['def change(paid, price):\n    return paid - price', 'function change(paid, price) {\n  return paid - price;\n}', 'static int change(int paid, int price) {\n  return paid - price;\n}', 'int change(int paid, int price) {\n  return paid - price;\n}'] },
    { name: ['Calling', 'النداء'], form: 'NAME(VALUE, VALUE, …)', rules: [
      ['The values are worked out from left to right, and only then does the call begin.', 'القيم بتتحسب من الشمال لليمين، وبعدها بس النداء يبدأ.'],
      ['They are matched by position, and their number must be exactly right.', 'بيتوزّعوا بالمكان، وعددهم لازم يبقى مظبوط بالظبط.'],
      ['The brackets are required, even when they are empty. Without them you mean the function itself.', 'القوسين لازم، حتى لو فاضيين. من غيرهم انت تقصد الـ function نفسها.'],
    ], same: ['back = change(20, 15)', 'const back = change(20, 15);', 'int back = change(20, 15);', 'int back = change(20, 15);'] },
  ],
  scope: [
    { name: ['Where a name is known', 'الاسم معروف فين'], rules: [
      ['Every call creates a new, empty scope. Parameters and everything assigned inside belong to it.', 'كل نداء بيعمل scope جديد فاضي. الـ parameters وكل اللي بيتخزّن جوّه تبعه.'],
      ['Reading a name looks in the scope of the call, then in the scope around the function’s definition, and so on to the main program.', 'قراية اسم بتدوّر في scope النداء، وبعده الـ scope اللي حوالين تعريف الـ function، وهكذا لحد البرنامج الأساسي.'],
      ['Assigning inside a function always creates or changes a local name. It never changes an outer one.', 'التخزين جوّه function دايمًا بيعمل أو يغيّر اسم محلي. وعمره ما يغيّر اسم برّه.'],
      ['`if` and loops do not create a scope of their own.', 'الـ `if` والـ loops مبيعملوش scope خاص بيهم.'],
      ['A function remembers the scope in which it was defined, even after that call has ended.', 'الـ function بتفتكر الـ scope اللي اتعرّفت فيه، حتى بعد ما النداء ده يخلص.'],
    ], same: ['# like Sahl; "global x" or\n# "nonlocal x" allows changing', 'let x = 1;   // lives in { }\nvar y = 1;   // whole function', '// every { } is a scope', '/* every { } is a scope */'] },
  ],
  recursion: [
    { name: ['Calling yourself', 'لما تنادي نفسها'], form: 'function NAME(PARAMETER):\n  if BASE_CASE:\n    return ANSWER\n  return … NAME(SMALLER) …', rules: [
      ['No special word is needed. Inside its own body a function is known like any other name.', 'مش محتاج كلمة خاصة. جوّه الـ function اسمها معروف زي أي اسم.'],
      ['Every call has its own parameters and local names.', 'كل نداء ليه الـ parameters والأسامي المحلية بتاعته.'],
      ['At most 40 calls may wait at the same time on this page. Python allows about 1,000 by default, and most other languages stop when the stack memory is full.', 'الصفحة هنا بتسمح بـ 40 نداء مستنيين في نفس الوقت بالكتير. Python بتسمح بحوالي 1000 افتراضيًا، وأغلب اللغات التانية بتقف لما ذاكرة الـ stack تتملي.'],
    ] },
  ],
  'stack-heap': [
    { name: ['What is stored where', 'إيه بيتخزّن فين'], rules: [
      ['Each running call has one frame with its names. It is created at the call and removed when the call ends.', 'كل نداء شغال ليه frame واحد فيه أساميه. بيتعمل مع النداء ويتشال لما يخلص.'],
      ['Numbers, texts, `true`, `false` and `nothing` are shown directly in the frame.', 'الأرقام والـ text و `true` و `false` و `nothing` بيظهروا جوّه الـ frame على طول.'],
      ['Lists, records and objects are placed in the heap. The frame holds a reference such as `#1`.', 'الـ lists والـ records والـ objects بيتحطوا في الـ heap. والـ frame شايل reference زي `#1`.'],
      ['Whatever no name can reach any more is removed automatically.', 'أي حاجة مفيش اسم يقدر يوصلها بتتشال لوحدها.'],
    ], same: ['# automatic', '// automatic', '// automatic', 'int *p = malloc(4);\nfree(p);'] },
  ],
  references: [
    { name: ['Copying and sharing', 'النسخ والمشاركة'], form: 'B = A          share\nB = A.copy()   copy one level', rules: [
      ['Assigning or passing a list, record or object copies the reference, not the content.', 'لما تخزّن أو تبعت list أو record أو object، اللي بيتنسخ هو الـ reference مش المحتوى.'],
      ['`.copy()` makes a new list or record with the same items. Inner lists remain shared.', 'الـ `.copy()` بتعمل list أو record جديد بنفس العناصر. والـ lists اللي جوّه بتفضل مشتركة.'],
      ['`==` compares the content of lists and records. Two objects made from a class are equal only if they are the same object.', 'الـ `==` بتقارن محتوى الـ lists والـ records. أما اتنين objects من class فمتساويين بس لو هما نفس الـ object.'],
      ['`A is B` is true only if both are the same list, record or object.', 'الـ `A is B` بـ true بس لو الاتنين نفس الـ list أو الـ record أو الـ object.'],
    ], same: ['b = a.copy()\na == b   # content\na is b   # identity', 'const b = [...a];\na === b  // identity', 'var b = new ArrayList<>(a);\na.equals(b)  // content\na == b       // identity', 'memcpy(b, a, sizeof a);\np == q  /* same address */'] },
  ],
  collections: [
    { name: ['Lists', 'الـ Lists'], form: '[A, B, C]\nLIST[INDEX]          LIST[INDEX] = VALUE\nLIST.add(VALUE)      LIST.pop()   LIST.pop(INDEX)\nLIST.sort()          LIST.copy()', rules: [
      ['The first index is 0 and the last is `length(LIST) - 1`. Any other index is an error, negative ones too.', 'أول index هو 0 والأخير `length(LIST) - 1`. وأي index تاني خطأ، والسالب كمان.'],
      ['`add` puts a value at the end. `pop()` removes the last one and gives it back; `pop(INDEX)` removes the one at that position.', 'الـ `add` بتحط في الآخر. والـ `pop()` بتشيل الأخير وترجّعه، والـ `pop(INDEX)` بتشيل اللي في المكان ده.'],
      ['`sort` changes the list itself and gives back `nothing`.', 'الـ `sort` بتغيّر الـ list نفسها وبترجّع `nothing`.'],
    ], same: ['a = [1, 2]\na.append(3)\na[0]\nlen(a)', 'const a = [1, 2];\na.push(3);\na[0];\na.length;', 'var a = new ArrayList<>(List.of(1, 2));\na.add(3);\na.get(0);\na.size();', 'int a[3] = {1, 2};\na[2] = 3;\na[0];'] },
    { name: ['Records (dictionaries)', 'الـ Records (الـ dictionaries)'], form: '{KEY: VALUE, KEY: VALUE}\nRECORD["KEY"]     RECORD.KEY\nKEY in RECORD', rules: [
      ['Keys are always stored as text, and each exists only once.', 'الـ keys دايمًا بتتخزّن كـ text، وكل واحد موجود مرة واحدة.'],
      ['Assigning to a new key creates it. Reading a key that does not exist is an error.', 'لو خزّنت في key جديد بيتعمل. ولو قريت key مش موجود ده خطأ.'],
      ['`RECORD["tea"]` and `RECORD.tea` mean the same. Use the brackets when the key is in a variable.', 'الـ `RECORD["tea"]` والـ `RECORD.tea` نفس المعنى. واستخدم الأقواس لما الـ key يبقى جوّه variable.'],
    ], same: ['p = {"tea": 10}\np["tea"]\n"tea" in p', 'const p = { tea: 10 };\np.tea;\n"tea" in p;', 'var p = new HashMap<>(Map.of("tea", 10));\np.get("tea");\np.containsKey("tea");', '/* not built in */'] },
    { name: ['Text', 'الـ Text'], form: 'TEXT[INDEX]    length(TEXT)    PART in TEXT\nTEXT.upper()   TEXT.lower()    TEXT.trim()\nTEXT.split(SEPARATOR)          TEXT.replace(OLD, NEW)', rules: [
      ['Text cannot be changed in place. Every operation gives back a new text or a list.', 'الـ text مبيتغيرش في مكانه. كل عملية بترجّع text جديد أو list.'],
      ['`replace` replaces every occurrence.', 'الـ `replace` بتبدّل كل اللي تلاقيه.'],
    ], same: ['s.upper()\ns.split(",")', 's.toUpperCase();\ns.split(",");', 's.toUpperCase();\ns.split(",");', 'toupper(s[0]);\nstrtok(s, ",");'] },
  ],
  errors: [
    { name: ['Reporting and catching', 'التبليغ والمسك'], form: 'throw VALUE\n\ntry:\n  LINES\ncatch NAME:\n  LINES', rules: [
      ['`throw` ends the current call, and every waiting call, until a `catch` is found. Without one the program ends.', 'الـ `throw` بتنهي النداء الحالي وكل المستنيين لحد ما تلاقي `catch`. ولو مفيش البرنامج بيخلص.'],
      ['Every `try` has exactly one `catch`, directly below it. NAME receives the thrown value, or the message of a built-in error.', 'كل `try` ليها `catch` واحدة تحتها على طول. والـ NAME بياخد القيمة اللي اترمت، أو رسالة الخطأ الجاهز.'],
      ['After the `catch`, the program goes on below it. It does not return to the line that failed.', 'بعد الـ `catch` البرنامج بيكمّل تحتها. ومبيرجعش للسطر اللي فشل.'],
      ['Sahl has no `finally`.', 'لغة Sahl مفيهاش `finally`.'],
    ], same: ['try:\n    pay(20, 50)\nexcept ValueError as e:\n    print(e)\n# raise ValueError("…")', 'try {\n  pay(20, 50);\n} catch (e) {\n  console.log(e);\n}\n// throw new Error("…");', 'try {\n  pay(20, 50);\n} catch (Exception e) {\n  System.out.println(e);\n}\n// throw new Exception("…");', 'if (pay(20, 50) < 0) {\n  puts("problem");\n}\n/* no exceptions in C */'] },
  ],
  objects: [
    { name: ['Classes and objects', 'الـ Classes والـ objects'], form: 'class NAME:\n  function new(PARAMETER, …):\n    this.FIELD = VALUE\n  function METHOD(PARAMETER, …):\n    LINES\n\nOBJECT = NAME(VALUE, …)\nOBJECT.FIELD     OBJECT.METHOD(VALUE, …)', rules: [
      ['Only functions may stand directly inside a class.', 'جوّه الـ class على طول ينفع functions بس.'],
      ['Calling the class makes a new object and then runs `new` with it. `new` is optional.', 'لما تنادي الـ class بيتعمل object جديد وبعدها `new` تشتغل عليه. والـ `new` اختيارية.'],
      ['`this` is the object before the dot. It must be written out: `this.stock`, never just `stock`.', 'الـ `this` هي الـ object اللي قبل النقطة. ولازم تتكتب: `this.stock`، مش `stock` لوحدها.'],
      ['Fields are created by assigning to them. Sahl has no `private`; hiding is an agreement.', 'الـ fields بتتعمل بمجرد ما تخزّن فيها. ومفيش `private` في Sahl، التخبية اتفاق بينا.'],
    ], same: ['class Till:\n    def __init__(self):\n        self.total = 0\n    def add(self, price):\n        self.total += price\nt = Till()', 'class Till {\n  constructor() { this.total = 0; }\n  add(price) { this.total += price; }\n}\nconst t = new Till();', 'class Till {\n  private int total = 0;\n  void add(int price) { total += price; }\n}\nTill t = new Till();', 'struct till { int total; };\nvoid add(struct till *t, int price) {\n  t->total += price;\n}'] },
  ],
  polymorphism: [
    { name: ['Inheriting', 'الوراثة'], form: 'class NAME extends PARENT:\n  function METHOD(…):\n    super.METHOD(…)', rules: [
      ['A class has at most one parent, and the parent must be defined first.', 'الـ class ليه أب واحد بالكتير، والأب لازم يتعرّف الأول.'],
      ['A method is searched for in the object’s own class, then in the parent, and so on upwards. The first match runs.', 'الـ method بيتدوّر عليها في class الـ object نفسه، وبعده الأب، ولفوق. وأول واحدة تتلاقى تشتغل.'],
      ['`super.METHOD` begins the search in the parent, but `this` stays the same object.', 'الـ `super.METHOD` بتبدأ التدوير من الأب، بس الـ `this` هي هي نفس الـ object.'],
      ['If the child has its own `new`, the parent’s `new` runs only if you call `super.new(…)`.', 'لو الابن عنده `new` بتاعته، الـ `new` بتاعة الأب مش هتشتغل غير لو ناديت `super.new(…)`.'],
      ['There is no written interface. A call works if the method exists when it is reached.', 'مفيش interface مكتوب. النداء بيشتغل لو الـ method موجودة لما نوصله.'],
    ], same: ['class Offer(Product):\n    def cost(self):\n        return super().cost() / 2', 'class Offer extends Product {\n  cost() { return super.cost() / 2; }\n}', 'class Offer extends Product {\n  @Override\n  double cost() { return super.cost() / 2; }\n}', '/* no classes: a struct with\n   function pointers */'] },
  ],
  functional: [
    { name: ['Functions as values', 'الـ Functions كقيم'], form: 'X -> EXPRESSION\n(X, Y) -> EXPRESSION\n() -> EXPRESSION', rules: [
      ['A lambda has exactly one expression, and its value is returned automatically.', 'الـ lambda فيها expression واحد بس، وقيمته بترجع لوحدها.'],
      ['The name of a function without brackets is the function itself, and can be stored or passed on.', 'اسم الـ function من غير قوسين هو الـ function نفسها، وينفع يتخزّن أو يتبعت.'],
    ], same: ['lambda x: x * 2', 'x => x * 2', 'x -> x * 2', '/* pointer to a named function */\nint (*f)(int) = twice;'] },
    { name: ['map, filter, reduce', 'map و filter و reduce'], form: 'map(LIST, FUNCTION)\nfilter(LIST, FUNCTION)\nreduce(LIST, FUNCTION, START)', rules: [
      ['None of them changes LIST. `map` and `filter` give back a new list, `reduce` one value.', 'ولا واحدة بتغيّر الـ LIST. الـ `map` والـ `filter` بيرجّعوا list جديدة، والـ `reduce` قيمة واحدة.'],
      ['The function for `filter` must give `true` or `false`.', 'الـ function بتاعة `filter` لازم ترجّع `true` أو `false`.'],
      ['The function for `reduce` receives first what has been collected so far, then the next item.', 'الـ function بتاعة `reduce` بتاخد الأول اللي اتجمّع لحد دلوقتي، وبعده العنصر الجديد.'],
    ], same: ['[p * 2 for p in prices]\n[p for p in prices if p > 9]\nsum(prices)', 'prices.map(p => p * 2);\nprices.filter(p => p > 9);\nprices.reduce((a, p) => a + p, 0);', 'prices.stream()\n  .filter(p -> p > 9)\n  .map(p -> p * 2)\n  .reduce(0, (a, p) -> a + p);', '/* write a loop */'] },
  ],
  modules: [
    { name: ['Using another file', 'استخدام ملف تاني'], rules: [
      ['Sahl has no `import`, because every program here fits in one box. A function that returns a record of functions does the same job.', 'لغة Sahl مفيهاش `import`، لأن كل برنامج هنا في مربع واحد. و function بترجّع record من functions بتعمل نفس الشغلانة.'],
      ['In real languages the import stands at the top of the file, and the imported file runs or loads once, however often it is imported.', 'في اللغات الحقيقية الـ import بيبقى أول الملف، والملف المستورد بيشتغل أو يتحمّل مرة واحدة مهما اتعمله import.'],
    ], same: ['import prices\nprices.price_of("tea")', 'import { priceOf } from "./prices.js";\npriceOf("tea");', 'import kiosk.Prices;\nPrices.priceOf("tea");', '#include "prices.h"\nprice_of("tea");'] },
  ],
  async: [
    { name: ['Waiting without blocking', 'الاستنى من غير ما نقف'], rules: [
      ['Sahl has no `await`. Its programs run from top to bottom without interruption, so this lesson shows real JavaScript.', 'لغة Sahl مفيهاش `await`. برامجها بتمشي من فوق لتحت من غير مقاطعة، فالدرس ده فيه JavaScript حقيقي.'],
      ['In JavaScript and Python, `await` may be used only inside a function marked `async`. JavaScript also allows it at the top level of a module.', 'في JavaScript و Python، الـ `await` تتستخدم جوّه function عليها `async` بس. و JavaScript بتسمح بيها كمان في أول مستوى في الـ module.'],
      ['Calling an `async` function gives back a promise (in Python, a coroutine), not the result.', 'نداء `async` function بيرجّع promise (وفي Python اسمه coroutine) مش النتيجة.'],
    ], same: ['async def serve():\n    water = await heat()\n    return tea(water)', 'async function serve() {\n  const water = await heat();\n  return tea(water);\n}', 'CompletableFuture\n  .supplyAsync(() -> heat())\n  .thenApply(w -> tea(w));', '/* threads: pthread_create,\n   pthread_join */'] },
  ],
  testing: [
    { name: ['Writing a check', 'كتابة اختبار'], rules: [
      ['Sahl has no test tool, so we write `check(NAME, GOT, WANTED)` ourselves.', 'لغة Sahl مفيهاش أداة testing، فبنكتب `check(NAME, GOT, WANTED)` بنفسنا.'],
      ['In real tools, each test is a function. The tool finds and runs them all, and a failed comparison ends only that one test.', 'في الأدوات الحقيقية كل test هو function. والأداة بتلاقيهم وتشغّلهم كلهم، والمقارنة اللي تفشل بتنهي الـ test ده بس.'],
    ], same: ['def test_change():\n    assert change(20, 15) == 5', 'test("change", () => {\n  expect(change(20, 15)).toBe(5);\n});', '@Test\nvoid change() {\n  assertEquals(5, change(20, 15));\n}', 'assert(change(20, 15) == 5);'] },
  ],
};
/** Order on the language page. */
export const pageOrder = ['programs', 'variables', 'types', 'conditions', 'loops', 'functions', 'scope', 'recursion', 'references', 'collections', 'errors', 'objects', 'polymorphism', 'functional', 'modules'];
export const keywords = 'if else while for in function return class extends try catch throw break continue and or not true false nothing this super is'.split(' ');
export const grammar = `program    = { statement }
block      = ":" NEWLINE INDENT statement { statement } DEDENT
statement  = simple NEWLINE | if | while | for | function | class | try
simple     = target "=" expr | expr | "return" [ expr ] | "throw" expr
           | "break" | "continue"
target     = NAME | postfix "[" expr "]" | postfix "." NAME
if         = "if" expr block { "else" "if" expr block } [ "else" block ]
while      = "while" expr block
for        = "for" NAME "in" expr block
function   = "function" NAME "(" [ NAME { "," NAME } ] ")" block
class      = "class" NAME [ "extends" NAME ] ":" NEWLINE INDENT { function } DEDENT
try        = "try" block "catch" NAME block

expr       = lambda | or
lambda     = ( NAME | "(" [ NAME { "," NAME } ] ")" ) "->" expr
or         = and { "or" and }
and        = not { "and" not }
not        = "not" not | compare
compare    = sum [ ( "==" | "!=" | "<" | ">" | "<=" | ">=" | "is" | "in" ) sum ]
sum        = product { ( "+" | "-" ) product }
product    = unary { ( "*" | "/" | "//" | "%" ) unary }
unary      = "-" unary | postfix
postfix    = atom { "(" [ expr { "," expr } ] ")" | "[" expr "]" | "." NAME }
atom       = NUMBER | TEXT | NAME | "true" | "false" | "nothing" | "this" | "super"
           | "(" expr ")" | "[" [ expr { "," expr } ] "]"
           | "{" [ key ":" expr { "," key ":" expr } ] "}"
key        = NAME | TEXT | NUMBER`;
export const builtins: [string, T, string][] = [
  ['print(A, B, …)', ['shows the values on one line', 'بتعرض القيم في سطر واحد'], 'nothing'],
  ['length(X)', ['how many items, characters or keys', 'كام عنصر أو حرف أو key'], 'number'],
  ['type(X)', ['the name of the type', 'اسم النوع'], 'text'],
  ['text(X)', ['any value as text', 'أي قيمة كـ text'], 'text'],
  ['number(X)', ['a text as a number', 'text كـ رقم'], 'number'],
  ['floor(N)', ['rounds down', 'بتقرّب لتحت'], 'number'],
  ['round(N)', ['rounds to the nearest whole number', 'بتقرّب لأقرب رقم صحيح'], 'number'],
  ['range(A, B)', ['A, A + 1, … up to but not including B', 'من A لحد قبل B'], 'list'],
  ['map(LIST, F)', ['F applied to every item', 'بتطبّق F على كل عنصر'], 'list'],
  ['filter(LIST, F)', ['the items for which F says true', 'العناصر اللي F قالت عليها true'], 'list'],
  ['reduce(LIST, F, START)', ['all items combined into one value', 'كل العناصر في قيمة واحدة'], 'any'],
];
