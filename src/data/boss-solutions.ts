// Reference solutions for the boss fights. Kept out of the page bundle; used by the tests.
export const BOSS_SOLUTIONS: Record<string, string> = {
  machine: `function bits_to_number(bits):
    total = 0
    for b in bits:
        total = total * 2 + number(b)
    return total`,
  programming: `function coins_for(amount):
    coins = [25, 10, 5, 1]
    count = 0
    for c in coins:
        while amount >= c:
            count = count + 1
            amount = amount - c
    return count`,
  math: `function gcd(a, b):
    while b > 0:
        r = a % b
        a = b
        b = r
    return a`,
  dsa: `function balanced(text):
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
            if top != pairs[ch]:
                return false
    return length(stack) == 0`,
  os: `function finish_order(jobs, quantum):
    queue = jobs.copy()
    result = ""
    while length(queue) > 0:
        job = queue.pop(0)
        left = job[1] - quantum
        if left <= 0:
            result = result + job[0]
        else:
            job[1] = left
            queue.add(job)
    return result`,
  databases: `function recover(log):
    db = {}
    pending = []
    for line in log:
        parts = line.split(" ")
        if parts[0] == "begin":
            pending = []
        if parts[0] == "set":
            pending.add(parts)
        if parts[0] == "commit":
            for p in pending:
                db[p[1]] = number(p[2])
            pending = []
    return db`,
  networking: `function reassemble(packets):
    slots = {}
    for p in packets:
        slots[text(p[0])] = p[1]
    out = ""
    for i in range(0, length(packets)):
        key = text(i)
        if key in slots:
            out = out + slots[key]
    return out`,
};
