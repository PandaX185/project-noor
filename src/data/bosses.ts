// One boss at the end of each story: a timed fix-it puzzle in the story's own place, written in Sahl.
// The tests are the boss's health: every test that passes is a hit.
import type { T } from '../sims/mini';
import type { ArenaTest } from './arena';

export interface Boss {
  id: string; // the story it ends
  name: T; story: T; task: T; seconds: number;
  starter: string; tests: ArenaTest[]; hints: [T, T];
  /** A boss fought in the practice terminal instead of the code editor: the tasks are its health. */
  terminal?: { tasks: { en: string; ar: string; check: Record<string, unknown> }[]; [k: string]: unknown };
}
const k = (en: string, ar: string = en): T => [en, ar];

export const BOSSES: Boss[] = [
  {
    id: 'machine', name: k('The Backwards Clock', 'الساعة اللي بتمشي ورا'), seconds: 300,
    story: k('The display should show 11, but it shows 13. Something is reading the bits in the wrong direction. I cannot reach the circuit from in here, so you have to fix the code before the clock runs out.', 'الشاشة المفروض تعرض 11 بس بتعرض 13. فيه حاجة بتقرا الـ bits بالعكس. أنا مش قادر أوصل للدايرة من جوّه، فانت اللي لازم تصلّح الكود قبل ما الوقت يخلص.'),
    task: k('Fix bits_to_number(bits). It takes text such as "1011" and returns the number it stands for (11). The first character is the biggest place.', 'صلّح bits_to_number(bits). بتاخد نص زي "1011" وترجّع الرقم اللي بيمثّله (11). أول حرف هو أكبر خانة.'),
    starter: `function bits_to_number(bits):
    total = 0
    place = 1
    for b in bits:
        if b == "1":
            total = total + place
        place = place * 2
    return total`,
    tests: [
      { label: k('"1011" is 11', '"1011" يساوي 11'), call: 'print(bits_to_number("1011"))', expected: '11' },
      { label: k('"1" is 1', '"1" يساوي 1'), call: 'print(bits_to_number("1"))', expected: '1' },
      { label: k('"0" is 0', '"0" يساوي 0'), call: 'print(bits_to_number("0"))', expected: '0' },
      { label: k('"100000" is 32', '"100000" يساوي 32'), call: 'print(bits_to_number("100000"))', expected: '32' },
      { label: k('"11111111" is 255', '"11111111" يساوي 255'), call: 'print(bits_to_number("11111111"))', expected: '255' },
    ],
    hints: [k('Read the bits from the left. Each new bit doubles what you have so far, and then adds itself.', 'اقرا الـ bits من الشمال. كل bit جديد بيضاعف اللي معاك لحد دلوقتي، وبعدين بيضيف نفسه.'), k('Try: total = total * 2 + number(b)', 'جرّب: total = total * 2 + number(b)')],
  },
  {
    id: 'programming', name: k('The Greedy Till', 'الدرج الطماع'), seconds: 300,
    story: k('The coin machine at the kiosk hands out only one coin of each kind, so every customer gets the wrong change and the queue keeps growing. Fix it, and give back the fewest coins possible.', 'ماكينة الفكّة في الكشك بتدّي عملة واحدة بس من كل نوع، فكل زبون بياخد فكّة غلط والطابور بيطول. صلّحها، وارجّع أقل عدد عملات ممكن.'),
    task: k('Fix coins_for(amount). The coins are 25, 10, 5 and 1. It returns how many coins make up the amount, using the fewest.', 'صلّح coins_for(amount). العملات 25 و10 و5 و1. بترجّع كام عملة بتكوّن المبلغ، بأقل عدد.'),
    starter: `function coins_for(amount):
    coins = [25, 10, 5, 1]
    count = 0
    for c in coins:
        if amount >= c:
            count = count + 1
            amount = amount - c
    return count`,
    tests: [
      { label: k('41 needs 4 coins', '41 محتاجة 4 عملات'), call: 'print(coins_for(41))', expected: '4' },
      { label: k('30 needs 2 coins', '30 محتاجة عملتين'), call: 'print(coins_for(30))', expected: '2' },
      { label: k('99 needs 9 coins', '99 محتاجة 9 عملات'), call: 'print(coins_for(99))', expected: '9' },
      { label: k('0 needs none', '0 مش محتاجة حاجة'), call: 'print(coins_for(0))', expected: '0' },
      { label: k('100 needs 4 coins', '100 محتاجة 4 عملات'), call: 'print(coins_for(100))', expected: '4' },
    ],
    hints: [k('A coin can be used many times. Which keyword repeats for as long as a condition holds?', 'العملة ممكن تتستخدم كذا مرة. إيه الكلمة اللي بتكرر طول ما الشرط صح؟'), k('Change the if into a while.', 'غيّر الـ if لـ while.')],
  },
  {
    id: 'math', name: k('The Vault of Divisors', 'خزنة القواسم'), seconds: 300,
    story: k('The vault opens with the greatest common divisor of two numbers, and the old lock works it out wrongly. Euclid’s idea is simple: replace (a, b) with (b, a mod b) until b is 0. The code below changes a before it uses it.', 'الخزنة بتتفتح بأكبر قاسم مشترك لرقمين، والقفل القديم بيحسبه غلط. فكرة إقليدس بسيطة: بدّل (a, b) بـ (b, a % b) لحد ما b تبقى 0. الكود اللي تحت بيغيّر a قبل ما يستخدمها.'),
    task: k('Fix gcd(a, b) so it returns the greatest common divisor.', 'صلّح gcd(a, b) عشان ترجّع أكبر قاسم مشترك.'),
    starter: `function gcd(a, b):
    while b > 0:
        a = b
        b = a % b
    return a`,
    tests: [
      { label: k('gcd(48, 18) is 6', 'gcd(48, 18) يساوي 6'), call: 'print(gcd(48, 18))', expected: '6' },
      { label: k('gcd(17, 5) is 1', 'gcd(17, 5) يساوي 1'), call: 'print(gcd(17, 5))', expected: '1' },
      { label: k('gcd(100, 75) is 25', 'gcd(100, 75) يساوي 25'), call: 'print(gcd(100, 75))', expected: '25' },
      { label: k('gcd(7, 0) is 7', 'gcd(7, 0) يساوي 7'), call: 'print(gcd(7, 0))', expected: '7' },
      { label: k('gcd(21, 14) is 7', 'gcd(21, 14) يساوي 7'), call: 'print(gcd(21, 14))', expected: '7' },
    ],
    hints: [k('After a = b, the old value of a is gone. Keep it somewhere first.', 'بعد a = b القيمة القديمة لـ a ضاعت. احفظها في مكان الأول.'), k('Use a third name: r = a % b, then a = b, then b = r.', 'استخدم اسم تالت: r = a % b، وبعدين a = b، وبعدين b = r.')],
  },
  {
    id: 'dsa', name: k('The Jammed Belt', 'السير العالق'), seconds: 420,
    story: k('The belt jams whenever the brackets on a parcel label do not match, like "(]" or "([)]". The checker uses a stack, but it accepts anything. Make it strict.', 'السير بيعلّق لما الأقواس في بطاقة الشحنة متتطابقش، زي "(]" أو "([)]". الفاحص بيستخدم stack، بس بيقبل أي حاجة. خلّيه صارم.'),
    task: k('Fix balanced(text). It returns true only when every closing bracket matches the most recent opener. Brackets are (), [] and {}.', 'صلّح balanced(text). بترجّع true بس لما كل قوس قفل بيطابق آخر قوس فتح. الأقواس () و [] و {}.'),
    starter: `function balanced(text):
    stack = []
    pairs = {}
    pairs[")"] = "("
    pairs["]"] = "["
    pairs["}"] = "{"
    for ch in text:
        if ch == "(" or ch == "[" or ch == "{":
            stack.add(ch)
        if ch in pairs:
            if length(stack) == 0:
                return false
            top = stack.pop()
    return length(stack) == 0`,
    tests: [
      { label: k('"([]{})" is balanced', '"([]{})" متوازنة'), call: 'print(balanced("([]{})"))', expected: 'true' },
      { label: k('"([)]" is not', '"([)]" مش متوازنة'), call: 'print(balanced("([)]"))', expected: 'false' },
      { label: k('"((" is not', '"((" مش متوازنة'), call: 'print(balanced("(("))', expected: 'false' },
      { label: k('")" alone is not', '")" لوحدها مش متوازنة'), call: 'print(balanced(")"))', expected: 'false' },
      { label: k('"{[()]}" is balanced', '"{[()]}" متوازنة'), call: 'print(balanced("{[()]}"))', expected: 'true' },
    ],
    hints: [k('When a closer arrives, look at the opener you just popped. It has to be the matching one.', 'لما قوس قفل يوصل، بُص على قوس الفتح اللي لسه طالعه. لازم يكون اللي بيطابقه.'), k('Compare top with pairs[ch], and return false when they differ.', 'قارن top بـ pairs[ch]، وارجّع false لو مختلفين.')],
  },
  {
    id: 'os', name: k('The Hogging Process', 'العملية الطمّاعة'), seconds: 420,
    story: k('On the tower’s screen one flight will not let go of the runway. A fair scheduler gives each job a short turn (the quantum) and then sends it to the back of the queue. Right now a job that is not finished simply vanishes.', 'على شاشة البرج فيه رحلة ماسكة المدرج ومش سايباه. الـ scheduler العادل بيدّي كل job دور قصير (الـ quantum) وبعدين يرجّعه آخر الطابور. دلوقتي أي job مخلصش بيختفي.'),
    task: k('Fix finish_order(jobs, quantum). Each job is [name, time needed]. It returns the names in the order the jobs finish, as one text such as "BCA".', 'صلّح finish_order(jobs, quantum). كل job عبارة عن [الاسم، الوقت المطلوب]. بترجّع الأسامي بترتيب انتهاء الـ jobs، في نص واحد زي "BCA".'),
    starter: `function finish_order(jobs, quantum):
    queue = jobs.copy()
    result = ""
    while length(queue) > 0:
        job = queue.pop(0)
        left = job[1] - quantum
        if left <= 0:
            result = result + job[0]
        else:
            job[1] = left
    return result`,
    tests: [
      { label: k('A3 B1 C2, quantum 2', 'A3 B1 C2، الـ quantum 2'), call: 'print(finish_order([["A", 3], ["B", 1], ["C", 2]], 2))', expected: 'BCA' },
      { label: k('A5 B2, quantum 2', 'A5 B2، الـ quantum 2'), call: 'print(finish_order([["A", 5], ["B", 2]], 2))', expected: 'BA' },
      { label: k('One short job', 'job قصيرة واحدة'), call: 'print(finish_order([["X", 1]], 4))', expected: 'X' },
      { label: k('A4 B4, quantum 2', 'A4 B4، الـ quantum 2'), call: 'print(finish_order([["A", 4], ["B", 4]], 2))', expected: 'AB' },
      { label: k('A6 B1 C3, quantum 3', 'A6 B1 C3، الـ quantum 3'), call: 'print(finish_order([["A", 6], ["B", 1], ["C", 3]], 3))', expected: 'BCA' },
    ],
    hints: [k('A job that still has time left must wait for another turn. Where do waiting jobs live?', 'الـ job اللي لسه ليها وقت لازم تستنى دور تاني. فين بتستنى الـ jobs؟'), k('In the else branch, put the job back with queue.add(job).', 'في فرع else، رجّع الـ job بـ queue.add(job).')],
  },
  {
    id: 'databases', name: k('The Crashed Ledger', 'دفتر الحسابات اللي وقع'), seconds: 480,
    story: k('The power went out in the middle of a transaction. When it came back, half-finished changes were sitting in the ledger. Recovery has one rule: replay the log, and keep only what was committed.', 'الكهربا قطعت في نص transaction. ولما رجعت، لقينا تغييرات ناقصة قاعدة في الدفتر. الاسترجاع ليه قاعدة واحدة: اعمل replay للـ log، وخلّي بس اللي اتعمله commit.'),
    task: k('Fix recover(log). The log is a list of lines: "begin", "set name value" and "commit". Return a record of the final values, using only committed transactions.', 'صلّح recover(log). الـ log قايمة سطور: "begin" و"set name value" و"commit". ارجّع record بالقيم النهائية، من الـ transactions اللي اتعملها commit بس.'),
    starter: `function recover(log):
    db = {}
    for line in log:
        parts = line.split(" ")
        if parts[0] == "set":
            db[parts[1]] = number(parts[2])
    return db`,
    tests: [
      { label: k('Committed value is kept', 'القيمة اللي عملها commit بتفضل'), call: 'print(recover(["begin", "set a 5", "commit", "begin", "set b 9"])["a"])', expected: '5' },
      { label: k('Uncommitted value is dropped', 'القيمة من غير commit بتتشال'), call: 'print("b" in recover(["begin", "set a 5", "commit", "begin", "set b 9"]))', expected: 'false' },
      { label: k('Two sets in one commit', 'اتنين set في commit واحد'), call: 'print(recover(["begin", "set a 1", "set b 2", "commit"])["b"])', expected: '2' },
      { label: k('A later commit wins', 'آخر commit هو اللي بيكسب'), call: 'print(recover(["begin", "set a 1", "commit", "begin", "set a 7", "commit"])["a"])', expected: '7' },
      { label: k('An empty log is empty', 'الـ log الفاضي نتيجته فاضية'), call: 'print("a" in recover([]))', expected: 'false' },
      { label: k('An uncommitted change must not overwrite', 'تغيير من غير commit ميكتبش فوق القديم'), call: 'print(recover(["begin", "set a 1", "commit", "begin", "set a 9"])["a"])', expected: '1' },
    ],
    hints: [k('Do not touch db when you see a set. Keep it aside until the commit arrives.', 'متلمسش db لما تشوف set. سيبها على جنب لحد ما الـ commit يوصل.'), k('Collect the sets in a list called pending. On commit, copy them into db. On begin, empty pending.', 'اجمع الـ sets في list اسمها pending. عند الـ commit انسخها في db. وعند الـ begin فضّي pending.')],
  },
  {
    id: 'networking', name: k('The Scrambled Parcels', 'الطرود المتلخبطة'), seconds: 480,
    story: k('Parcels cross the network in pieces. They arrive in any order, and some arrive twice. The post office needs the message back in one piece, and the way it is built now just glues the pieces in the order they came.', 'الطرود بتعدّي الشبكة حتت حتت. بتوصل بأي ترتيب، وبعضها بيوصل مرتين. مكتب البريد عايز الرسالة ترجع حتة واحدة، والكود دلوقتي بيلزق الحتت بالترتيب اللي وصلت بيه.'),
    task: k('Fix reassemble(packets). Each packet is [number, text], numbers start at 0. Return the message in number order, using each number only once.', 'صلّح reassemble(packets). كل packet هو [رقم، نص]، والأرقام بتبدأ من 0. ارجّع الرسالة بترتيب الأرقام، وكل رقم مرة واحدة.'),
    starter: `function reassemble(packets):
    out = ""
    for p in packets:
        out = out + p[1]
    return out`,
    tests: [
      { label: k('Out of order', 'بترتيب غلط'), call: 'print(reassemble([[1, "lo "], [0, "hel"], [2, "world"]]))', expected: 'hello world' },
      { label: k('A duplicate arrives', 'packet وصلت مرتين'), call: 'print(reassemble([[0, "ab"], [0, "ab"], [1, "cd"]]))', expected: 'abcd' },
      { label: k('Fully reversed', 'معكوسة بالكامل'), call: 'print(reassemble([[2, "c"], [1, "b"], [0, "a"]]))', expected: 'abc' },
      { label: k('One packet', 'packet واحدة'), call: 'print(reassemble([[0, "x"]]))', expected: 'x' },
      { label: k('Mixed with duplicates', 'متلخبطة ومعاها مكرر'), call: 'print(reassemble([[1, "b"], [0, "a"], [1, "b"], [2, "c"], [0, "a"]]))', expected: 'abc' },
    ],
    hints: [k('Use the packet number, not the arrival order. A record can remember one text for each number.', 'استخدم رقم الـ packet مش ترتيب الوصول. الـ record يقدر يفتكر نص واحد لكل رقم.'), k('slots[text(p[0])] = p[1]. Then count from 0 and add each text you have.', 'slots[text(p[0])] = p[1]. وبعدين عدّ من 0 وضيف كل نص عندك.')],
  },
  {
    id: 'tools', name: k('The Tangled Repo', 'الـ repo المتلخبط'), seconds: 480,
    story: k('I fixed the title in the app, but I did it straight on main, and main must always stay clean. The fix is sitting there, unsaved, mixed into the working folder. I cannot touch the server from in here. You have to move the fix onto its own branch, save it, bring it back the safe way, and leave the repository tidy.', 'صلّحت العنوان في التطبيق، بس عملتها على main على طول، و main لازم يفضل نضيف دايمًا. الإصلاح قاعد هناك من غير ما يتحفظ، متلخبط في فولدر الشغل. مش قادر ألمس السيرفر من هنا. لازم تنقل الإصلاح على branch خاص بيه، وتحفظه، وترجّعه بالطريقة الآمنة، وتسيب الـ repository مرتب.'),
    task: k('Use Git to do it in four steps: new branch, commit, merge into main, delete the branch. The practice terminal below is yours.', 'استخدم Git وخلّصها في أربع خطوات: branch جديد، وcommit، وmerge في main، ومسح الـ branch. الترمنال اللي قدامك بتاعك.'),
    starter: '', tests: [],
    terminal: {"dirs": ["app"], "cwd": "app", "setup": ["git init", "echo Nour App > title.txt", "git add .", "git commit -m \"Start the app\"", "echo Welcome >> title.txt", "git commit -am \"Add a welcome\"", "echo Fixed title >> title.txt"], "tasks": [{"en": "Make a branch called fix-title and move onto it. Your unsaved fix comes with you", "ar": "اعمل branch اسمه fix-title وانقل عليه. الإصلاح اللي لسه ما اتحفظش هيجي معاك", "check": {"all": [{"hasBranch": "fix-title"}, {"branch": "fix-title"}]}}, {"en": "Commit the fix on fix-title", "ar": "اعمل commit للإصلاح على fix-title", "check": {"all": [{"branch": "fix-title"}, {"clean": true}, {"commits": 3}]}}, {"en": "Go back to main and merge fix-title into it", "ar": "ارجع لـ main وادمج fix-title فيه", "check": {"all": [{"branch": "main"}, {"contains": ["title.txt", "Fixed title"]}, {"clean": true}]}}, {"en": "Tidy up: delete the branch fix-title", "ar": "نضّف: امسح الـ branch اسمه fix-title", "check": {"all": [{"noBranch": "fix-title"}, {"branch": "main"}, {"clean": true}]}}], "chips": ["git status", "git switch -c fix-title", "git commit -am \"Fix the title\"", "git switch main", "git merge fix-title", "git branch -d fix-title", "git log --oneline"], "solve": ["git switch -c fix-title", "git commit -am \"Fix the title\"", "git switch main", "git merge fix-title", "git branch -d fix-title"], "panels": "git"},
    hints: [k('Your unsaved change can travel with you when you create a new branch. Make the branch first, before anything else.', 'التغيير اللي لسه ما اتحفظش بيمشي معاك لما تعمل branch جديد. اعمل الـ branch الأول قبل أي حاجة.'), k('git switch -c fix-title, then git commit -am "Fix the title". After that, go back to main to merge.', 'git switch -c fix-title وبعدين git commit -am "Fix the title". وبعدها ارجع لـ main عشان تدمج.')],
  },
];
