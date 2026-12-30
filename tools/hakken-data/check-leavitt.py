# リービット 1912 の表 I の検算。python check-leavitt.py
import csv, math, os, itertools
R=[{k:float(v) for k,v in r.items()} for r in csv.DictReader(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'leavitt-1912.tsv'),encoding='utf-8'),delimiter='\t')]
def fit(x,y):
    n=len(x);mx=sum(x)/n;my=sum(y)/n
    b=sum((p-mx)*(q-my) for p,q in zip(x,y))/sum((p-mx)**2 for p in x);a=my-b*mx
    e=[q-a-b*p for p,q in zip(x,y)];s=math.sqrt(sum(t*t for t in e)/n);t=math.sqrt(sum((q-my)**2 for q in y)/n)
    return b,a,s,1-(s/t)**2,e
Y={'明':lambda r:r['max'],'暗':lambda r:r['min'],'平均':lambda r:(r['max']+r['min'])/2}
P=lambda r:r['period']; L=lambda r:math.log10(r['period'])
def go(rows,x,k): return fit([x(r) for r in rows],[Y[k](r) for r in rows])
print('行',len(R),'斜体',int(sum(r['italic'] for r in R)),'周期の順に並ぶ',all(a['period']<b['period'] for a,b in zip(R,R[1:])))
print('幅の平均',round(sum(r['min']-r['max'] for r in R)/len(R),3),'最小・最大',min(round(r['min']-r['max'],1) for r in R),max(round(r['min']-r['max'],1) for r in R))
print('\n軸を替える: 傾き 切片 ずれ(rms) R2 最大のずれ')
for k in Y:
    for n,x in (('周期',P),('対数',L)):
        b,a,s,r2,e=go(R,x,k);i=max(range(25),key=lambda j:abs(e[j]));print(k,n,f'{b:.4f} {a:.3f} {s:.3f} {r2:.3f} {e[i]:+.2f} HV{int(R[i]["hv"])}')
print('\n論文の線を、等級 - 印字の残差 から戻す')
for k,q in (('max','res_max'),('min','res_min')):
    y=[r[k]-r[q] for r in R];b,a,s,r2,e=fit([L(r) for r in R],y)
    print(k,f'傾き {b:.3f} 切片 {a:.3f} rms {s:.3f} 1/傾き {1/abs(b):.3f}  0.1 より離れる行',[(int(r['hv']),round(t,2)) for r,t in zip(R,e) if abs(t)>.1])
    s1=-1/.48;c=sum(v-s1*L(r) for v,r in zip(y,R))/25
    bad=[(int(r['hv']),r[q],round(r[k]-c-s1*L(r),2)) for r in R if abs(r[q]-(r[k]-c-s1*L(r)))>.1]
    print('   傾き -1/0.48 に固定、切片',round(c,3),'印字の残差と 0.1 より違う行',bad)
    print('   印字の残差の rms',round(math.sqrt(sum(r[q]**2 for r in R)/25),3),'和',round(sum(r[q] for r in R),1))
print('\n外す（対数の軸）')
for k in Y:
    b0=go(R,L,k)[0];z=sorted((go([r for r in R if r is not o],L,k)[0],int(o['hv'])) for o in R)
    print(k,f'全部 {b0:.3f} 1 個外す {z[0]} 〜 {z[-1]}')
    for n,c in (('長い 3 個を外す',lambda r:P(r)<20),('短い 4 個を外す',lambda r:P(r)>2),('10 日未満',lambda r:P(r)<10),('10 日以上',lambda r:P(r)>=10),('両方の端',lambda r:2<P(r)<20)):
        S=[r for r in R if c(r)];f=go(S,L,k);print('  ',n,len(S),f'{f[0]:.3f} rms {f[2]:.3f}')
print('\n長い 3 個を外した時の、軸ごとの R2')
S=[r for r in R if P(r)<20]
for k in Y: print(k,*(f'{n} rms {go(S,x,k)[2]:.3f} R2 {go(S,x,k)[3]:.3f}' for n,x in (('周期',P),('対数',L))))
S=[r for r in R if .4<L(r)<1.515];f=go(S,L,'平均');print('Ngeow と同じ周期の範囲（0.4<logP<1.515）',len(S),f'{f[0]:.3f}')
b,a,*_=go(R,L,'平均')
print('\n直線なら、1 等あたりの logP',round(1/abs(b),3),'周期 10 倍で明るさ',round(10**(.4*abs(b)),2),'倍。今の V 帯 2.660 なら',round(10**(.4*2.66),2))
print('見かけの明るさの差から距離の比: 等級差 1 =',round(10**.2,3),'倍')
