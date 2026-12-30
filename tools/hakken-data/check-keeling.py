# 使い方: python check-keeling.py monthly_in_situ_co2_mlo.csv
import sys,csv
R=[]
for l in open(sys.argv[1],encoding='utf8'):
    if l[:2] in('19','20'):
        p=[x.strip() for x in l.split(',')];R.append((int(p[0]),int(p[1]),float(p[3]),float(p[4]),float(p[5]),float(p[8]),p[10]))
V=[r for r in R if r[3]>0];print('行',len(R),'測った値の在る月',len(V),'欠け',len(R)-len(V),'最初',V[0][:4],'最後',V[-1][:4],'MKO',[(r[0],r[1]) for r in R if r[6]=='MKO'])
F=[r for r in R if r[5]>0]
def fit(v,k=5):
    n=len(v);mx=sum(r[2] for r in v)/n;my=sum(r[k] for r in v)/n
    return sum((r[2]-mx)*(r[k]-my) for r in v)/sum((r[2]-mx)**2 for r in v)
for y in(1958,1960,1970,1980,1990,2000,2010,2015):
    v=[r for r in F if r[0]>=y];print(y,'年から: 傾き %.2f ppm/年'%fit(v),' 季節調整の欄で %.2f'%fit(v,4) if all(r[4]>0 for r in v) else '')
print('10年ごと',[(y,round(fit([r for r in F if y<=r[0]<y+10]),2)) for y in range(1960,2030,10)])
A={y:[r[5] for r in F if r[0]==y] for y in range(1959,2027)}
m={y:sum(v)/12 for y,v in A.items() if len(v)==12};print('年平均 1959 %.2f 2025 %.2f 差 %.2f'%(m[1959],m[2025],m[2025]-m[1959]))
def amp(a,b):
    q=[max(A[y])-min(A[y]) for y in range(a,b) if len(A[y])==12];return sum(q)/len(q)
print('年の中の最大−最小: 1960年代 %.2f 2016〜2025 %.2f'%(amp(1960,1970),amp(2016,2026)))
from collections import Counter
print('いちばん高い月',Counter(A[y].index(max(A[y]))+1 for y in m),'低い月',Counter(A[y].index(min(A[y]))+1 for y in m))
x=[r[5] for r in F]
for w in(1,3,6,12,24):
    s=[sum(x[i:i+w])/w for i in range(len(x)-w+1)];print('ならす月数',w,'前の月より下がる回数',sum(b<a for a,b in zip(s,s[1:])),'/',len(s)-1)
s=[sum(x[i:i+12])/12 for i in range(len(x)-11)]
print('短い窓: 5月から9月だけの傾き(ppm/年)',[(y,round(fit([r for r in F if r[0]==y and 5<=r[1]<=9]),1)) for y in(1959,1990,2025)])
print('315 以下の年平均',[y for y in m if m[y]<=315.99],' 初めて400を超えた月',next((r[0],r[1]) for r in F if r[5]>=400),' 年平均',next(y for y in m if m[y]>=400))
