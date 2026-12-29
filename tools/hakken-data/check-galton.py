import csv,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__))
L=list(csv.reader(open(os.path.join(H,'galton.tsv'),encoding='utf8'),delimiter='\t'));h=L[0];R={r[0]:r[1:] for r in L[1:]}
P=['Below','64.5','65.5','66.5','67.5','68.5','69.5','70.5','71.5','72.5','Above']
N=np.array([[int(x) for x in R[p][:14]] for p in P]);tot=np.array([int(R[p][14]) for p in P]);mp=[int(R[p][15]) for p in P]
T=R['Totals'];print('行の合計のずれ',{p:int(a-b) for p,a,b in zip(P,N.sum(1),tot) if a!=b},' 列の合計のずれ',{h[1+j]:int(N[:,j].sum()-int(T[j])) for j in range(14) if N[:,j].sum()!=int(T[j])},' 総数',N.sum(),T[14],' 両親の組',sum(mp),T[15])
def med(n,c):  # 組の中で均等に並ぶとした中央の値（幅 1）
    k=np.cumsum(n);t=n.sum()/2;i=int(np.searchsorted(k,t));return c[i]-.5+(t-(k[i]-n[i]))/n[i]
x=np.array([63.5]+[64.5+i for i in range(9)]+[73.5]);y=np.array([61.2]+[62.2+i for i in range(12)]+[74.2])
print('子の中央の値（計算 / 論文）:',' '.join('%s %.1f/%s'%(P[i],med(N[i],y),R[P[i]][16]) for i in range(1,10)))
print('親の中央の値（計算 / 論文）:',' '.join('%s %.1f/%s'%(h[1+j],med(N[:,j],x),R['Medians'][j]) for j in range(2,12)))
def fit(N,x,y,t):
    n=N.sum();mx,my=(N.sum(1)*x).sum()/n,(N.sum(0)*y).sum()/n
    sx,sy=(N.sum(1)*(x-mx)**2).sum()/n,(N.sum(0)*(y-my)**2).sum()/n;c=((x-mx)@N@(y-my))/n
    print('%-28s n=%d 平均 親%.2f 子%.2f SD %.2f %.2f 相関 %.3f | 親→子 %.3f 子→親 %.3f'%(t,n,mx,my,sx**.5,sy**.5,c/(sx*sy)**.5,c/sx,c/sy))
fit(N,x,y,'1 インチ・端も入れる');fit(N[1:10,1:13],x[1:10],y[1:13],'1 インチ・端の組を除く')
def lin(x,m,w,t):b,a=np.polyfit(x,m,1,w=np.sqrt(w));print('  %s: 傾き %.3f'%(t,b));return b
mc=np.array([med(N[i],y) for i in range(1,10)]);mpn=np.array([med(N[:,j],x) for j in range(2,12)])
pc=np.array([float(R[P[i]][16]) for i in range(1,10)]);pp=np.array([float(R['Medians'][j]) for j in range(2,12)])
print('中央の値に引いた線（論文の値 2/3=0.667 と 1/3=0.333）')
lin(x[1:10],pc,np.ones(9),'親→子 論文の中央の値・同じ重み');lin(x[1:10],pc,tot[1:10],'親→子 論文の中央の値・人数の重み')
lin(y[2:12],pp,np.ones(10),'子→親 論文の中央の値・同じ重み');lin(y[2:12],pp,N.sum(0)[2:12],'子→親 論文の中央の値・人数の重み')
print('組の分け方')
def merge(N,x,s,k):
    g=[list(range(i,min(i+k,len(x)))) for i in range(s,len(x),k)];g=([list(range(0,s))] if s else [])+g
    w=N.sum(1);return np.array([N[i].sum(0) for i in g]),np.array([(w[i]*x[i]).sum()/w[i].sum() for i in g]),g
for k in(1,2,3):
    for s in range(k):
        A,xm,g=merge(N,x,s,k);B,ym,_=merge(N.T,y,s,k);w,v=A.sum(1),B.sum(1)
        me=(A@y)/w;nf=(B@x)/v
        print(' 親 %d インチ（区切り %d, %d 組） 子の平均に引いた親→子 %.3f'%(k,s,len(g),np.polyfit(xm,me,1,w=np.sqrt(w))[0]),' | 子 %d インチ 親の平均に引いた子→親 %.3f'%(k,np.polyfit(ym,nf,1,w=np.sqrt(v))[0]))
m0=(N.sum(1)*x).sum()/928;m1=(N.sum(0)*y).sum()/928
print('寄りの見え方: 72.5 の親の子の平均 %.1f（全体 %.1f）／ 72.2 の子の親の平均 %.1f（全体 %.1f）'%((N[9]@y)/N[9].sum(),m1,(N[:,11]@x)/N[:,11].sum(),m0))
