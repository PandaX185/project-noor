#!/usr/bin/env python3
"""spec files -> en/ar mdx. Shares code, quiz answers, links and structure between languages."""
import sys, re, json
from pathlib import Path

D = Path(__file__).resolve().parents[2] / 'src' / 'content' / 'lessons'

def esc(l):
    return ''.join(x if x.startswith('`') else x.replace('{','&#123;').replace('}','&#125;').replace('<','&lt;') for x in re.split(r'(`[^`]*`)',l))

def make(path):
    s=open(path).read()
    for lesson in re.split(r'^#slug ',s,flags=re.M)[1:]:
        head,rest=lesson.split('\n',1); slug,needs,mins=[x.strip() for x in head.split('|')]
        parts=re.split(r'^#(refs|code \w+|en|ar)\n',rest,flags=re.M); sec=dict(zip([p.strip() for p in parts[1::2]],[p.strip('\n') for p in parts[2::2]]))
        refs=[[y.strip() for y in x.split('|')] for x in sec['refs'].splitlines() if x.strip()]
        code={k[5:]:v for k,v in sec.items() if k.startswith('code ')}
        for li,l in enumerate(('en','ar')):
            fm,body=sec[l].split('\n---\n',1); q=lambda x:json.dumps(x,ensure_ascii=False)
            su=re.search(r'^summary: (.*)$',fm,re.M)[1]; mi=re.search(r'^mission: (.*)$',fm,re.M)[1]; tk=re.findall(r'^- (.*)$',fm,re.M)
            o=['---',f'summary: {q(su)}',f'mission: {q(mi)}',f'minutes: {mins}',f'needs: {json.dumps(needs.split())}','takeaways:']+[f'  - {q(t)}' for t in tk]+['refs:']+[f'  - {{ title: {q(r[0])}, url: {q(r[1])}, note: {q(r[2+li])} }}' for r in refs]+['---','']
            quiz=[]; stack=[]; fence=False
            def flush():
                nonlocal quiz
                if quiz: o.extend(['<Quiz items={['+',\n'.join('  '+x for x in quiz)+']} />','']); quiz=[]
            for ln in body.split('\n'):
                if ln.startswith('```'): fence=not fence; o.append(ln); continue
                if fence: o.append(ln); continue
                if ln.startswith('? '):
                    f=[x.strip() for x in ln[2:].split(' | ')]; opts=f[1:-1]; a=[i for i,x in enumerate(opts) if x.startswith('*')]; assert len(a)==1,(slug,l,ln)
                    quiz.append('{ q: %s, o: %s, a: %d, why: %s }'%(q(f[0]),json.dumps([x.lstrip('*') if i==a[0] else x for i,x in enumerate(opts)],ensure_ascii=False),a[0],q(f[-1]))); continue
                flush()
                m=re.match(r'^@(\w+) ?(.*)$',ln)
                if not m: o.append(esc(ln)); continue
                k,v=m[1],m[2]
                if k=='c': o+=['```text',*code[v].split('\n'),'```']
                elif k=='run':
                    ids,names,cap,*x=[y.strip() for y in v.split(' | ')]; cap=re.sub(r'"([^"]*)"',r'“\1”',cap).replace('"','”'); names=names.split(';'); ids=ids.split(',')
                    assert len(ids)==len(names),(slug,l,ln)
                    op={'programs':[{'name':n.strip(),'src':code[i.strip()]} for i,n in zip(ids,names)]}
                    if 'heap' in x: op['heap']=True
                    o.append(f'<Sim name="code" opts={{{json.dumps(op,ensure_ascii=False)}}} caption={q(cap)} />')
                elif k=='sim':
                    n,js,cap=[y.strip() for y in v.split(' | ')]; cap=re.sub(r'"([^"]*)"',r'“\1”',cap).replace('"','”'); o.append(f'<Sim name="{n}" opts={{{js}}} caption={q(cap)} />')
                elif k in('trap','life'): o+=[f'<Note kind="{k}" title={q(v)}>','']; stack.append('</Note>')
                elif k=='ex': o+=[f'<Exercise title={q(v)}>','']; stack.append('</Exercise>')
                elif k=='sol': o+=['<Fragment slot="solution">','']; stack.append('</Fragment>')
                elif k=='end':
                    o.append('')
                    while stack: o.append(stack.pop())
                else: raise SystemExit((slug,l,ln))
            flush(); assert not stack,(slug,l,stack)
            (D / l / f'{slug}.mdx').write_text(re.sub(r'\n{3,}','\n\n','\n'.join(o)).rstrip()+'\n')
        print(slug,len(sec['en'].split()),len(sec['ar'].split()))

if __name__=='__main__':
    for p in sys.argv[1:]: make(p)
