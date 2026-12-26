// JavaScript versions of the boss starters and solutions.
export const BOSS_JS_STARTERS: Record<string, string> = {
  "machine": `function bits_to_number(bits) {
    let total = 0;
    let place = 1;
    for (const b of bits) {
        if (b === "1") {
            total = total + place;
        }
        place = place * 2;
    }
    return total;
}`,
  "programming": `function coins_for(amount) {
    let coins = [25, 10, 5, 1];
    let count = 0;
    for (const c of coins) {
        if (amount >= c) {
            count = count + 1;
            amount = amount - c;
        }
    }
    return count;
}`,
  "math": `function gcd(a, b) {
    while (b > 0) {
        a = b;
        b = a % b;
    }
    return a;
}`,
  "dsa": `function balanced(text) {
    let stack = [];
    let pairs = {};
    pairs[")"] = "(";
    pairs["]"] = "[";
    pairs["}"] = "{";
    for (const ch of text) {
        if (ch === "(" || ch === "[" || ch === "{") {
            stack.push(ch);
        }
        if (ch in pairs) {
            if (stack.length === 0) {
                return false;
            }
            let top = stack.pop();
        }
    }
    return stack.length === 0;
}`,
  "os": `function finish_order(jobs, quantum) {
    let queue = [...jobs];
    let result = "";
    while (queue.length > 0) {
        let job = queue.shift();
        let left = job[1] - quantum;
        if (left <= 0) {
            result = result + job[0];
        } else {
            job[1] = left;
        }
    }
    return result;
}`,
  "databases": `function recover(log) {
    let db = {};
    for (const line of log) {
        let parts = line.split(" ");
        if (parts[0] === "set") {
            db[parts[1]] = Number(parts[2]);
        }
    }
    return db;
}`,
  "networking": `function reassemble(packets) {
    let out = "";
    for (const p of packets) {
        out = out + p[1];
    }
    return out;
}`,
};
export const BOSS_JS_SOLUTIONS: Record<string, string> = {
  "machine": `function bits_to_number(bits) {
    let total = 0;
    for (const b of bits) {
        total = total * 2 + Number(b);
    }
    return total;
}`,
  "programming": `function coins_for(amount) {
    let coins = [25, 10, 5, 1];
    let count = 0;
    for (const c of coins) {
        while (amount >= c) {
            count = count + 1;
            amount = amount - c;
        }
    }
    return count;
}`,
  "math": `function gcd(a, b) {
    while (b > 0) {
        let r = a % b;
        a = b;
        b = r;
    }
    return a;
}`,
  "dsa": `function balanced(text) {
    let stack = [];
    let pairs = {};
    pairs[")"] = "(";
    pairs["]"] = "[";
    pairs["}"] = "{";
    for (const ch of text) {
        if (ch === "(" || ch === "[" || ch === "{") {
            stack.push(ch);
        }
        if (ch in pairs) {
            if (stack.length === 0) {
                return false;
            }
            let top = stack.pop();
            if (top !== pairs[ch]) {
                return false;
            }
        }
    }
    return stack.length === 0;
}`,
  "os": `function finish_order(jobs, quantum) {
    let queue = [...jobs];
    let result = "";
    while (queue.length > 0) {
        let job = queue.shift();
        let left = job[1] - quantum;
        if (left <= 0) {
            result = result + job[0];
        } else {
            job[1] = left;
            queue.push(job);
        }
    }
    return result;
}`,
  "databases": `function recover(log) {
    let db = {};
    let pending = [];
    for (const line of log) {
        let parts = line.split(" ");
        if (parts[0] === "begin") {
            pending = [];
        }
        if (parts[0] === "set") {
            pending.push(parts);
        }
        if (parts[0] === "commit") {
            for (const p of pending) {
                db[p[1]] = Number(p[2]);
            }
            pending = [];
        }
    }
    return db;
}`,
  "networking": `function reassemble(packets) {
    let slots = {};
    for (const p of packets) {
        slots[String(p[0])] = p[1];
    }
    let out = "";
    for (let i = 0; i < packets.length; i++) {
        let key = String(i);
        if (key in slots) {
            out = out + slots[key];
        }
    }
    return out;
}`,
};

/** Hints whose Sahl wording does not fit JavaScript, by boss id and hint number. */
export const BOSS_JS_HINTS: Record<string, Record<number, [string, string]>> = {
  machine: { 1: ['Try: total = total * 2 + Number(b)', 'جرّب: total = total * 2 + Number(b)'] },
  os: { 1: ['In the else branch, put the job back with queue.push(job).', 'في الـ else رجّع الـ job بـ queue.push(job).'] },
  networking: { 1: ['slots[String(p[0])] = p[1]. Then count from 0 and add each text you have.', 'slots[String(p[0])] = p[1]. وبعدين عدّ من 0 وضيف كل نص عندك.'] },
};
