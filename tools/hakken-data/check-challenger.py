import csv,os,numpy as np
from math import comb
H=os.path.dirname(os.path.abspath(__file__))
A=list(csv.DictReader(open(os.path.join(H,'challenger.tsv'),encoding='utf8'),delimiter='\t'));D=[d for d in A if d['in_23']=='1']
T=np.array([float(d['joint_temp_F']) for d in D]);g=lambda k:np.array([int(d[k]) for d in D])
print('行',len(A),' 23 回',len(D),' 温度',T.min(),'〜',T.max())
def rk(x):x=np.asarray(x,float);return np.array([(x<v).sum()+((x==v).sum()+1)/2 for v in x])
def sp(a,b):
    a,b=rk(a),rk(b);return np.corrcoef(a,b)[0,1] if a.std()*b.std() else float('nan')
rng=np.random.default_rng(1)
def perm(a,b,n=20000):
    o=abs(sp(a,b));A_,B=rk(a),rk(b);return np.mean([abs(np.corrcoef(A_,rng.permutation(B))[0,1])>=o-1e-12 for _ in range(n)])
def fisher(a,b,c,d):
    n=a+b+c+d;p=lambda x:comb(a+b,x)*comb(c+d,a+c-x)/comb(n,a+c);q=p(a)
    return sum(p(x) for x in range(max(0,a+c-c-d),min(a+b,a+c)+1) if p(x)<=q*(1+1e-9))
defs={'A フィールド継ぎ目だけ（報告の図 6・7 と同じ数え方）':g('field_incidents'),
 'B 全部の継ぎ目の浸食か吹き抜け（在る 1・無い 0）':(g('any_erosion')|g('any_blowby')),
 'C B に熱の跡だけの回も足す':(g('any_erosion')|g('any_blowby')|g('any_heat_only'))}
for k,y in defs.items():
    h=y>0;c=T<=65;print('\n'+k,' 傷の在った回',h.sum(),' 温度',' '.join(map(str,sorted(T[h].astype(int)))),' 無かった回',(~h).sum(),' '.join(map(str,sorted(T[~h].astype(int)))))
    if y.max()>1:print('  在った回だけ: 順位の相関 %.2f（並べ替え p=%.2f）'%(sp(T[h],y[h]),perm(T[h],y[h])))
    print('  全部の回: 件数との順位の相関 %.2f（p=%.3f）  在る無しとの順位の相関 %.2f（p=%.3f）'%(sp(T,y),perm(T,y),sp(T,h),perm(T,h)))
    a,b,e,f=(h&c).sum(),(~h&c).sum(),(h&~c).sum(),(~h&~c).sum()
    print('  65 度以下 %d/%d、66 度以上 %d/%d、フィッシャーの正確確率 p=%.4f'%(a,a+b,e,e+f,fisher(a,b,e,f)))
    m=np.median(T);print('  中央値 %.0f 度で分ける: 低い側（未満） %d/%d、以上 %d/%d'%(m,(h&(T<m)).sum(),(T<m).sum(),(h&(T>=m)).sum(),(T>=m).sum()))
    print('  温度の平均: 在った %.1f 無かった %.1f'%(T[h].mean(),T[~h].mean()))
# 31 度での見込み: フィールド継ぎ目の損傷の有無のロジスティック回帰。幅は推定値 ± 1.96 標準誤差（ワルド法）
y=(g('field_incidents')>0)*1.;X=np.c_[np.ones(len(T)),T];b=np.zeros(2)
for _ in range(40):
    p=1/(1+np.exp(-X@b));V=np.linalg.inv(X.T@(X*(p*(1-p))[:,None]));b=b+V@(X.T@(y-p))
v=np.array([1,31.]);e=v@b;s=1.96*(v@V@v)**.5;q=lambda x:1/(1+np.exp(-x))
print('\nロジスティック回帰 切片 %.4f 傾き %.5f 31 度で %.5f（%.5f〜%.5f）'%(*b,q(e),q(e-s),q(e+s)))
