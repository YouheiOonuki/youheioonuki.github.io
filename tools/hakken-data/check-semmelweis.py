import math
R=[l.split('\t') for l in open('semmelweis-monthly.tsv',encoding='utf8').read().splitlines()[2:]]
M=[(r[0],int(r[1]),int(r[2]),r[3]) for r in R if r[1]!='-']
Y={int(l.split('\t')[0]):tuple(map(int,l.split('\t')[1:])) for l in open('semmelweis-yearly.tsv',encoding='utf8').read().splitlines()[2:]}
print('月',len(M))
print('印字の率と0.05以上違う月:',[(a,p,round(100*d/b,2)) for a,b,d,p in M if abs(100*d/b-float(p))>=.05])
for y in range(1841,1849):
    b=sum(m[1] for m in M if m[0][:4]==str(y)); d=sum(m[2] for m in M if m[0][:4]==str(y)); print(y,'月の和',b,d,'年の表',Y[y][:2],'差',Y[y][0]-b,Y[y][1]-d)
for a,z,p in((1833,1840,(23066,1505,13095,731)),(1841,1846,(20042,1989,17791,691)),(1847,1858,(47935,1712,40770,1248))):
    s=tuple(sum(Y[y][k] for y in range(a,z+1)) for k in range(4)); print(a,z,'和',s,'印字',p,'率 %.2f %.2f 比 %.2f'%(100*s[1]/s[0],100*s[3]/s[2],s[1]/s[0]/(s[3]/s[2])))
def rt(v): return 100*sum(x[2] for x in v)/sum(x[1] for x in v)
ix=[m[0] for m in M]
def cut(c,data=M):
    a=[m for m in data if m[0]<c]; b=[m for m in data if m[0]>=c]; return rt(a),rt(b),len(a),len(b)
print('全体で区切りを動かす: 前 後 差 比')
for c in('1842-01','1843-01','1844-01','1845-01','1846-01','1846-12','1847-01','1847-03','1847-04','1847-05','1847-06','1847-07','1847-10','1848-01','1848-02','1848-07'):
    a,b,n,k=cut(c); print(c,f'{a:.2f} {b:.2f} 差{a-b:.2f} 比{a/b:.2f} ({n},{k})')
# どの区切りが最もよく分けるか(二項の尤度)
def ll(v):
    b=sum(x[1] for x in v);d=sum(x[2] for x in v);p=d/b
    return d*math.log(p)+(b-d)*math.log(1-p)
S=sorted(((ll(M[:i])+ll(M[i:]),M[i][0],rt(M[:i])-rt(M[i:])) for i in range(3,len(M)-2)),reverse=True); print('尤度の上位',[(b,round(a-S[0][0],1)) for a,b,_ in S[:4]])
D=sorted(((rt(M[:i])-rt(M[i:]),M[i][0]) for i in range(3,len(M)-2)),reverse=True); print('差が最大の区切り',[(b,round(a,2)) for a,b in D[:4]])
for w in(6,12):
    print('前後',w,'か月だけ')
    for c in('1846-12','1847-01','1847-04','1847-05','1847-06','1847-07'):
        i=ix.index(c); print(c,f'{rt(M[max(0,i-w):i]):.2f} {rt(M[i:i+w]):.2f}')
lo=[(m[0],round(100*m[2]/m[1],2)) for m in M if m[0]<'1847-06' and 100*m[2]/m[1]<3.04]; print('1847-06 より前で 3.04% 未満の月',len(lo),'/',sum(m[0]<'1847-06' for m in M),lo)
print('1846-12〜1847-03',round(rt([m for m in M if '1846-12'<=m[0]<='1847-03']),2),' 1847-06〜12',round(rt([m for m in M if '1847-06'<=m[0]<='1847-12']),2),' 1847-06〜1849-03',round(rt([m for m in M if m[0]>='1847-06']),2))
print('年ごと'); 
for y,(a,b,c,d) in Y.items(): print(y,f'{100*b/a:.2f} {100*d/c:.2f} 比{(b/a)/(d/c):.2f}')
