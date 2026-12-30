# Michelson & Morley 1887, Am. J. Sci. 34, p.340 の表の検算。python check-michelson-morley.py
import csv, math, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
here=os.path.dirname(os.path.abspath(__file__))
rows=[r for r in csv.reader(open(os.path.join(here,'michelson-morley-1887.tsv'),encoding='utf-8'),delimiter='\t')][1:]
V={(r[0],r[1][5:]):np.array([float(x) for x in r[2:]]) for r in rows}
P={'noon':dict(mean="43.1 41.6 41.2 39.4 37.7 38.1 37.9 37.8 35.3 34.6 34.3 34.4 34.4 33.9 33.6 31.4 30.8",
 wl=".862 .832 .824 .788 .754 .762 .758 .756 .706 .692 .686 .688 .688 .678 .672 .628 .616",
 fin=".784 .762 .755 .738 .721 .720 .715 .692 .661"),
 'pm':dict(mean="51.3 51.9 52.5 53.9 53.8 54.1 54.3 53.7 53.4 54.3 53.8 54.2 55.0 56.8 57.2 57.7 58.6",
 wl="1.026 1.038 1.050 1.078 1.076 1.082 1.086 1.074 1.068 1.086 1.076 1.084 1.100 1.136 1.144 1.154 1.172",
 fin="1.047 1.062 1.063 1.081 1.088 1.109 1.115 1.114 1.120")}
F=lambda s:np.array([float(x) for x in s.split()])
k=np.arange(17); lab=['16']+[str(i) for i in range(1,16)]+["16'"]
print('== 印字との照らし（印字と計算の差が丸めを超える所）')
for s in P:
    m=np.mean([v for (a,b),v in V.items() if a==s],axis=0)
    pm,pw,pf=(F(P[s][q]) for q in('mean','wl','fin'))
    print(s,'mean:',[(lab[i],float(pm[i]),round(float(m[i]),2)) for i in k if abs(pm[i]-m[i])>.0501])
    print(s,'w.l. = mean*0.02:',[(lab[i],float(pw[i])) for i in k if abs(pw[i]-pm[i]*.02)>1e-6])
    f=(pw[:9]+pw[8:])/2
    print(s,'final:',[(lab[i],float(pf[i]),round(float(f[i]),4)) for i in range(9) if abs(pf[i]-f[i])>.00051])
def line_end(y): x=np.arange(len(y)); return y-(y[0]+(y[-1]-y[0])*x/(len(y)-1))
def line_ls(y): x=np.arange(len(y)); return y-np.polyval(np.polyfit(x,y,1),x)
pp=lambda y:float(y.max()-y.min())
def harm(y):
    # 一定+傾き+cos2θ+sin2θ を同時に当てる。θ=360°*k/16。振幅と誤差
    n=len(y); x=np.arange(n); t=2*math.pi*x/16*2
    A=np.c_[np.ones(n),x,np.cos(t),np.sin(t)]
    c,_,_,_=np.linalg.lstsq(A,y,rcond=None); r=y-A@c
    s2=r@r/(n-4); C=s2*np.linalg.inv(A.T@A)
    return c[2],c[3],math.hypot(c[2],c[3]),math.sqrt((C[2,2]+C[3,3])/2)
print('\n== 上下の幅（最大-最小。波長=縞の間隔を 1 とする）。予想は 0.4')
print('系列\tそのまま\t両端の線を引く\t最小二乗の線を引く\t2θの振幅±\t往復(振幅x2)')
W={}
for key,v in V.items(): W['%s %s'%key]=v*.02
for s in P: W[s+' 3日平均']=np.mean([v for (a,b),v in V.items() if a==s],axis=0)*.02
for n,w in W.items():
    a,b,A,e=harm(w); print(f'{n}\t{pp(w):.3f}\t{pp(line_end(w)):.3f}\t{pp(line_ls(w)):.3f}\t{A:.4f}±{e:.4f}\t{2*A:.4f}')
print('\n== 半周で折る（9 点）。折る前に線を引かない=論文の Final mean')
fold=lambda w:(w[:9]+w[8:])/2
for s in P:
    f=fold(W[s+' 3日平均']); r=line_end(f)
    print(s,'折るだけ',round(pp(f),3),'折って両端の線を引く',round(pp(r),4),'最小二乗',round(pp(line_ls(f)),4),'最大の片側',round(float(abs(r).max()),4),'予想/幅',round(.4/pp(r),1))
    print('   残り',np.round(r,3).tolist())
n,p=(line_end(fold(W[s+' 3日平均'])) for s in('noon','pm'))
print('昼と夕方の残りの相関',round(float(np.corrcoef(n[:8],p[:8])[0,1]),2),' 平均の幅',round(pp((n+p)/2),4),'(回す向きは逆。向きをそろえる: 幅',round(pp((n+p[::-1])/2),4),')')
print('\n== 引く前に見える流れ（1 周あたり、縞）')
for n_,w in W.items(): print(n_,round(float(w[-1]-w[0]),3))
print('\n== 速さの換算 v=30*sqrt(幅/0.4) km/s')
for s in P:
    r=pp(line_end(fold(W[s+' 3日平均']))); A=harm(W[s+' 3日平均'])[2]
    print(s,'折った残りの幅から',round(30*math.sqrt(r/.4),1),' 2θの振幅から',round(30*math.sqrt(2*A/.4),1))
print('論文の線 1/20, 1/40 ->',[round(30*math.sqrt(1/x),1) for x in(20,40)],'; 縞',[.4/20,.4/40])
print('\n== 予想の波（往復 0.4、振幅 0.2）を足したら、引いた後に見えるか')
t=2*math.pi*k/16*2
for s in P:
    w=W[s+' 3日平均']; f=line_end(fold(w+.2*np.sin(t))); print(s,'足した時の幅',round(pp(f),3),'足さない時',round(pp(line_end(fold(w))),3))
print('\n== 日を 1 つ外す（折って両端の線を引いた幅）')
for s in P:
    ks=[q for q in V if q[0]==s]
    for d in ks: print(s,'外す',d[1],round(pp(line_end(fold(np.mean([V[q] for q in ks if q!=d],axis=0)*.02))),4))
    for d in ks: print(s,'だけ',d[1],round(pp(line_end(fold(V[d]*.02))),4))
print('\n== 予想の波の位相を 0〜350 度に替えて足した時の、引いた後の幅（最小・最大）')
for s in P:
    w=W[s+' 3日平均']; q=[pp(line_end(fold(w+.2*np.sin(t+math.radians(a))))) for a in range(0,360,10)]
    print(s,round(min(q),3),round(max(q),3))
