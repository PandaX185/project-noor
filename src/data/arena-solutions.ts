// Reference solutions for the Arena challenges, kept out of the page bundle so the editor only shows the starter.
// Used by scripts/arena-check.mjs and by the arena part of scripts/smoke.mjs.
export const ARENA_SOLUTIONS: Record<string, string> = {
  'sum-evens': `function sum_evens(nums):
    total = 0
    for n in nums:
        if n % 2 == 0:
            total = total + n
    return total`,
  'count-vowels': `function count_vowels(word):
    vowels = "aeiou"
    count = 0
    for ch in word:
        if ch in vowels:
            count = count + 1
    return count`,
  'find-max': `function find_max(nums):
    best = nums[0]
    for n in nums:
        if n > best:
            best = n
    return best`,
  'binary-search': `function bsearch(nums, target):
    lo = 0
    hi = length(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        else if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  'gcd': `function gcd(a, b):
    while b != 0:
        temp = b
        b = a % b
        a = temp
    return a`,
  'fibonacci': `function fib(n):
    if n <= 1:
        return n
    a = 0
    b = 1
    i = 2
    while i <= n:
        c = a + b
        a = b
        b = c
        i = i + 1
    return b`,
  'greet-name': `function greet(name):
    return "Hello, " + name`,
  'is-adult': `function is_adult(age):
    return age >= 18`,
  'grade-letter': `function grade(score):
    if score >= 90:
        return "A"
    else if score >= 80:
        return "B"
    else if score >= 60:
        return "C"
    else:
        return "D"`,
  'repeat-word': `function repeat_word(word, n):
    result = ""
    i = 0
    while i < n:
        result = result + word
        i = i + 1
    return result`,
  'average': `function average(nums):
    total = 0
    for n in nums:
        total = total + n
    return total / length(nums)`,
  'count-target': `function count_target(nums, x):
    count = 0
    for n in nums:
        if n == x:
            count = count + 1
    return count`,
  'reverse-text': `function reverse_text(s):
    result = ""
    i = length(s) - 1
    while i >= 0:
        result = result + s[i]
        i = i - 1
    return result`,
  'first-negative': `function first_negative(nums):
    i = 0
    while i < length(nums):
        if nums[i] < 0:
            return i
        i = i + 1
    return -1`,
  'clamp-number': `function clamp(x, lo, hi):
    if x < lo:
        return lo
    else if x > hi:
        return hi
    else:
        return x`,
  'has-duplicate': `function has_dup(nums):
    seen = []
    for n in nums:
        if n in seen:
            return true
        seen.add(n)
    return false`,
  'safe-divide': `function safe_divide(a, b):
    if b == 0:
        return -1
    return a / b`,
  'power-rec': `function power(base, n):
    if n == 0:
        return 1
    return base * power(base, n - 1)`,
  'factorial-rec': `function fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)`,
  'mystery-fn': `function double(x):
    return x * 2`,
  'is-prime': `function is_prime(n):
    if n < 2:
        return false
    d = 2
    while d < n:
        if n % d == 0:
            return false
        d = d + 1
    return true`,
  'mod-sum': `function mod_sum(nums, m):
    total = 0
    for n in nums:
        total = (total + n) % m
    return total`,
  'count-divisors': `function count_divisors(n):
    count = 0
    d = 1
    while d <= n:
        if n % d == 0:
            count = count + 1
        d = d + 1
    return count`,
  'sum-triangle': `function tri(n):
    total = 0
    i = 1
    while i <= n:
        total = total + i
        i = i + 1
    return total`,
  'coin-flip-odds': `function prob_at_least_one_heads(flips):
    total = 1
    i = 0
    while i < flips:
        total = total * 2
        i = i + 1
    return total - 1`,
  'is-multiple': `function is_multiple(n, m):
    return n % m == 0`,
  'sum-list': `function sum_list(nums):
    total = 0
    for n in nums:
        total = total + n
    return total`,
  'find-min': `function find_min(nums):
    best = nums[0]
    for n in nums:
        if n < best:
            best = n
    return best`,
  'linear-search': `function lsearch(nums, target):
    i = 0
    while i < length(nums):
        if nums[i] == target:
            return i
        i = i + 1
    return -1`,
  'bubble-sort': `function bubble(nums):
    a = nums.copy()
    n = length(a)
    i = 0
    while i < n:
        j = 0
        while j < n - 1 - i:
            if a[j] > a[j + 1]:
                temp = a[j]
                a[j] = a[j + 1]
                a[j + 1] = temp
            j = j + 1
        i = i + 1
    return a`,
  'selection-sort': `function selection(nums):
    a = nums.copy()
    n = length(a)
    i = 0
    while i < n:
        m = i
        j = i + 1
        while j < n:
            if a[j] < a[m]:
                m = j
            j = j + 1
        temp = a[i]
        a[i] = a[m]
        a[m] = temp
        i = i + 1
    return a`,
  'merge-sorted': `function merge(a, b):
    out = []
    x = a.copy()
    y = b.copy()
    while length(x) > 0 and length(y) > 0:
        if x[0] <= y[0]:
            out.add(x.pop(0))
        else:
            out.add(y.pop(0))
    while length(x) > 0:
        out.add(x.pop(0))
    while length(y) > 0:
        out.add(y.pop(0))
    return out`,
  'stack-push-pop': `function stack_ops():
    s = []
    s.add(1)
    s.add(2)
    s.add(3)
    s.pop()
    s.pop()
    return s`,
  'queue-dequeue': `function queue_ops(names):
    q = names.copy()
    q.pop(0)
    q.pop(0)
    q.add("Zainab")
    return q`,
  'prefix-sums': `function prefix_sums(nums):
    out = []
    total = 0
    for n in nums:
        total = total + n
        out.add(total)
    return out`,
  'two-sum': `function two_sum(nums, target):
    n = length(nums)
    i = 0
    while i < n:
        j = i + 1
        while j < n:
            if nums[i] + nums[j] == target:
                return true
            j = j + 1
        i = i + 1
    return false`,
  'is-sorted': `function is_sorted(nums):
    i = 0
    while i < length(nums) - 1:
        if nums[i] > nums[i + 1]:
            return false
        i = i + 1
    return true`,
  'frequency': `function most_frequent(names):
    best = names[0]
    best_count = 0
    for cand in names:
        c = 0
        for n in names:
            if n == cand:
                c = c + 1
        if c > best_count:
            best_count = c
            best = cand
    return best`,
  'count-steps': `function ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)`,
  'greedy-change': `function greedy_coins(amount):
    coins = 0
    left = amount
    while left >= 25:
        left = left - 25
        coins = coins + 1
    while left >= 10:
        left = left - 10
        coins = coins + 1
    while left >= 5:
        left = left - 5
        coins = coins + 1
    while left >= 1:
        left = left - 1
        coins = coins + 1
    return coins`,
  'min-list': `function find_min_fast(nums):
    champion = nums[0]
    for n in nums:
        if n < champion:
            champion = n
    return champion`,
};
