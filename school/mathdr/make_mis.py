# 수학박사 「어디서 틀렸는지」에 쓰는 작은 사전을 만든다: 케이학습지의 개념·오개념 사전에서 수학박사가 뽑는 문제에 나오는 것만 추린다.
# 케이학습지 문제가 바뀌면 다시 돌린다:  python3 school/mathdr/make_mis.py   (k-edu 폴더에서)
import json
idx=json.load(open('school/mathdr/index.json'));C=json.load(open('kedu/worksheet/data/_concepts.json'))
names=set()
for us in idx.values():
    for u in us:
        names.update(u['review'])
        for l in u['lessons']: names.update(l['sets'])
mc,cc=set(),set()
for n in names:
    try: d=json.load(open('kedu/worksheet/data/'+n+'.json'))
    except FileNotFoundError: continue
    for q in d['questions']:
        if q.get('asset') or q.get('kind') not in ('mc','sa','ox','blank'): continue
        cc.add(q.get('concept'))
        if isinstance(q.get('mis'),str): mc.add(q['mis'])
        for o in q.get('options') or []:
            if o.get('mis'): mc.add(o['mis'])
M=C['misconceptions'];K=C['concepts']
out={'m':{k:[M[k].get('text',''),M[k].get('practice','')] for k in sorted(mc) if k in M},'c':{k:K[k].get('name','') for k in sorted(x for x in cc if x) if k in K}}
json.dump(out,open('school/mathdr/mis.json','w'),ensure_ascii=False,separators=(',',':'))
print('오개념',len(out['m']),'개념',len(out['c']),'없는 코드',len([k for k in mc if k not in M]))
