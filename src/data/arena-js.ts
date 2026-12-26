// JavaScript versions of the Arena starters and reference solutions (the lessons and tests stay language-neutral).
// Checked by scripts/lang-check.mjs: every solution passes its tests, every starter fails at least one.
export const ARENA_JS_STARTERS: Record<string, string> = {
  "sum-evens": `function sum_evens(nums) {
    let total = 0;
    for (const n of nums) {
        // TODO: if n is even, add n to total
        // Hint: n % 2 == 0 is true for even numbers
        total = total + 0;
    }
    return total;
}`,
  "count-vowels": `function count_vowels(word) {
    let count = 0;
    for (const ch of word) {
        // TODO: if ch is one of a, e, i, o, u, add 1 to count
        // Hint: vowels = "aeiou", then "ch in vowels" is true for a vowel
        count = count + 0;
    }
    return count;
}`,
  "find-max": `function find_max(nums) {
    let best = nums[0];
    for (const n of nums) {
        // TODO: if n is bigger than best, make it the new best
        best = best;
    }
    return best;
}`,
  "binary-search": `function bsearch(nums, target) {
    let lo = 0;
    let hi = nums.length - 1;
    while (lo <= hi) {
        let mid = Math.floor((lo + hi) / 2);
        // TODO: return mid when nums[mid] == target
        // TODO: when nums[mid] < target, move lo up
        // TODO: otherwise move hi down
        return -1;
    }
    return -1;
}`,
  "gcd": `function gcd(a, b) {
    while (b !== 0) {
        // TODO: replace (a, b) with (b, a % b)
        // Hint: temp = b, then b = a % b, then a = temp
        return a;
    }
    return a;
}`,
  "fibonacci": `function fib(n) {
    if (n <= 1) {
        return n;
    }
    let a = 0;
    let b = 1;
    let i = 2;
    while (i <= n) {
        // TODO: c = a + b, then a = b, b = c, i = i + 1
        return b;
    }
    return b;
}`,
  "greet-name": `function greet(name) {
    // TODO: join "Hello, " with name using +
    return "Hello";
}`,
  "is-adult": `function is_adult(age) {
    // TODO: return age >= 18
    return false;
}`,
  "grade-letter": `function grade(score) {
    // TODO: checks with else if, from the top grade down
    return "D";
}`,
  "repeat-word": `function repeat_word(word, n) {
    let result = "";
    let i = 0;
    while (i < n) {
        // TODO: result = result + word, then i = i + 1
        return result;
    }
    return result;
}`,
  "average": `function average(nums) {
    let total = 0;
    for (const n of nums) {
        total = total + n;
    // TODO: return total divided by nums.length
    }
    return 0;
}`,
  "count-target": `function count_target(nums, x) {
    let count = 0;
    for (const n of nums) {
        // TODO: if n == x, add 1 to count
        count = count + 0;
    }
    return count;
}`,
  "reverse-text": `function reverse_text(s) {
    let result = "";
    let i = s.length - 1;
    while (i >= 0) {
        // TODO: result = result + s[i], then i = i - 1
        return s;
    }
    return result;
}`,
  "first-negative": `function first_negative(nums) {
    let i = 0;
    while (i < nums.length) {
        // TODO: if nums[i] < 0, return i
        // TODO: i = i + 1
        return -1;
    }
    return -1;
}`,
  "clamp-number": `function clamp(x, lo, hi) {
    // TODO: two checks, one for below lo and one for above hi
    return x;
}`,
  "has-duplicate": `function has_dup(nums) {
    let seen = [];
    for (const n of nums) {
        // TODO: if n is in seen, return true; otherwise add it
        seen.push(n);
    }
    return false;
}`,
  "safe-divide": `function safe_divide(a, b) {
    // TODO: if b == 0, return -1. Otherwise return a / b
    return 0;
}`,
  "power-rec": `function power(base, n) {
    // TODO: if n == 0, return 1
    // TODO: return base * power(base, n - 1)
    return 1;
}`,
  "factorial-rec": `function fact(n) {
    // TODO: if n <= 1, return 1
    // TODO: return n * fact(n - 1)
    return 1;
}`,
  "mystery-fn": `function double(x) {
    return x + 1;
}`,
  "is-prime": `function is_prime(n) {
    // TODO: if n < 2, return false
    // TODO: for d from 2 to n - 1, if n % d == 0, return false
    // TODO: return true
    return true;
}`,
  "mod-sum": `function mod_sum(nums, m) {
    let total = 0;
    for (const n of nums) {
        // TODO: total = (total + n) % m
        total = total + 0;
    }
    return total;
}`,
  "count-divisors": `function count_divisors(n) {
    let count = 0;
    let d = 1;
    while (d <= n) {
        // TODO: if n % d == 0, add 1 to count
        // TODO: d = d + 1
        return count;
    }
    return count;
}`,
  "sum-triangle": `function tri(n) {
    let total = 0;
    let i = 1;
    while (i <= n) {
        // TODO: total = total + i, then i = i + 1
        return total;
    }
    return total;
}`,
  "coin-flip-odds": `function prob_at_least_one_heads(flips) {
    let total = 1;
    let i = 0;
    while (i < flips) {
        // TODO: total = total * 2, then i = i + 1
        return total - 1;
    }
    return total - 1;
}`,
  "is-multiple": `function is_multiple(n, m) {
    // TODO: return n % m == 0
    return false;
}`,
  "sum-list": `function sum_list(nums) {
    let total = 0;
    for (const n of nums) {
        // TODO: total = total + n
        total = total + 0;
    }
    return total;
}`,
  "find-min": `function find_min(nums) {
    let best = nums[0];
    for (const n of nums) {
        // TODO: if n is smaller than best, make it the new best
        best = best;
    }
    return best;
}`,
  "linear-search": `function lsearch(nums, target) {
    let i = 0;
    while (i < nums.length) {
        // TODO: if nums[i] == target, return i
        // TODO: i = i + 1
        return -1;
    }
    return -1;
}`,
  "bubble-sort": `function bubble(nums) {
    let a = [...nums];
    // TODO: for i from 0 up, for j from 0 to a.length - 2 - i:
    // TODO: if a[j] > a[j + 1], swap them with a temp
    return a;
}`,
  "selection-sort": `function selection(nums) {
    let a = [...nums];
    // TODO: for each i, find the smallest index m from i to the end,
    // TODO: then swap a[i] and a[m]
    return a;
}`,
  "merge-sorted": `function merge(a, b) {
    let out = [];
    // TODO: while both lists still have items, add the smaller front
    // TODO: then add whatever is left of a, then whatever is left of b
    return out;
}`,
  "stack-push-pop": `function stack_ops() {
    let s = [];
    // TODO: s.push(1), s.push(2), s.push(3), then s.pop() twice
    return s;
}`,
  "queue-dequeue": `function queue_ops(names) {
    let q = [...names];
    // TODO: q.shift() twice, then q.push("Zainab")
    return q;
}`,
  "prefix-sums": `function prefix_sums(nums) {
    let out = [];
    let total = 0;
    for (const n of nums) {
        // TODO: total = total + n, then out.push(total)
        total = total + 0;
    }
    return out;
}`,
  "two-sum": `function two_sum(nums, target) {
    // TODO: i from 0, j from i + 1, if nums[i] + nums[j] == target, return true
    return false;
}`,
  "is-sorted": `function is_sorted(nums) {
    // TODO: compare neighbours nums[i] and nums[i + 1] for every i
    return true;
}`,
  "frequency": `function most_frequent(names) {
    // TODO: keep best and best_count; for each name, count it by scanning names
    return names[0];
}`,
  "count-steps": `function ways(n) {
    // TODO: if n <= 1, return 1
    // TODO: return ways(n - 1) + ways(n - 2)
    return 1;
}`,
  "greedy-change": `function greedy_coins(amount) {
    let coins = 0;
    // TODO: for each coin 25, 10, 5, 1: while amount >= coin, subtract and count
    return coins;
}`,
  "min-list": `function find_min_fast(nums) {
    // TODO: champion = nums[0]; for each n, replace champion when n is smaller
    return nums[0];
}`,
};
export const ARENA_JS_SOLUTIONS: Record<string, string> = {
  "sum-evens": `function sum_evens(nums) {
    let total = 0;
    for (const n of nums) {
        if (n % 2 === 0) {
            total = total + n;
        }
    }
    return total;
}`,
  "count-vowels": `function count_vowels(word) {
    let vowels = "aeiou";
    let count = 0;
    for (const ch of word) {
        if (vowels.includes(ch)) {
            count = count + 1;
        }
    }
    return count;
}`,
  "find-max": `function find_max(nums) {
    let best = nums[0];
    for (const n of nums) {
        if (n > best) {
            best = n;
        }
    }
    return best;
}`,
  "binary-search": `function bsearch(nums, target) {
    let lo = 0;
    let hi = nums.length - 1;
    while (lo <= hi) {
        let mid = Math.floor((lo + hi) / 2);
        if (nums[mid] === target) {
            return mid;
        } else if (nums[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return -1;
}`,
  "gcd": `function gcd(a, b) {
    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}`,
  "fibonacci": `function fib(n) {
    if (n <= 1) {
        return n;
    }
    let a = 0;
    let b = 1;
    let i = 2;
    while (i <= n) {
        let c = a + b;
        a = b;
        b = c;
        i = i + 1;
    }
    return b;
}`,
  "greet-name": `function greet(name) {
    return "Hello, " + name;
}`,
  "is-adult": `function is_adult(age) {
    return age >= 18;
}`,
  "grade-letter": `function grade(score) {
    if (score >= 90) {
        return "A";
    } else if (score >= 80) {
        return "B";
    } else if (score >= 60) {
        return "C";
    } else {
        return "D";
    }
}`,
  "repeat-word": `function repeat_word(word, n) {
    let result = "";
    let i = 0;
    while (i < n) {
        result = result + word;
        i = i + 1;
    }
    return result;
}`,
  "average": `function average(nums) {
    let total = 0;
    for (const n of nums) {
        total = total + n;
    }
    return total / nums.length;
}`,
  "count-target": `function count_target(nums, x) {
    let count = 0;
    for (const n of nums) {
        if (n === x) {
            count = count + 1;
        }
    }
    return count;
}`,
  "reverse-text": `function reverse_text(s) {
    let result = "";
    let i = s.length - 1;
    while (i >= 0) {
        result = result + s[i];
        i = i - 1;
    }
    return result;
}`,
  "first-negative": `function first_negative(nums) {
    let i = 0;
    while (i < nums.length) {
        if (nums[i] < 0) {
            return i;
        }
        i = i + 1;
    }
    return -1;
}`,
  "clamp-number": `function clamp(x, lo, hi) {
    if (x < lo) {
        return lo;
    } else if (x > hi) {
        return hi;
    } else {
        return x;
    }
}`,
  "has-duplicate": `function has_dup(nums) {
    let seen = [];
    for (const n of nums) {
        if (seen.includes(n)) {
            return true;
        }
        seen.push(n);
    }
    return false;
}`,
  "safe-divide": `function safe_divide(a, b) {
    if (b === 0) {
        return -1;
    }
    return a / b;
}`,
  "power-rec": `function power(base, n) {
    if (n === 0) {
        return 1;
    }
    return base * power(base, n - 1);
}`,
  "factorial-rec": `function fact(n) {
    if (n <= 1) {
        return 1;
    }
    return n * fact(n - 1);
}`,
  "mystery-fn": `function double(x) {
    return x * 2;
}`,
  "is-prime": `function is_prime(n) {
    if (n < 2) {
        return false;
    }
    let d = 2;
    while (d < n) {
        if (n % d === 0) {
            return false;
        }
        d = d + 1;
    }
    return true;
}`,
  "mod-sum": `function mod_sum(nums, m) {
    let total = 0;
    for (const n of nums) {
        total = (total + n) % m;
    }
    return total;
}`,
  "count-divisors": `function count_divisors(n) {
    let count = 0;
    let d = 1;
    while (d <= n) {
        if (n % d === 0) {
            count = count + 1;
        }
        d = d + 1;
    }
    return count;
}`,
  "sum-triangle": `function tri(n) {
    let total = 0;
    let i = 1;
    while (i <= n) {
        total = total + i;
        i = i + 1;
    }
    return total;
}`,
  "coin-flip-odds": `function prob_at_least_one_heads(flips) {
    let total = 1;
    let i = 0;
    while (i < flips) {
        total = total * 2;
        i = i + 1;
    }
    return total - 1;
}`,
  "is-multiple": `function is_multiple(n, m) {
    return n % m === 0;
}`,
  "sum-list": `function sum_list(nums) {
    let total = 0;
    for (const n of nums) {
        total = total + n;
    }
    return total;
}`,
  "find-min": `function find_min(nums) {
    let best = nums[0];
    for (const n of nums) {
        if (n < best) {
            best = n;
        }
    }
    return best;
}`,
  "linear-search": `function lsearch(nums, target) {
    let i = 0;
    while (i < nums.length) {
        if (nums[i] === target) {
            return i;
        }
        i = i + 1;
    }
    return -1;
}`,
  "bubble-sort": `function bubble(nums) {
    let a = [...nums];
    let n = a.length;
    let i = 0;
    while (i < n) {
        let j = 0;
        while (j < n - 1 - i) {
            if (a[j] > a[j + 1]) {
                let temp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = temp;
            }
            j = j + 1;
        }
        i = i + 1;
    }
    return a;
}`,
  "selection-sort": `function selection(nums) {
    let a = [...nums];
    let n = a.length;
    let i = 0;
    while (i < n) {
        let m = i;
        let j = i + 1;
        while (j < n) {
            if (a[j] < a[m]) {
                m = j;
            }
            j = j + 1;
        }
        let temp = a[i];
        a[i] = a[m];
        a[m] = temp;
        i = i + 1;
    }
    return a;
}`,
  "merge-sorted": `function merge(a, b) {
    let out = [];
    let x = [...a];
    let y = [...b];
    while (x.length > 0 && y.length > 0) {
        if (x[0] <= y[0]) {
            out.push(x.shift());
        } else {
            out.push(y.shift());
        }
    }
    while (x.length > 0) {
        out.push(x.shift());
    }
    while (y.length > 0) {
        out.push(y.shift());
    }
    return out;
}`,
  "stack-push-pop": `function stack_ops() {
    let s = [];
    s.push(1);
    s.push(2);
    s.push(3);
    s.pop();
    s.pop();
    return s;
}`,
  "queue-dequeue": `function queue_ops(names) {
    let q = [...names];
    q.shift();
    q.shift();
    q.push("Zainab");
    return q;
}`,
  "prefix-sums": `function prefix_sums(nums) {
    let out = [];
    let total = 0;
    for (const n of nums) {
        total = total + n;
        out.push(total);
    }
    return out;
}`,
  "two-sum": `function two_sum(nums, target) {
    let n = nums.length;
    let i = 0;
    while (i < n) {
        let j = i + 1;
        while (j < n) {
            if (nums[i] + nums[j] === target) {
                return true;
            }
            j = j + 1;
        }
        i = i + 1;
    }
    return false;
}`,
  "is-sorted": `function is_sorted(nums) {
    let i = 0;
    while (i < nums.length - 1) {
        if (nums[i] > nums[i + 1]) {
            return false;
        }
        i = i + 1;
    }
    return true;
}`,
  "frequency": `function most_frequent(names) {
    let best = names[0];
    let best_count = 0;
    for (const cand of names) {
        let c = 0;
        for (const n of names) {
            if (n === cand) {
                c = c + 1;
            }
        }
        if (c > best_count) {
            best_count = c;
            best = cand;
        }
    }
    return best;
}`,
  "count-steps": `function ways(n) {
    if (n <= 1) {
        return 1;
    }
    return ways(n - 1) + ways(n - 2);
}`,
  "greedy-change": `function greedy_coins(amount) {
    let coins = 0;
    let left = amount;
    while (left >= 25) {
        left = left - 25;
        coins = coins + 1;
    }
    while (left >= 10) {
        left = left - 10;
        coins = coins + 1;
    }
    while (left >= 5) {
        left = left - 5;
        coins = coins + 1;
    }
    while (left >= 1) {
        left = left - 1;
        coins = coins + 1;
    }
    return coins;
}`,
  "min-list": `function find_min_fast(nums) {
    let champion = nums[0];
    for (const n of nums) {
        if (n < champion) {
            champion = n;
        }
    }
    return champion;
}`,
};

type T2 = [string, string];
/** Hints and descriptions whose Sahl wording does not fit JavaScript. Everything else is shared. */
export const ARENA_JS_HINTS: Record<string, T2> = {
  'binary-search': ['Look at mid = Math.floor((lo + hi) / 2). If nums[mid] is the target return mid; if it is smaller, search right; if bigger, search left.', 'بص على mid = Math.floor((lo + hi) / 2). لو nums[mid] هو الهدف رجّع mid. لو أصغر دوّر يمين، ولو أكبر دوّر شمال.'],
  'average': ['Add everything up first, then divide by nums.length.', 'اجمع كل حاجة الأول، وبعدين اقسم على nums.length.'],
  'reverse-text': ['Walk i from s.length - 1 down to 0, each time result = result + s[i].', 'امشي بـ i من s.length - 1 نازل لحد 0، وكل مرة result = result + s[i].'],
  'has-duplicate': ['Keep a seen array. If seen.includes(n), return true; otherwise seen.push(n). At the end return false.', 'احتفظ بـ array اسمها seen. لو seen.includes(n) رجّع true، وإلا seen.push(n). وفي الآخر رجّع false.'],
  'bubble-sort': ['Work on a = [...nums]. For i from 0, for j up to a.length - 2 - i: if a[j] > a[j + 1], swap them using a temp.', 'اشتغل على a = [...nums]. لـ i من 0، ولـ j لحد a.length - 2 - i: لو a[j] > a[j + 1] بدّلهم بمتغير مؤقت temp.'],
  'selection-sort': ['On a copy a = [...nums]: for each i, find the index m of the smallest from i to the end, then swap a[i] and a[m].', 'على نسخة a = [...nums]: لكل i دوّر على index أصغر عنصر m من i لحد الآخر، وبعدين بدّل a[i] مع a[m].'],
  'stack-push-pop': ['s.push(1), s.push(2), s.push(3), then s.pop() twice. What remains is the array.', 's.push(1) وs.push(2) وs.push(3)، وبعدين s.pop() مرتين. اللي فضل هو الـ array.'],
  'queue-dequeue': ['q.shift() twice takes the front two people away, then q.push("Zainab") joins the back.', 'q.shift() مرتين بتشيل أول اتنين من الطابور، وبعدين q.push("Zainab") بتضيف في الآخر.'],
  'prefix-sums': ['Keep a running total; after adding each n, out.push(total).', 'احتفظ بمجموع متراكم، وبعد ما تضيف كل n اعمل out.push(total).'],
};
export const ARENA_JS_DESC: Record<string, T2> = {
  'reverse-text': ['Write a function reverse_text(s) that returns the text s backwards. Hint: walk the indexes from s.length - 1 down to 0 and build the answer one letter at a time.', 'اكتب دالة reverse_text(s) ترجّع النص s بالعكس. تلميح: امشي على الـ indexes من s.length - 1 نازل لحد 0 وابني الإجابة حرف حرف.'],
  'queue-dequeue': ['Write a function queue_ops(names) that treats a copy of names as a queue: remove people from the front with shift() twice, then add "Zainab" at the back with push(), and return who is left.', 'اكتب دالة queue_ops(names) تعامل نسخة من names على إنها طابور: شيل من الأول بـ shift() مرتين، وبعدين ضيف "Zainab" في الآخر بـ push()، ورجّع اللي فضل.'],
  'coin-flip-odds': ['Write a function prob_at_least_one_heads(flips) that returns how many of the 2 to the power flips possible outcomes have at least one head. Only one outcome has no heads at all, so the answer is 2 ** flips - 1. You can use the ** operator, or double a total in a loop.', 'اكتب دالة prob_at_least_one_heads(flips) ترجّع كام نتيجة من 2 أُس flips نتيجة ممكنة فيها هيد واحد على الأقل. نتيجة واحدة بس مفيهاش ولا هيد، فالإجابة 2 ** flips - 1. تقدر تستخدم العملية ** أو تضاعف total في loop.'],
};
