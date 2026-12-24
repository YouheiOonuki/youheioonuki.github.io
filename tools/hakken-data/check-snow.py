# スノウ 1855（2 版）の表 VII〜XII の足し算の照らしと、数だけの比べ・割った比べ
import csv, os
H=os.path.dirname(os.path.abspath(__file__))
def rd(f): return list(csv.DictReader(open(os.path.join(H,f),encoding='utf8'),delimiter='\t'))
R=rd('snow-1855.tsv'); K=[k for k in R[0] if k not in('sub_district','supply')]
for r in R:
    for k in K: r[k]=int(r[k])
P={'population_1851':486936,'4w_deaths':334,'4w_sv':286,'4w_lambeth':14,'4w_pump':4,'4w_thames_ditch':26,'4w_unknown':4,'7w_deaths':1514,'7w_sv':1263,'7w_lambeth':98,'7w_pump':29,'7w_thames_ditch':102,'7w_unknown':22}
for k,p in P.items():
    s=sum(r[k] for r in R); print(k,'足し算',s,'印字',p,'' if s==p else '← 合わない %+d'%(s-p))
for r in R:
    for w in('4w','7w'):
        s=sum(r[f'{w}_{x}'] for x in('sv','lambeth','pump','thames_ditch','unknown'))
        if s!=r[w+'_deaths']: print('行の内訳が合わない',w,r['sub_district'],'死者',r[w+'_deaths'],'内訳',s)
G={}
for r in R: G.setdefault(r['supply'],[]).append(r)
for g,Q in G.items():
    s={k:sum(r[k] for r in Q) for k in K}
    print(g,len(Q),'地区 人口',s['population_1851'],'7 週の死者',s['7w_deaths'],'1 万人に %.1f'%(1e4*s['7w_deaths']/s['population_1851']),'S&V',s['7w_sv'],'Lambeth',s['7w_lambeth'],'| 1849',s['deaths_1849'],'1854',s['deaths_1854'],'増減 %+.0f%%'%(100*s['deaths_1854']/s['deaths_1849']-100))
print('印字 1849/1854: 2261/2458、3905/2547、162/37')
W=rd('snow-table10.tsv')
for k in list(W[0])[1:]:
    s=sum(int(r[k]) for r in W[:-1]); print('表 X',k,s,W[-1][k],'' if s==int(W[-1][k]) else '← 合わない')
for r in W[:-1]:
    s=sum(int(r[k]) for k in('sv','lambeth','kent','pumps_other','unknown'))
    if s!=int(r['deaths']): print('表 X の行',r['week_ending'],r['deaths'],s)
D={}
for r in rd('snow-table9.tsv'):
    h,d=int(r['houses']),int(r['deaths']); v=1e4*d/h; D[r['table'],r['group'][:4]]=(d,v); print(r['table'],r['group'],d,'/',h,'= %.1f 印字 %s'%(v,r['printed_rate_per_10000_houses']),'' if abs(v-float(r['printed_rate_per_10000_houses']))<1 else '← 合わない')
for t in('p80','IX','X'):
    a,b=D[t,'Sout'],D[t,'Lamb']; print(t,'S&V / Lambeth 数 %.1f 倍 → 家の数で割って %.1f 倍'%(a[0]/b[0],a[1]/b[1]))
a,b,c=D['IX','Sout'],D['IX','Lamb'],D['IX','Rest']
print('表 IX 残りのロンドン / S&V 数 %.2f → 割って %.2f ／ 残り / Lambeth 数 %.1f → 割って %.1f'%(c[0]/a[0],c[1]/a[1],c[0]/b[0],c[1]/b[1]))
print('ロンドンの家 327391 − 40046 − 26107 =',327391-40046-26107,'印字 256423。これで割ると %.1f。死者が 1522 なら %.1f'%(1e4*1422/261238,1e4*1522/256423))
for n,p,d,q in(('ロンドン',2362236,10367,43),('西',376427,1992,53),('北',490396,735,14),('中央',393256,612,15),('東',485522,1461,30),('南',616635,5567,90),('S&V の家',266516,4093,153),('Lambeth の家',173748,461,26)): print('表 XI',n,'%.1f'%(1e4*d/p),'印字',q)
print('表 XI の地域の和 人口',376427+490396+393256+485522+616635,'死者',1992+735+612+1461+5567)
print('不明 795 を分かった分の比で配る: S&V %.0f Lambeth %.0f。印字 2830、363 は、死者の全数で割った 2353×(1+795/3920)=%.0f、302×(1+795/3920)=%.0f と合う'%(2353*3920/3125,302*3920/3125,2353*(1+795/3920),302*(1+795/3920)))
