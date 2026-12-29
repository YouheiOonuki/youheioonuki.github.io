# マイケルソン 1879 の 100 回。ほかの欄から速さを計算し直して写しを確かめ、まとめ方ごとの平均を出す
import csv, math, os, statistics as st
H=os.path.dirname(os.path.abspath(__file__))
R=list(csv.DictReader(open(os.path.join(H,'michelson-1879.tsv'),encoding='utf8'),delimiter='\t'))
N=('distinctness','temp_f','image','slit','displacement','diff','beats','cor','rev_per_s','radius_ft','screw','velocity_air')
for r in R:
    for k in N: r[k]=float(r[k])
C=10**6.49670; bad=0; b2=0; b3=0
for i,r in enumerate(R,1):
    lc=-3+(.51603 if i>88 else .51607)
    phi=math.degrees(math.atan(10**lc*r['displacement']*r['screw']/r['radius_ft']))*3600
    v=C*r['rev_per_s']/phi; r['calc']=v
    if abs(v-r['velocity_air'])>40: bad+=1; print('速さが合わない',i,r['date'],'印字 %d 計算 %.0f'%(r['velocity_air'],v),'変位',r['displacement'],'回転',r['rev_per_s'],'半径',r['radius_ft'])
    d=abs(r['image']-r['slit']); d=min(d,abs(d-100),abs(100+r['image']-r['slit'])) if i>80 and i<=96 else d
    if min(abs(abs(r['image']-r['slit'])-r['displacement']),abs(abs(r['image']-r['slit'])+0-r['displacement']))>0.0151: b2+=1; print('像 − すき間 が変位と合わない',i,r['date'],r['image'],r['slit'],r['displacement'])
    n=(256.070+r['beats']+r['cor']); m=round(r['rev_per_s']/n*8)/8
    if abs(n*m-r['rev_per_s'])>0.03: b3+=1; print('回転数が合わない',i,r['date'],'計算 %.2f 印字 %.2f'%(n*m,r['rev_per_s']))
print('回数',len(R),'速さの不一致',bad,'変位の不一致',b2,'回転数の不一致',b3)
V=[r['velocity_air'] for r in R]; m=st.mean(V)
print('平均 %.1f 中央 %.0f 最小 %d 最大 %d 平均との差の平均 %.1f 標準偏差 %.1f 平均の標準誤差 %.1f 計算し直した平均 %.1f'%(m,st.median(V),min(V),max(V),st.mean(abs(v-m) for v in V),st.stdev(V),st.stdev(V)/10,st.mean(r['calc'] for r in R)))
NOW=299792.458; AIR=NOW-80
print('今の値（真空）%.3f。報告の空気の補正 80 を引くと、空気中で %.0f'%(NOW,AIR))
print('平均 − 今（空気どうし） %+.0f、報告の最終 299944 − 今 %+.0f、299940 − 今 %+.0f'%(m-AIR,299944-NOW,299940-NOW))
print('空気中の今の値より低い回',sum(v<AIR for v in V),'、低い回の値',sorted(v for v in V if v<AIR),'、299792 より低い回（空気と真空を混ぜた比べ）',sum(v<NOW for v in V))
def g(n,f):
    x=[r['velocity_air'] for r in R if f(r)]
    print('  %-26s %3d 回 平均 %.0f 今との差 %+.0f'%(n,len(x),st.mean(x),st.mean(x)-AIR)); return st.mean(x)
print('日ごと'); D=[g(d,lambda r:r['date']==d) for d in sorted({r['date'] for r in R})]; print('  日ごとの平均の幅 %.0f〜%.0f'%(min(D),max(D)))
print('条件ごと（かっこは報告の値）')
g('電灯 (299850,1)',lambda r:'Electric' in r['remarks'])
g('時間を数えた 2 回 (299840,2)',lambda r:'oscillations' in r['remarks'].lower())
g('Nazro (299830,3)',lambda r:'Nazro' in r['remarks'])
g('Clason (299860,5)',lambda r:'Clason' in r['remarks'])
g('鏡を逆さ (299840,8)',lambda r:'inverted' in r['remarks'])
g('回転 192 (299990,7)',lambda r:190<r['rev_per_s']<195)
for q in(128,96,64): g('回転 %d'%q,lambda r:abs(r['rev_per_s']-q)<2)
g('半径 28.5 (299870,54)',lambda r:r['radius_ft']<30); g('半径 33.3 (299830,46)',lambda r:r['radius_ft']>30)
g('90 °F (299910,5)',lambda r:r['temp_f']==90); g('低い温度 (299800,7)',lambda r:r['temp_f']<=60)
g('像 良 (299860,46)',lambda r:r['distinctness']==3); g('像 並 (299860,39)',lambda r:r['distinctness']==2); g('像 不良 (299810,15)',lambda r:r['distinctness']==1)
g('枠を傾けた (299960,5)',lambda r:'inclined' in r['remarks'])
g('午前',lambda r:'A.M' in r['remarks']); g('午後',lambda r:'P.M' in r['remarks'])
print('20 回ずつ',[round(st.mean(V[i:i+20])) for i in range(0,100,20)])
s=sorted(V)
for k in(5,10,25): print('上下 %d 回ずつ外す 平均 %.0f'%(k,st.mean(s[k:-k])))
q1,q3=st.quantiles(V,n=4)[0],st.quantiles(V,n=4)[2]; x=[v for v in V if q1-1.5*(q3-q1)<=v<=q3+1.5*(q3-q1)]; print('箱ひげの外れ値を外す',100-len(x),'回 平均 %.0f'%st.mean(x))
for n in(5,10,20,50,100): print('はじめの %d 回の平均 %.0f 標準誤差 %.0f'%(n,st.mean(V[:n]),st.stdev(V[:n])/n**.5))
