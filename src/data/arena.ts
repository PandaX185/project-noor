import type { T } from '../sims/mini';

export type ArenaCategory = 'programming' | 'dsa' | 'math';

export interface ArenaTest {
  label: T;
  call: string;
  expected: string;
}

export interface ArenaChallenge {
  id: string;
  category: ArenaCategory;
  /** Lesson slugs this exercise belongs to; shown at the end of those lessons. */
  lessons: string[];
  title: T;
  description: T;
  starter: string;
  tests: ArenaTest[];
}

export const ARENA_CATEGORIES: Record<ArenaCategory, T> = {
  programming: ['Programming', 'البرمجة'],
  dsa: ['Data Structures & Algorithms', 'هياكل البيانات والخوارزميات'],
  math: ['Math & Logic', 'الرياضيات والمنطق'],
};

export const ARENA_CHALLENGES: ArenaChallenge[] = [
  {
    id: 'sum-evens',
    category: 'programming',
    lessons: ['loops', 'collections'],
    title: ['Sum of Even Numbers', 'مجموع الأرقام الزوجية'],
    description: [
      'Write a function sum_evens(nums) that takes a list of numbers and returns the sum of all even numbers in the list.',
      'اكتب دالة اسمها sum_evens(nums) تاخد list من الأرقام وترجّع مجموع الأرقام الزوجية بس.',
    ],
    starter: `function sum_evens(nums):
    total = 0
    for n in nums:
        # TODO: if n is even, add n to total
        # Hint: n % 2 == 0 is true for even numbers
        total = total + 0
    return total`,
    tests: [
      { label: ['Mixed numbers [1, 2, 3, 4, 6]', 'أرقام متنوعة [1, 2, 3, 4, 6]'], call: 'print(sum_evens([1, 2, 3, 4, 6]))', expected: '12' },
      { label: ['Only odd numbers [1, 3, 5]', 'أرقام فردية بس [1, 3, 5]'], call: 'print(sum_evens([1, 3, 5]))', expected: '0' },
      { label: ['Empty list []', 'قايمة فاضية []'], call: 'print(sum_evens([]))', expected: '0' },
    ],
  },
  {
    id: 'count-vowels',
    category: 'programming',
    lessons: ['loops', 'collections'],
    title: ['Count Vowels', 'عدّ الحروف المتحركة'],
    description: [
      'Write a function count_vowels(word) that counts how many lowercase vowels (a, e, i, o, u) appear in the text word.',
      'اكتب دالة count_vowels(word) تعدّ كام حرف متحرك (a, e, i, o, u) موجود في الكلمة word.',
    ],
    starter: `function count_vowels(word):
    count = 0
    for ch in word:
        # TODO: if ch is one of a, e, i, o, u, add 1 to count
        # Hint: vowels = "aeiou", then "ch in vowels" is true for a vowel
        count = count + 0
    return count`,
    tests: [
      { label: ['"hello" -> 2', '"hello" -> 2'], call: 'print(count_vowels("hello"))', expected: '2' },
      { label: ['"programming" -> 3', '"programming" -> 3'], call: 'print(count_vowels("programming"))', expected: '3' },
      { label: ['"sky" -> 0', '"sky" -> 0'], call: 'print(count_vowels("sky"))', expected: '0' },
    ],
  },
  {
    id: 'find-max',
    category: 'dsa',
    lessons: ['arrays', 'loops'],
    title: ['Find the Maximum', 'لاقي أكبر رقم'],
    description: [
      'Write a function find_max(nums) that returns the largest number in a non-empty list nums without using any built-in max.',
      'اكتب دالة find_max(nums) ترجّع أكبر رقم في list مش فاضية nums.',
    ],
    starter: `function find_max(nums):
    best = nums[0]
    for n in nums:
        # TODO: if n is bigger than best, make it the new best
        best = best
    return best`,
    tests: [
      { label: ['[3, 9, 2, 7] -> 9', '[3, 9, 2, 7] -> 9'], call: 'print(find_max([3, 9, 2, 7]))', expected: '9' },
      { label: ['[-5, -2, -10] -> -2', '[-5, -2, -10] -> -2'], call: 'print(find_max([-5, -2, -10]))', expected: '-2' },
      { label: ['[42] -> 42', '[42] -> 42'], call: 'print(find_max([42]))', expected: '42' },
    ],
  },
  {
    id: 'binary-search',
    category: 'dsa',
    lessons: ['binary-search'],
    title: ['Binary Search', 'البحث الثنائي'],
    description: [
      'Write a function bsearch(nums, target) that searches a sorted list nums for target and returns its index, or -1 if not found.',
      'اكتب دالة bsearch(nums, target) تدور في list مترتبة nums على target وترجّع مكانه (index)، أو -1 لو مش موجود.',
    ],
    starter: `function bsearch(nums, target):
    lo = 0
    hi = length(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        # TODO: return mid when nums[mid] == target
        # TODO: when nums[mid] < target, move lo up
        # TODO: otherwise move hi down
        return -1
    return -1`,
    tests: [
      { label: ['Find 7 in [1, 3, 5, 7, 9] -> 3', 'لاقي 7 في [1, 3, 5, 7, 9] -> 3'], call: 'print(bsearch([1, 3, 5, 7, 9], 7))', expected: '3' },
      { label: ['Find 1 in [1, 3, 5, 7, 9] -> 0', 'لاقي 1 في [1, 3, 5, 7, 9] -> 0'], call: 'print(bsearch([1, 3, 5, 7, 9], 1))', expected: '0' },
      { label: ['Missing 4 in [1, 3, 5, 7, 9] -> -1', 'رقم مش موجود 4 -> -1'], call: 'print(bsearch([1, 3, 5, 7, 9], 4))', expected: '-1' },
    ],
  },
  {
    id: 'gcd',
    category: 'math',
    lessons: ['modular-arithmetic', 'induction'],
    title: ['Greatest Common Divisor (GCD)', 'القاسم المشترك الأكبر'],
    description: [
      'Write a function gcd(a, b) using Euclid’s algorithm to return the greatest common divisor of two positive integers a and b.',
      'اكتب دالة gcd(a, b) بطريقة إقليدس عشان ترجّع القاسم المشترك الأكبر لرقمين موجبين a و b.',
    ],
    starter: `function gcd(a, b):
    while b != 0:
        # TODO: replace (a, b) with (b, a % b)
        # Hint: temp = b, then b = a % b, then a = temp
        return a
    return a`,
    tests: [
      { label: ['gcd(48, 18) -> 6', 'gcd(48, 18) -> 6'], call: 'print(gcd(48, 18))', expected: '6' },
      { label: ['gcd(17, 5) -> 1', 'gcd(17, 5) -> 1'], call: 'print(gcd(17, 5))', expected: '1' },
      { label: ['gcd(100, 25) -> 25', 'gcd(100, 25) -> 25'], call: 'print(gcd(100, 25))', expected: '25' },
    ],
  },
  {
    id: 'fibonacci',
    category: 'math',
    lessons: ['recursion', 'dp-intro'],
    title: ['Fibonacci Number', 'رقم فيبوناتشي'],
    description: [
      'Write a function fib(n) that returns the n-th Fibonacci number, where fib(0) == 0, fib(1) == 1, and fib(n) == fib(n-1) + fib(n-2).',
      'اكتب دالة fib(n) ترجّع رقم فيبوناتشي رقم n، بحيث fib(0) == 0 و fib(1) == 1.',
    ],
    starter: `function fib(n):
    if n <= 1:
        return n
    a = 0
    b = 1
    i = 2
    while i <= n:
        # TODO: c = a + b, then a = b, b = c, i = i + 1
        return b
    return b`,
    tests: [
      { label: ['fib(0) -> 0', 'fib(0) -> 0'], call: 'print(fib(0))', expected: '0' },
      { label: ['fib(6) -> 8', 'fib(6) -> 8'], call: 'print(fib(6))', expected: '8' },
      { label: ['fib(10) -> 55', 'fib(10) -> 55'], call: 'print(fib(10))', expected: '55' },
    ],
  },
  {
    id: 'greet-name',
    category: 'programming',
    lessons: ['variables', 'types', 'functions'],
    title: ['Greet by Name', 'سلّم بالاسم'],
    description: [
      'Write a function greet(name) that returns the text "Hello, " followed by the name.',
      'اكتب دالة اسمها greet(name) ترجّع النص "Hello, " وبعده الاسم على طول.',
    ],
    starter: `function greet(name):
    # TODO: join "Hello, " with name using +
    return "Hello"`,
    tests: [
      { label: ['greet("Mona")', 'greet("Mona")'], call: 'print(greet("Mona"))', expected: 'Hello, Mona' },
      { label: ['greet("Nour")', 'greet("Nour")'], call: 'print(greet("Nour"))', expected: 'Hello, Nour' },
      { label: ['greet("")', 'greet("")'], call: 'print(greet(""))', expected: 'Hello, ' },
    ],
  },
  {
    id: 'is-adult',
    category: 'programming',
    lessons: ['conditions'],
    title: ['Are You an Adult?', 'هل انت بالغ؟'],
    description: [
      'Write a function is_adult(age) that returns true when age is 18 or more, and false otherwise.',
      'اكتب دالة اسمها is_adult(age) ترجّع true لو العمر 18 أو أكتر، و false غير كده.',
    ],
    starter: `function is_adult(age):
    # TODO: return age >= 18
    return false`,
    tests: [
      { label: ['is_adult(20)', 'is_adult(20)'], call: 'print(is_adult(20))', expected: 'true' },
      { label: ['is_adult(17)', 'is_adult(17)'], call: 'print(is_adult(17))', expected: 'false' },
      { label: ['is_adult(18)', 'is_adult(18)'], call: 'print(is_adult(18))', expected: 'true' },
    ],
  },
  {
    id: 'grade-letter',
    category: 'programming',
    lessons: ['conditions'],
    title: ['Letter Grade', 'التقدير بالحروف'],
    description: [
      'Write a function grade(score) that returns "A" for 90 or more, "B" for 80 or more, "C" for 60 or more, and "D" below that.',
      'اكتب دالة اسمها grade(score) ترجّع "A" لو الدرجة 90 أو أكتر، و"B" لو 80 أو أكتر، و"C" لو 60 أو أكتر، و"D" أقل من كده.',
    ],
    starter: `function grade(score):
    # TODO: checks with else if, from the top grade down
    return "D"`,
    tests: [
      { label: ['grade(95)', 'grade(95)'], call: 'print(grade(95))', expected: 'A' },
      { label: ['grade(85)', 'grade(85)'], call: 'print(grade(85))', expected: 'B' },
      { label: ['grade(40)', 'grade(40)'], call: 'print(grade(40))', expected: 'D' },
    ],
  },
  {
    id: 'repeat-word',
    category: 'programming',
    lessons: ['loops', 'functions'],
    title: ['Repeat a Word', 'كرّر الكلمة'],
    description: [
      'Write a function repeat_word(word, n) that repeats word n times and returns the joined text. Repeating 0 times gives an empty text.',
      'اكتب دالة اسمها repeat_word(word, n) تكرّر word عدد n مرات وترجّع النص كله ملزوق ببعضه. لو n صفر ترجّع نص فاضي.',
    ],
    starter: `function repeat_word(word, n):
    result = ""
    i = 0
    while i < n:
        # TODO: result = result + word, then i = i + 1
        return result
    return result`,
    tests: [
      { label: ['repeat_word("ab", 3)', 'repeat_word("ab", 3)'], call: 'print(repeat_word("ab", 3))', expected: 'ababab' },
      { label: ['repeat_word("x", 1)', 'repeat_word("x", 1)'], call: 'print(repeat_word("x", 1))', expected: 'x' },
      { label: ['repeat_word("hi", 0)', 'repeat_word("hi", 0)'], call: 'print(repeat_word("hi", 0))', expected: '' },
    ],
  },
  {
    id: 'average',
    category: 'programming',
    lessons: ['types', 'loops'],
    title: ['Average of a List', 'متوسط القايمة'],
    description: [
      'Write a function average(nums) that returns the average of a non-empty list of numbers: the sum divided by the count.',
      'اكتب دالة اسمها average(nums) ترجّع متوسط list مش فاضية من الأرقام: المجموع على العدد.',
    ],
    starter: `function average(nums):
    total = 0
    for n in nums:
        total = total + n
    # TODO: return total divided by length(nums)
    return 0`,
    tests: [
      { label: ['average([2, 4, 6])', 'average([2, 4, 6])'], call: 'print(average([2, 4, 6]))', expected: '4' },
      { label: ['average([1, 2])', 'average([1, 2])'], call: 'print(average([1, 2]))', expected: '1.5' },
      { label: ['average([10])', 'average([10])'], call: 'print(average([10]))', expected: '10' },
    ],
  },
  {
    id: 'count-target',
    category: 'programming',
    lessons: ['collections', 'loops'],
    title: ['Count a Target', 'عدّ رقم معين'],
    description: [
      'Write a function count_target(nums, x) that counts how many times the number x appears in the list nums.',
      'اكتب دالة اسمها count_target(nums, x) تعدّ كام مرة الرقم x ظهر في الليست nums.',
    ],
    starter: `function count_target(nums, x):
    count = 0
    for n in nums:
        # TODO: if n == x, add 1 to count
        count = count + 0
    return count`,
    tests: [
      { label: ['count_target([1, 2, 2, 3, 2], 2)', 'count_target([1, 2, 2, 3, 2], 2)'], call: 'print(count_target([1, 2, 2, 3, 2], 2))', expected: '3' },
      { label: ['count_target([5, 6], 9)', 'count_target([5, 6], 9)'], call: 'print(count_target([5, 6], 9))', expected: '0' },
      { label: ['count_target([7, 7], 7)', 'count_target([7, 7], 7)'], call: 'print(count_target([7, 7], 7))', expected: '2' },
    ],
  },
  {
    id: 'reverse-text',
    category: 'programming',
    lessons: ['collections', 'loops'],
    title: ['Reverse Text', 'اعكس النص'],
    description: [
      'Write a function reverse_text(s) that returns the text s backwards. Hint: walk the indexes from length(s) - 1 down to 0 and build the answer one letter at a time.',
      'اكتب دالة اسمها reverse_text(s) ترجّع النص s معكوس. تلميح: امشي على الأماكن من آخر حرف لأول حرف وابنِ الإجابة حرف حرف.',
    ],
    starter: `function reverse_text(s):
    result = ""
    i = length(s) - 1
    while i >= 0:
        # TODO: result = result + s[i], then i = i - 1
        return s
    return result`,
    tests: [
      { label: ['reverse_text("abc")', 'reverse_text("abc")'], call: 'print(reverse_text("abc"))', expected: 'cba' },
      { label: ['reverse_text("a")', 'reverse_text("a")'], call: 'print(reverse_text("a"))', expected: 'a' },
      { label: ['reverse_text("")', 'reverse_text("")'], call: 'print(reverse_text(""))', expected: '' },
    ],
  },
  {
    id: 'first-negative',
    category: 'programming',
    lessons: ['loops', 'conditions'],
    title: ['First Negative Number', 'أول رقم سالب'],
    description: [
      'Write a function first_negative(nums) that returns the index of the first negative number, or -1 when there is none. Use a counter i that goes 0, 1, 2, ...',
      'اكتب دالة اسمها first_negative(nums) ترجّع مكان (index) أول رقم سالب، أو -1 لو مفيش. استخدم عدّاد i بيزيد 0، 1، 2...',
    ],
    starter: `function first_negative(nums):
    i = 0
    while i < length(nums):
        # TODO: if nums[i] < 0, return i
        # TODO: i = i + 1
        return -1
    return -1`,
    tests: [
      { label: ['first_negative([1, 2, -3, -4])', 'first_negative([1, 2, -3, -4])'], call: 'print(first_negative([1, 2, -3, -4]))', expected: '2' },
      { label: ['first_negative([1, 2])', 'first_negative([1, 2])'], call: 'print(first_negative([1, 2]))', expected: '-1' },
      { label: ['first_negative([-5, 0])', 'first_negative([-5, 0])'], call: 'print(first_negative([-5, 0]))', expected: '0' },
    ],
  },
  {
    id: 'clamp-number',
    category: 'programming',
    lessons: ['functions', 'conditions'],
    title: ['Clamp a Number', 'ثبّت الرقم بين حدين'],
    description: [
      'Write a function clamp(x, lo, hi) that keeps x inside the range lo to hi: below lo it returns lo, above hi it returns hi, and between them it returns x itself.',
      'اكتب دالة اسمها clamp(x, lo, hi) تخلي x جوّه المدى من lo لـ hi: لو أصغر من lo ترجّع lo، ولو أكبر من hi ترجّع hi، ولو بينهم ترجّع x نفسه.',
    ],
    starter: `function clamp(x, lo, hi):
    # TODO: two checks, one for below lo and one for above hi
    return x`,
    tests: [
      { label: ['clamp(15, 0, 10)', 'clamp(15, 0, 10)'], call: 'print(clamp(15, 0, 10))', expected: '10' },
      { label: ['clamp(-3, 0, 10)', 'clamp(-3, 0, 10)'], call: 'print(clamp(-3, 0, 10))', expected: '0' },
      { label: ['clamp(5, 0, 10)', 'clamp(5, 0, 10)'], call: 'print(clamp(5, 0, 10))', expected: '5' },
    ],
  },
  {
    id: 'has-duplicate',
    category: 'programming',
    lessons: ['collections', 'sets-and-logic'],
    title: ['Any Duplicates?', 'فيه تكرار؟'],
    description: [
      'Write a function has_dup(nums) that returns true when any number appears twice, and false when every number is different. Keep a list of the numbers you have seen so far.',
      'اكتب دالة اسمها has_dup(nums) ترجّع true لو أي رقم ظهر مرتين، و false لو كل الأرقام مختلفة. خلي قايمة بالأرقام اللي شفتها لحد دلوقتي.',
    ],
    starter: `function has_dup(nums):
    seen = []
    for n in nums:
        # TODO: if n is in seen, return true; otherwise add it
        seen.add(n)
    return false`,
    tests: [
      { label: ['has_dup([1, 2, 3])', 'has_dup([1, 2, 3])'], call: 'print(has_dup([1, 2, 3]))', expected: 'false' },
      { label: ['has_dup([1, 2, 1])', 'has_dup([1, 2, 1])'], call: 'print(has_dup([1, 2, 1]))', expected: 'true' },
      { label: ['has_dup([5, 5])', 'has_dup([5, 5])'], call: 'print(has_dup([5, 5]))', expected: 'true' },
    ],
  },
  {
    id: 'safe-divide',
    category: 'programming',
    lessons: ['errors'],
    title: ['Safe division', 'القسمة بأمان'],
    description: [
      'Write a function safe_divide(a, b) that returns a divided by b, but returns -1 when b is 0. Use try and catch.',
      'اكتب دالة اسمها safe_divide(a, b) ترجّع a على b، بس لو b صفر ترجّع -1. استخدم try و catch.',
    ],
    starter: `function safe_divide(a, b):
    # TODO: if b == 0, return -1. Otherwise return a / b
    return 0`,
    tests: [
      { label: ['safe_divide(10, 2)', 'safe_divide(10, 2)'], call: 'print(safe_divide(10, 2))', expected: '5' },
      { label: ['safe_divide(7, 0)', 'safe_divide(7, 0)'], call: 'print(safe_divide(7, 0))', expected: '-1' },
      { label: ['safe_divide(9, 3)', 'safe_divide(9, 3)'], call: 'print(safe_divide(9, 3))', expected: '3' },
    ],
  },
  {
    id: 'power-rec',
    category: 'programming',
    lessons: ['recursion', 'functions'],
    title: ['Power by recursion', 'الأس بالتكرار'],
    description: [
      'Write a function power(base, n) that raises base to the power n by recursion. power(base, 0) is 1, and power(base, n) is base times power(base, n - 1). Keep n at most 10.',
      'اكتب دالة اسمها power(base, n) ترفع base لأس n بالتكرار. power(base, 0) بـ 1، و power(base, n) هي base في power(base, n - 1). خلي n عشرة أو أقل.',
    ],
    starter: `function power(base, n):
    # TODO: if n == 0, return 1
    # TODO: return base * power(base, n - 1)
    return 1`,
    tests: [
      { label: ['power(2, 5)', 'power(2, 5)'], call: 'print(power(2, 5))', expected: '32' },
      { label: ['power(3, 0)', 'power(3, 0)'], call: 'print(power(3, 0))', expected: '1' },
      { label: ['power(5, 3)', 'power(5, 3)'], call: 'print(power(5, 3))', expected: '125' },
    ],
  },
  {
    id: 'factorial-rec',
    category: 'programming',
    lessons: ['recursion'],
    title: ['Factorial', 'المضروب'],
    description: [
      'Write a function fact(n) that returns the factorial n! by recursion: fact(0) is 1, and fact(n) is n times fact(n - 1). Keep n at most 10.',
      'اكتب دالة اسمها fact(n) ترجّع مضروب n! بالتكرار: fact(0) بـ 1، و fact(n) هي n في fact(n - 1). خلي n عشرة أو أقل.',
    ],
    starter: `function fact(n):
    # TODO: if n <= 1, return 1
    # TODO: return n * fact(n - 1)
    return 1`,
    tests: [
      { label: ['fact(5)', 'fact(5)'], call: 'print(fact(5))', expected: '120' },
      { label: ['fact(0)', 'fact(0)'], call: 'print(fact(0))', expected: '1' },
      { label: ['fact(3)', 'fact(3)'], call: 'print(fact(3))', expected: '6' },
    ],
  },
  {
    id: 'mystery-fn',
    category: 'programming',
    lessons: ['testing'],
    title: ['Mystery Function', 'الدالة الغامضة'],
    description: [
      'Someone left a function that doubles its input, but it is broken. Fix double(x) so it returns 2 times x.',
      'حد ساب دالة بتضاعف المدخل بس هي بايظة. صلّح double(x) عشان ترجّع 2 في x.',
    ],
    starter: `function double(x):
    return x + 1`,
    tests: [
      { label: ['double(3)', 'double(3)'], call: 'print(double(3))', expected: '6' },
      { label: ['double(0)', 'double(0)'], call: 'print(double(0))', expected: '0' },
      { label: ['double(-4)', 'double(-4)'], call: 'print(double(-4))', expected: '-8' },
    ],
  },
  {
    id: 'is-prime',
    category: 'math',
    lessons: ['sets-and-logic', 'exponents-and-logs'],
    title: ['Is It Prime?', 'هل هو عدد أولي؟'],
    description: [
      'Write a function is_prime(n) that returns true when n is prime. Try divisors from 2 up to n - 1; numbers below 2 are not prime.',
      'اكتب دالة اسمها is_prime(n) ترجّع true لو n عدد أولي. جرّب القواسم من 2 لحد n - 1؛ والأرقام أقل من 2 مش أولية.',
    ],
    starter: `function is_prime(n):
    # TODO: if n < 2, return false
    # TODO: for d from 2 to n - 1, if n % d == 0, return false
    # TODO: return true
    return true`,
    tests: [
      { label: ['is_prime(7)', 'is_prime(7)'], call: 'print(is_prime(7))', expected: 'true' },
      { label: ['is_prime(9)', 'is_prime(9)'], call: 'print(is_prime(9))', expected: 'false' },
      { label: ['is_prime(1)', 'is_prime(1)'], call: 'print(is_prime(1))', expected: 'false' },
    ],
  },
  {
    id: 'mod-sum',
    category: 'math',
    lessons: ['modular-arithmetic'],
    title: ['Sum Modulo m', 'المجموع على الباقي'],
    description: [
      'Write a function mod_sum(nums, m) that sums the numbers in nums, then returns the total modulo m. The bonus: take the remainder at every step with total = (total + n) % m.',
      'اكتب دالة اسمها mod_sum(nums, m) تجمع الأرقام اللي في nums وبعدين ترجّع المجموع على الباقي m. والحركة الحلوة: خد الباقي كل خطوة بـ total = (total + n) % m.',
    ],
    starter: `function mod_sum(nums, m):
    total = 0
    for n in nums:
        # TODO: total = (total + n) % m
        total = total + 0
    return total`,
    tests: [
      { label: ['mod_sum([10, 20, 30], 7)', 'mod_sum([10, 20, 30], 7)'], call: 'print(mod_sum([10, 20, 30], 7))', expected: '4' },
      { label: ['mod_sum([1, 2, 3], 5)', 'mod_sum([1, 2, 3], 5)'], call: 'print(mod_sum([1, 2, 3], 5))', expected: '1' },
      { label: ['mod_sum([], 9)', 'mod_sum([], 9)'], call: 'print(mod_sum([], 9))', expected: '0' },
    ],
  },
  {
    id: 'count-divisors',
    category: 'math',
    lessons: ['counting', 'modular-arithmetic'],
    title: ['Count the Divisors', 'عدّ القواسم'],
    description: [
      'Write a function count_divisors(n) that counts how many integers from 1 to n divide n exactly. Assume n is positive.',
      'اكتب دالة اسمها count_divisors(n) تعدّ كام عدد من 1 لحد n بيقسم n بالظبط. افترض إن n موجب.',
    ],
    starter: `function count_divisors(n):
    count = 0
    d = 1
    while d <= n:
        # TODO: if n % d == 0, add 1 to count
        # TODO: d = d + 1
        return count
    return count`,
    tests: [
      { label: ['count_divisors(6)', 'count_divisors(6)'], call: 'print(count_divisors(6))', expected: '4' },
      { label: ['count_divisors(1)', 'count_divisors(1)'], call: 'print(count_divisors(1))', expected: '1' },
      { label: ['count_divisors(12)', 'count_divisors(12)'], call: 'print(count_divisors(12))', expected: '6' },
    ],
  },
  {
    id: 'sum-triangle',
    category: 'math',
    lessons: ['induction', 'loops'],
    title: ['Triangular Numbers', 'الأعداد المثلثية'],
    description: [
      'Write a function tri(n) that returns 1 + 2 + ... + n with a loop. This is the formula the induction lesson proves in closed form.',
      'اكتب دالة اسمها tri(n) ترجّع 1 + 2 + ... + n بحلقة. دي هي الصيغة اللي درس الاستقراء أثبتها بشكل مختصر.',
    ],
    starter: `function tri(n):
    total = 0
    i = 1
    while i <= n:
        # TODO: total = total + i, then i = i + 1
        return total
    return total`,
    tests: [
      { label: ['tri(5)', 'tri(5)'], call: 'print(tri(5))', expected: '15' },
      { label: ['tri(0)', 'tri(0)'], call: 'print(tri(0))', expected: '0' },
      { label: ['tri(1)', 'tri(1)'], call: 'print(tri(1))', expected: '1' },
    ],
  },
  {
    id: 'coin-flip-odds',
    category: 'math',
    lessons: ['probability', 'counting'],
    title: ['Counting Favourable Outcomes', 'عدّ النتايج المناسبة'],
    description: [
      'Write a function prob_at_least_one_heads(flips) that counts how many of the 2 to the flips outcomes have at least one head, by looping the outcome numbers from 0 to (2 to the flips) - 1 and testing the bits... simpler: count outcomes where the number is not 0. But in Sahl you have no power operator, so first compute total = 2 * 2 * ... (flips times) with a loop, then return total - 1.',
      'اكتب دالة اسمها prob_at_least_one_heads(flips) تعدّ كام نتيجة من نتايج رمي العملة فيها هيد واحد على الأقل. الأسهل: احسب العدد الكلي 2 في 2 في 2... (flips مرة) بحلقة، وبعدين رجّع الكلي ناقص واحد (النتيجة اللي مفيهاش ولا هيد).',
    ],
    starter: `function prob_at_least_one_heads(flips):
    total = 1
    i = 0
    while i < flips:
        # TODO: total = total * 2, then i = i + 1
        return total - 1
    return total - 1`,
    tests: [
      { label: ['prob_at_least_one_heads(1)', 'prob_at_least_one_heads(1)'], call: 'print(prob_at_least_one_heads(1))', expected: '1' },
      { label: ['prob_at_least_one_heads(2)', 'prob_at_least_one_heads(2)'], call: 'print(prob_at_least_one_heads(2))', expected: '3' },
      { label: ['prob_at_least_one_heads(3)', 'prob_at_least_one_heads(3)'], call: 'print(prob_at_least_one_heads(3))', expected: '7' },
    ],
  },
  {
    id: 'is-multiple',
    category: 'math',
    lessons: ['modular-arithmetic', 'types'],
    title: ['Multiple of m?', 'من مضاعفات m؟'],
    description: [
      'Write a function is_multiple(n, m) that returns true exactly when n modulo m is 0.',
      'اكتب دالة اسمها is_multiple(n, m) ترجّع true بالظبط لما باقي قسمة n على m يطلع صفر.',
    ],
    starter: `function is_multiple(n, m):
    # TODO: return n % m == 0
    return false`,
    tests: [
      { label: ['is_multiple(12, 4)', 'is_multiple(12, 4)'], call: 'print(is_multiple(12, 4))', expected: 'true' },
      { label: ['is_multiple(13, 4)', 'is_multiple(13, 4)'], call: 'print(is_multiple(13, 4))', expected: 'false' },
      { label: ['is_multiple(0, 5)', 'is_multiple(0, 5)'], call: 'print(is_multiple(0, 5))', expected: 'true' },
    ],
  },
  {
    id: 'sum-list',
    category: 'dsa',
    lessons: ['arrays', 'loops'],
    title: ['Sum a List', 'اجمع القايمة'],
    description: [
      'Write a function sum_list(nums) that returns the sum of every number in nums. An empty list sums to 0.',
      'اكتب دالة اسمها sum_list(nums) ترجّع مجموع كل الأرقام اللي في nums. الليست الفاضية مجموعها صفر.',
    ],
    starter: `function sum_list(nums):
    total = 0
    for n in nums:
        # TODO: total = total + n
        total = total + 0
    return total`,
    tests: [
      { label: ['sum_list([1, 2, 3])', 'sum_list([1, 2, 3])'], call: 'print(sum_list([1, 2, 3]))', expected: '6' },
      { label: ['sum_list([])', 'sum_list([])'], call: 'print(sum_list([]))', expected: '0' },
      { label: ['sum_list([-1, 1])', 'sum_list([-1, 1])'], call: 'print(sum_list([-1, 1]))', expected: '0' },
    ],
  },
  {
    id: 'find-min',
    category: 'dsa',
    lessons: ['arrays', 'loops'],
    title: ['Find the Minimum', 'لاقي أصغر رقم'],
    description: [
      'Write a function find_min(nums) that returns the smallest number in a non-empty list nums.',
      'اكتب دالة اسمها find_min(nums) ترجّع أصغر رقم في list مش فاضية nums.',
    ],
    starter: `function find_min(nums):
    best = nums[0]
    for n in nums:
        # TODO: if n is smaller than best, make it the new best
        best = best
    return best`,
    tests: [
      { label: ['[3, 1, 2] -> 1', '[3, 1, 2] -> 1'], call: 'print(find_min([3, 1, 2]))', expected: '1' },
      { label: ['[-5, -2, -10] -> -10', '[-5, -2, -10] -> -10'], call: 'print(find_min([-5, -2, -10]))', expected: '-10' },
      { label: ['[42] -> 42', '[42] -> 42'], call: 'print(find_min([42]))', expected: '42' },
    ],
  },
  {
    id: 'linear-search',
    category: 'dsa',
    lessons: ['arrays', 'binary-search'],
    title: ['Linear Search', 'البحث الخطي'],
    description: [
      'Write a function lsearch(nums, target) that walks the list from the first element and returns the index of the first match, or -1 when target is nowhere. Use a counter i.',
      'اكتب دالة اسمها lsearch(nums, target) تمشي على الليست من أول عنصر وترجّع مكان أول تطابق، أو -1 لو target مش موجودة خالص. استخدم عدّاد i.',
    ],
    starter: `function lsearch(nums, target):
    i = 0
    while i < length(nums):
        # TODO: if nums[i] == target, return i
        # TODO: i = i + 1
        return -1
    return -1`,
    tests: [
      { label: ['find 5 in [2, 5, 9]', 'find 5 in [2, 5, 9]'], call: 'print(lsearch([2, 5, 9], 5))', expected: '1' },
      { label: ['find 7 in [2, 5, 9]', 'find 7 in [2, 5, 9]'], call: 'print(lsearch([2, 5, 9], 7))', expected: '-1' },
      { label: ['find 2 in [2, 5, 9]', 'find 2 in [2, 5, 9]'], call: 'print(lsearch([2, 5, 9], 2))', expected: '0' },
    ],
  },
  {
    id: 'bubble-sort',
    category: 'dsa',
    lessons: ['simple-sorts'],
    title: ['Bubble Sort', 'فرز الفقاعات'],
    description: [
      'Write a function bubble(nums) that returns a sorted copy of nums using bubble sort: copy the list, then repeatedly swap neighbouring out-of-order pairs. Never change the original list.',
      'اكتب دالة اسمها bubble(nums) ترجّع نسخة مترتبة من nums بطريقة فرز الفقاعات: انسخ الليست، وبعدين بدّل كل جارين مش مترتبين. أوعى تغيّر الليست الأصلية.',
    ],
    starter: `function bubble(nums):
    a = nums.copy()
    # TODO: for i from 0 up, for j from 0 to length(a) - 2 - i:
    # TODO: if a[j] > a[j + 1], swap them with a temp
    return a`,
    tests: [
      { label: ['bubble([3, 1, 2])', 'bubble([3, 1, 2])'], call: 'print(bubble([3, 1, 2]))', expected: '[1, 2, 3]' },
      { label: ['bubble([5, 5, 1])', 'bubble([5, 5, 1])'], call: 'print(bubble([5, 5, 1]))', expected: '[1, 5, 5]' },
      { label: ['bubble([2, 1])', 'bubble([2, 1])'], call: 'print(bubble([2, 1]))', expected: '[1, 2]' },
    ],
  },
  {
    id: 'selection-sort',
    category: 'dsa',
    lessons: ['simple-sorts'],
    title: ['Selection Sort', 'فرز الاختيار'],
    description: [
      'Write a function selection(nums) that returns a sorted copy of nums using selection sort: each round, find the smallest remaining value and swap it into place.',
      'اكتب دالة اسمها selection(nums) ترجّع نسخة مترتبة من nums بفرز الاختيار: كل مرة لاقي أصغر قيمة باقية وبدّلها مكانها.',
    ],
    starter: `function selection(nums):
    a = nums.copy()
    # TODO: for each i, find the smallest index m from i to the end,
    # TODO: then swap a[i] and a[m]
    return a`,
    tests: [
      { label: ['selection([4, 2, 3])', 'selection([4, 2, 3])'], call: 'print(selection([4, 2, 3]))', expected: '[2, 3, 4]' },
      { label: ['selection([1, 3, 2])', 'selection([1, 3, 2])'], call: 'print(selection([1, 3, 2]))', expected: '[1, 2, 3]' },
      { label: ['selection([9])', 'selection([9])'], call: 'print(selection([9]))', expected: '[9]' },
    ],
  },
  {
    id: 'merge-sorted',
    category: 'dsa',
    lessons: ['divide-conquer', 'fast-sorts'],
    title: ['Merge Two Sorted Lists', 'ادمج ليستتين مترتبتين'],
    description: [
      'Write a function merge(a, b) that merges two sorted lists into one sorted list, like the merging step of merge sort. Take from the front of a or b, whichever is smaller.',
      'اكتب دالة اسمها merge(a, b) تدمج ليستتين مترتبتين في ليست واحدة مترتبة، زي خطوة الدمج في فرز الدمج. خد من قدام a أو b، الأصغر فيهم.',
    ],
    starter: `function merge(a, b):
    out = []
    # TODO: while both lists still have items, add the smaller front
    # TODO: then add whatever is left of a, then whatever is left of b
    return out`,
    tests: [
      { label: ['merge([1, 3, 5], [2, 4])', 'merge([1, 3, 5], [2, 4])'], call: 'print(merge([1, 3, 5], [2, 4]))', expected: '[1, 2, 3, 4, 5]' },
      { label: ['merge([], [1])', 'merge([], [1])'], call: 'print(merge([], [1]))', expected: '[1]' },
      { label: ['merge([2], [1, 3])', 'merge([2], [1, 3])'], call: 'print(merge([2], [1, 3]))', expected: '[1, 2, 3]' },
    ],
  },
  {
    id: 'stack-push-pop',
    category: 'dsa',
    lessons: ['stacks'],
    title: ['Stack: push and pop', 'الستاك: حط و خد'],
    description: [
      'Write a function stack_ops() that starts with an empty stack, pushes 1, 2, 3 with add, then pops twice and returns the list that remains, which should be [1].',
      'اكتب دالة اسمها stack_ops() تبدأ بستاك فاضي، تحط 1 و 2 و 3 بـ add، وبعدين تشيل مرتين وترجّع الليست اللي فاضلة، وهي [1].',
    ],
    starter: `function stack_ops():
    s = []
    # TODO: s.add(1), s.add(2), s.add(3), then s.pop() twice
    return s`,
    tests: [
      { label: ['stack_ops()', 'stack_ops()'], call: 'print(stack_ops())', expected: '[1]' },
      { label: ['stack_ops() again', 'stack_ops() again'], call: 'print(stack_ops())', expected: '[1]' },
      { label: ['stack_ops() once more', 'stack_ops() once more'], call: 'print(stack_ops())', expected: '[1]' },
    ],
  },
  {
    id: 'queue-dequeue',
    category: 'dsa',
    lessons: ['queues'],
    title: ['Queue: join and leave', 'الطابور: يدخل ويطلع'],
    description: [
      'Write a function queue_ops(names) that treats a copy of names as a queue: remove people from the front with pop(0) twice, then add "Zainab" at the back, and return who is left.',
      'اكتب دالة اسمها queue_ops(names) تعامل نسخة من names كطابور: شيل من قدام بـ pop(0) مرتين، وبعدين ضيف "Zainab" في آخر الطابور، وترجّع اللي فاضل.',
    ],
    starter: `function queue_ops(names):
    q = names.copy()
    # TODO: q.pop(0) twice, then q.add("Zainab")
    return q`,
    tests: [
      { label: ['queue_ops(["Mona", "Karim", "Laila"])', 'queue_ops(["Mona", "Karim", "Laila"])'], call: 'print(queue_ops(["Mona", "Karim", "Laila"]))', expected: '["Laila", "Zainab"]' },
      { label: ['queue_ops(["A", "B", "C", "D"])', 'queue_ops(["A", "B", "C", "D"])'], call: 'print(queue_ops(["A", "B", "C", "D"]))', expected: '["C", "D", "Zainab"]' },
      { label: ['queue_ops(["X", "Y", "Z"])', 'queue_ops(["X", "Y", "Z"])'], call: 'print(queue_ops(["X", "Y", "Z"]))', expected: '["Z", "Zainab"]' },
    ],
  },
  {
    id: 'prefix-sums',
    category: 'dsa',
    lessons: ['prefix-sums', 'loops'],
    title: ['Running Totals', 'المجاميع التراكمية'],
    description: [
      'Write a function prefix_sums(nums) that returns a new list where each entry is the sum of all numbers up to and including that position.',
      'اكتب دالة اسمها prefix_sums(nums) ترجّع ليست جديدة كل خانة فيها هي مجموع الأرقام لحد الخانة دي شاملة.',
    ],
    starter: `function prefix_sums(nums):
    out = []
    total = 0
    for n in nums:
        # TODO: total = total + n, then out.add(total)
        total = total + 0
    return out`,
    tests: [
      { label: ['prefix_sums([1, 2, 3])', 'prefix_sums([1, 2, 3])'], call: 'print(prefix_sums([1, 2, 3]))', expected: '[1, 3, 6]' },
      { label: ['prefix_sums([5])', 'prefix_sums([5])'], call: 'print(prefix_sums([5]))', expected: '[5]' },
      { label: ['prefix_sums([])', 'prefix_sums([])'], call: 'print(prefix_sums([]))', expected: '[]' },
    ],
  },
  {
    id: 'two-sum',
    category: 'dsa',
    lessons: ['two-pointers', 'hash-tables'],
    title: ['Two Numbers That Add Up', 'رقمين مجموعهم كذا'],
    description: [
      'Write a function two_sum(nums, target) that returns true exactly when two different positions in nums hold numbers that add up to target. Try every pair with two nested loops over indexes i and j.',
      'اكتب دالة اسمها two_sum(nums, target) ترجّع true بالظبط لما رقمين في مكانين مختلفين في nums مجموعهم target. جرّب كل زوج بحلقتين متداخلتين على الأماكن i و j.',
    ],
    starter: `function two_sum(nums, target):
    # TODO: i from 0, j from i + 1, if nums[i] + nums[j] == target, return true
    return false`,
    tests: [
      { label: ['two_sum([2, 7, 11], 9)', 'two_sum([2, 7, 11], 9)'], call: 'print(two_sum([2, 7, 11], 9))', expected: 'true' },
      { label: ['two_sum([1, 2, 3], 7)', 'two_sum([1, 2, 3], 7)'], call: 'print(two_sum([1, 2, 3], 7))', expected: 'false' },
      { label: ['two_sum([3, 3], 6)', 'two_sum([3, 3], 6)'], call: 'print(two_sum([3, 3], 6))', expected: 'true' },
    ],
  },
  {
    id: 'is-sorted',
    category: 'dsa',
    lessons: ['arrays', 'simple-sorts'],
    title: ['Is It Sorted?', 'هل هي مترتبة؟'],
    description: [
      'Write a function is_sorted(nums) that returns true when every number is less than or equal to the one after it, and false otherwise. An empty or one-item list counts as sorted.',
      'اكتب دالة اسمها is_sorted(nums) ترجّع true لو كل رقم أقل من أو يساوي اللي بعده، و false غير كده. الليست الفاضية أو اللي فيها عنصر واحد تعتبر مترتبة.',
    ],
    starter: `function is_sorted(nums):
    # TODO: compare neighbours nums[i] and nums[i + 1] for every i
    return true`,
    tests: [
      { label: ['is_sorted([1, 2, 2, 3])', 'is_sorted([1, 2, 2, 3])'], call: 'print(is_sorted([1, 2, 2, 3]))', expected: 'true' },
      { label: ['is_sorted([1, 3, 2])', 'is_sorted([1, 3, 2])'], call: 'print(is_sorted([1, 3, 2]))', expected: 'false' },
      { label: ['is_sorted([])', 'is_sorted([])'], call: 'print(is_sorted([]))', expected: 'true' },
    ],
  },
  {
    id: 'frequency',
    category: 'dsa',
    lessons: ['hash-tables', 'collections'],
    title: ['Who Appears Most?', 'مين بيظهر أكتر؟'],
    description: [
      'Write a function most_frequent(names) that returns the name that appears most often in the list. Count with a record-free approach: for each name, use a helper list of counted names... simpler and still honest: return the name whose count, computed by scanning the whole list, is highest. Ties go to the name met first.',
      'اكتب دالة اسمها most_frequent(names) ترجّع أكتر اسم بيتكرر في الليست. احسب عدد كل اسم بمسح الليست كلها، والأكتر عددًا يفوز. ولو تعادل، الاسم اللي قابلته الأول يكسب.',
    ],
    starter: `function most_frequent(names):
    # TODO: keep best and best_count; for each name, count it by scanning names
    return names[0]`,
    tests: [
      { label: ['most_frequent(["b", "a", "a"])', 'most_frequent(["b", "a", "a"])'], call: 'print(most_frequent(["b", "a", "a"]))', expected: 'a' },
      { label: ['most_frequent(["x", "y", "y"])', 'most_frequent(["x", "y", "y"])'], call: 'print(most_frequent(["x", "y", "y"]))', expected: 'y' },
      { label: ['most_frequent(["s", "t"])', 'most_frequent(["s", "t"])'], call: 'print(most_frequent(["s", "t"]))', expected: 's' },
    ],
  },
  {
    id: 'count-steps',
    category: 'dsa',
    lessons: ['dp-intro', 'recursion'],
    title: ['Ways to Climb Stairs', 'طرق طلوع السلّم'],
    description: [
      'Write a function ways(n) that counts the ways to climb n stairs taking 1 or 2 steps at a time, by recursion: ways(0) is 1, ways(1) is 1, and ways(n) is ways(n - 1) + ways(n - 2). Keep n at most 15.',
      'اكتب دالة اسمها ways(n) تعدّ طرق طلوع n سلمة بخطوات 1 أو 2 في كل مرة، بالتكرار: ways(0) بـ 1، و ways(1) بـ 1، و ways(n) هي ways(n - 1) + ways(n - 2). خلي n خمسة عشر أو أقل.',
    ],
    starter: `function ways(n):
    # TODO: if n <= 1, return 1
    # TODO: return ways(n - 1) + ways(n - 2)
    return 1`,
    tests: [
      { label: ['ways(1)', 'ways(1)'], call: 'print(ways(1))', expected: '1' },
      { label: ['ways(3)', 'ways(3)'], call: 'print(ways(3))', expected: '3' },
      { label: ['ways(5)', 'ways(5)'], call: 'print(ways(5))', expected: '8' },
    ],
  },
  {
    id: 'greedy-change',
    category: 'dsa',
    lessons: ['greedy'],
    title: ['Greedy Change', 'الفكة الجشعة'],
    description: [
      'Write a function greedy_coins(amount) that makes change for amount using the largest coins first: 25, then 10, then 5, then 1. Return the total number of coins. Example: 41 makes 25 + 10 + 5 + 1, which is 4 coins.',
      'اكتب دالة اسمها greedy_coins(amount) تعمل فكة للمبلغ بأكبر العملات الأول: 25، وبعدين 10، وبعدين 5، وبعدين 1. ورجّع العدد الكلي للعملات. مثال: 41 تتعمل 25 + 10 + 5 + 1، يعني 4 عملات.',
    ],
    starter: `function greedy_coins(amount):
    coins = 0
    # TODO: for each coin 25, 10, 5, 1: while amount >= coin, subtract and count
    return coins`,
    tests: [
      { label: ['greedy_coins(41)', 'greedy_coins(41)'], call: 'print(greedy_coins(41))', expected: '4' },
      { label: ['greedy_coins(30)', 'greedy_coins(30)'], call: 'print(greedy_coins(30))', expected: '2' },
      { label: ['greedy_coins(0)', 'greedy_coins(0)'], call: 'print(greedy_coins(0))', expected: '0' },
    ],
  },
  {
    id: 'min-list',
    category: 'dsa',
    lessons: ['arrays', 'big-o'],
    title: ['Smallest in One Pass', 'الأصغر في لفة واحدة'],
    description: [
      'Write a function find_min_fast(nums) that returns the smallest number in a non-empty list in a single pass, remembering only the champion so far.',
      'اكتب دالة اسمها find_min_fast(nums) ترجّع أصغر رقم في ليست مش فاضية في لفة واحدة، وانت فاكر البطل لحد دلوقتي بس.',
    ],
    starter: `function find_min_fast(nums):
    # TODO: champion = nums[0]; for each n, replace champion when n is smaller
    return nums[0]`,
    tests: [
      { label: ['find_min_fast([9, 4, 7])', 'find_min_fast([9, 4, 7])'], call: 'print(find_min_fast([9, 4, 7]))', expected: '4' },
      { label: ['find_min_fast([3])', 'find_min_fast([3])'], call: 'print(find_min_fast([3]))', expected: '3' },
      { label: ['find_min_fast([-1, -8, 0])', 'find_min_fast([-1, -8, 0])'], call: 'print(find_min_fast([-1, -8, 0]))', expected: '-8' },
    ],
  },
];

// One hint per challenge, shown by Nour in the Arena when asked.
export const ARENA_HINTS: Record<string, T> = {
  'sum-evens': ['For each number n, ask: is n % 2 == 0? If yes, add n itself to total — not 1.', 'ل each رقم n اسأل: هل n % 2 == 0؟ لو أيوه ضيف n نفسه لـ total — مش 1.'],
  'count-vowels': ['Make vowels = "aeiou", then for each letter ch ask: is ch in vowels? If yes, count = count + 1.', 'اعمل vowels = "aeiou"، وبعدين لكل حرف ch اسأل: هل ch جوّه vowels؟ لو أيوه count = count + 1.'],
  'find-max': ['Start with best = nums[0]. For each n, if n > best, replace best with n.', 'ابدأ بـ best = nums[0]. ولكل n، لو n > best استبدل best بـ n.'],
  'binary-search': ['Look at mid = (lo + hi) // 2. If nums[mid] is the target return mid; if it is smaller, search.right; if bigger, search left.', 'بص على mid = (lo + hi) // 2. لو nums[mid] هي الهدف رجّع mid؛ لو أصغر دوّر يمين؛ لو أكبر دوّر شمال.'],
  'gcd': ['While b is not 0: temp = b, b = a % b, a = temp. When b hits 0, a is the answer.', 'طول ما b مش صفر: temp = b، b = a % b، a = temp. لما b يوصل صفر، a هو الحل.'],
  'fibonacci': ['Keep the last two numbers a and b. Each step: c = a + b, then a = b, b = c, i = i + 1.', 'خلي آخر رقمين a و b. كل خطوة: c = a + b، وبعدين a = b، b = c، i = i + 1.'],
  'greet-name': ['Text joins with +. Return "Hello, " + name.', 'النصوص بتتلزق بـ +. رجّع "Hello, " + name.'],
  'is-adult': ['One comparison does it: return age >= 18.', 'مقارنة واحدة تكفي: رجّع age >= 18.'],
  'grade-letter': ['Check from the top grade down with else if: >= 90 gives A, then >= 80 B, then >= 60 C, else D.', 'راجع من أعلى تقدير لتحت بـ else if: 90 أو أكتر A، وبعدين 80 أو أكتر B، وبعدين 60 أو أكتر C، غير كده D.'],
  'repeat-word': ['Start with result = "". Loop n times: result = result + word.', 'ابدأ بـ result = "". ولف n مرة: result = result + word.'],
  'average': ['Add everything up first, then divide by length(nums).', 'اجمع كل حاجة الأول، وبعدين اقسم على length(nums).'],
  'count-target': ['For each n, if n == x then count = count + 1.', 'لكل n، لو n == x يبقى count = count + 1.'],
  'reverse-text': ['Walk i from length(s) - 1 down to 0, each time result = result + s[i].', 'امشي بـ i من طول النص ناقص واحد لحد صفر، وكل مرة result = result + s[i].'],
  'first-negative': ['Keep i counting 0, 1, 2... If nums[i] < 0, return i straight away.', 'خلي i يعدّ 0، 1، 2... لو nums[i] < 0 رجّع i على طول.'],
  'clamp-number': ['Two checks: if x < lo return lo; else if x > hi return hi; else return x.', 'فحصين: لو x < lo رجّع lo؛ ولو x > hi رجّع hi؛ غير كده رجّع x.'],
  'has-duplicate': ['Keep a seen list. If n is already in seen, return true; otherwise seen.add(n). At the end return false.', 'خلي ليست seen. لو n موجودة في seen رجّع true؛ غير كده seen.add(n). وفي الآخر رجّع false.'],
  'safe-divide': ['If b == 0, return -1 before dividing. Otherwise return a / b.', 'لو b صفر رجّع -1 قبل القسمة. غير كده رجّع a / b.'],
  'power-rec': ['Base case: n == 0 gives 1. Otherwise base * power(base, n - 1).', 'الحالة الأساسية: n == 0 بـ 1. غير كده base * power(base, n - 1).'],
  'factorial-rec': ['Base case: n <= 1 gives 1. Otherwise n * fact(n - 1).', 'الحالة الأساسية: n <= 1 بـ 1. غير كده n * fact(n - 1).'],
  'mystery-fn': ['Doubling means times 2: return x * 2.', 'المضاعفة يعني في 2: رجّع x * 2.'],
  'is-prime': ['If n < 2 return false. Try every d from 2 to n - 1: if n % d == 0, n is not prime.', 'لو n < 2 رجّع false. جرّب كل d من 2 لحد n - 1: لو n % d == 0 يبقى n مش أولي.'],
  'mod-sum': ['Keep total small: total = (total + n) % m at every step. The final total is the answer.', 'خلي total صغير: total = (total + n) % m كل خطوة. الـ total الأخير هو الحل.'],
  'count-divisors': ['For d from 1 to n: if n % d == 0, count = count + 1.', 'لـ d من 1 لحد n: لو n % d == 0 يبقى count = count + 1.'],
  'sum-triangle': ['Loop i from 1 to n adding i to total each time.', 'لف i من 1 لحد n وضيف i لـ total كل مرة.'],
  'coin-flip-odds': ['Double total flips times starting from 1; the only losing outcome is no heads at all, so return total - 1.', 'ضاعف total بعدد مرات flips من 1؛ النتيجة الخسرانة الوحيدة هي مفيش ولا هيد، فرجّع total - 1.'],
  'is-multiple': ['Return n % m == 0.', 'رجّع n % m == 0.'],
  'sum-list': ['total = 0, then for each n: total = total + n.', 'total = 0، وبعدين لكل n: total = total + n.'],
  'find-min': ['Start with best = nums[0]. For each n, if n < best, replace best with n.', 'ابدأ بـ best = nums[0]. ولكل n، لو n < best استبدل best بـ n.'],
  'linear-search': ['Walk i from 0 upward. If nums[i] == target, return i; otherwise i = i + 1 and keep going.', 'امشي بـ i من صفر لفوق. لو nums[i] == target رجّع i؛ غير كده i = i + 1 وكمل.'],
  'bubble-sort': ['Work on a = nums.copy(). For i from 0, for j up to length(a) - 2 - i: if a[j] > a[j + 1], swap them using a temp.', 'اشتغل على a = nums.copy(). لـ i من صفر، و j لحد طول الليست ناقص 2 ناقص i: لو a[j] > a[j + 1] بدّلهم بـ temp.'],
  'selection-sort': ['On a copy a: for each i, find the index m of the smallest from i to the end, then swap a[i] and a[m].', 'على نسخة a: لكل i لاقي مكان m للأصغر من i للآخر، وبعدين بدّل a[i] و a[m].'],
  'merge-sorted': ['While both copies have items, add the smaller front to out. Then add whatever is left, first from a, then from b.', 'طول ما النسختين فيهم عناصر، ضيف أصغر قدام في out. وبعدين ضيف اللي فاضل: الأول من a، وبعدين من b.'],
  'stack-push-pop': ['s.add(1), s.add(2), s.add(3), then s.pop() twice. What remains is the list.', 's.add(1)، s.add(2)، s.add(3)، وبعدين s.pop() مرتين. اللي يفضل هو الليست.'],
  'queue-dequeue': ['q.pop(0) twice takes the front two people away, then q.add("Zainab") joins the back.', 'q.pop(0) مرتين بيشيل أول شخصين من قدام، وبعدين q.add("Zainab") بيضيفها في الآخر.'],
  'prefix-sums': ['Keep a running total; after adding each n, out.add(total).', 'خلي مجموع جارٍ؛ وبعد ما تضيف كل n، ضيف total في out بـ out.add(total).'],
  'two-sum': ['Nested loops: i from 0, j from i + 1. If nums[i] + nums[j] == target, return true.', 'حلقات متداخلة: i من صفر، j من i + 1. لو nums[i] + nums[j] == target رجّع true.'],
  'is-sorted': ['Compare neighbours: if any nums[i] > nums[i + 1], return false. If you reach the end, return true.', 'قارن الجيران: لو أي nums[i] > اللي بعدها رجّع false. ولو وصلت للآخر رجّع true.'],
  'frequency': ['For each candidate name, count how many times it appears by scanning the whole list; keep the best, first one wins ties.', 'لكل اسم مرشح عدّ بيظهر كام مرة بمسح الليست كلها؛ وخلي الأفضل، والأول يكسب في التعادل.'],
  'count-steps': ['Base: n <= 1 gives 1. Otherwise ways(n - 1) + ways(n - 2) — one step, or two steps first.', 'الأساس: n <= 1 بـ 1. غير كده ways(n - 1) + ways(n - 2) — خطوة واحدة، أو خطوتين في الأول.'],
  'greedy-change': ['Take the biggest coin first: while left >= 25 subtract 25 and count, then 10, then 5, then 1.', 'خد أكبر عملة الأول: طول ما left >= 25 اطرح 25 وعدّ، وبعدين 10، وبعدين 5، وبعدين 1.'],
  'min-list': ['One pass: champion = nums[0]; whenever n is smaller than champion, champion becomes n.', 'لفة واحدة: champion = nums[0]؛ وكل ما n يكون أصغر من champion، champion يبقى n.'],
};
