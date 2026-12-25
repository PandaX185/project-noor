#!/usr/bin/env python3
import sys, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec, scn = sys.argv[1:3]
S = open(spec).read()

# per-slug code blocks
slugs = re.split(r'^(?=#slug )', S, flags=re.M)
cb = {}
for blk in slugs:
    m = re.match(r'#slug (\S+)', blk)
    if not m: continue
    d = {}
    for c in re.finditer(r'^#code (\d+)\n(.*?)(?=^#(?:code |en|ar\b|refs))', blk, re.S | re.M):
        d[c.group(1)] = c.group(2).rstrip('\n')
    cb[m.group(1)] = d

pair = lambda x: [p.strip() for p in x.split(' ~ ', 1)]
def P(x):
    a = pair(x); assert len(a) == 2, x; return a

for blk in re.split(r'^(?=#slug )', open(scn).read(), flags=re.M):
    m = re.match(r'#slug (\S+)', blk)
    if not m: continue
    slug = m.group(1); scenes = []
    for sc in blk.split('\n=\n')[1:] if '\n=\n' in blk else []:
        f = {}
        for ln in sc.strip().split('\n'):
            k, _, v = ln.partition(': '); f[k] = v
        stage = None
        for k in ('predict', 'order', 'trace', 'fill', 'bug'):
            if k in f:
                parts = [x.strip() for x in f[k].split(' || ')]
                if k == 'predict':
                    segs = [P(x) for x in parts[0].split(' ;; ')]
                    stage = f"predict({{h:120,ask:{json.dumps(segs[0],ensure_ascii=False)},opts:{json.dumps(segs[1:],ensure_ascii=False)},a:{int(parts[1])},ok:{json.dumps(P(parts[2]),ensure_ascii=False)},no:{json.dumps(P(parts[3]),ensure_ascii=False)}}})"
                elif k == 'order':
                    items = [P(x) for x in parts[0].split(' ;; ')]
                    stage = f"order({{items:{json.dumps(items,ensure_ascii=False)},mix:[{parts[1]}],ok:{json.dumps(P(parts[2]),ensure_ascii=False)},no:{json.dumps(P(parts[3]),ensure_ascii=False)}}})"
                elif k == 'trace':
                    src = cb[slug][parts[0][1:]] if parts[0].startswith('@') else parts[0].replace('\\n', '\n')
                    stage = f"trace({{src:{json.dumps(src)},ok:{json.dumps(P(parts[1]),ensure_ascii=False)}}})"
                elif k == 'fill':
                    stage = f"fill({{src:{json.dumps(parts[0].replace(chr(92)+'n',chr(10)))},opts:{json.dumps(parts[1].split(' ;; '))},goal:{json.dumps(parts[2])},ok:{json.dumps(P(parts[3]),ensure_ascii=False)},no:{json.dumps(P(parts[4]),ensure_ascii=False)}}})"
                elif k == 'bug':
                    stage = f"bug({{src:{json.dumps(parts[0].replace(chr(92)+'n',chr(10)))},line:{int(parts[1])},ok:{json.dumps(P(parts[2]),ensure_ascii=False)},no:{json.dumps(P(parts[3]),ensure_ascii=False)}}})"
        assert stage, sc
        J = lambda k: json.dumps(P(f[k]), ensure_ascii=False)
        opt = ''.join(f" {k}: {J(k)}," for k in ('do', 'hint') if k in f)
        scenes.append(f"  {{ h: {J('h')}, p: {J('p')},{opt} more: {J('more')},\n    stage: {stage} }},")
    out_file = ROOT / 'src' / 'guides' / 'scenes' / f'{slug}.ts'
    out_file.write_text("import { predict, fill, trace, order, bug, type Scene } from '../kit';\nexport default [\n" + "\n".join(scenes) + "\n] satisfies Scene[];\n")
    print(slug, len(scenes))
