# ダーウィン 1876 の表 XCVII。写しを印字の和と平均で確かめ、組にしない・同じ鉢の組・高い順の組の値を出す
import math, os
Z=[tuple(map(float,l.split('\t'))) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'darwin-zea.tsv'),encoding='utf8').read().splitlines()[2:]]
c=[z[1] for z in Z];s=[z[2] for z in Z];n=15
mean=lambda v:sum(v)/len(v)
sd=lambda v:math.sqrt(sum((x-mean(v))**2 for x in v)/(len(v)-1))
print('和',sum(c),sum(s),'(印字 302.88 263.63) 平均 %.3f %.3f(印字 20.19 17.57) 比 %.1f(印字 87)'%(mean(c),mean(s),100*mean(s)/mean(c)))
d=[a-b for a,b in zip(c,s)];print('差',d);print('他家の方が高い組',sum(x>0 for x in d),'/15  差の平均 %.3f 標準偏差 %.2f'%(mean(d),sd(d)))
def tcdf_tail(t,v):
    N=200000;h=t/N;f=lambda x:(1+x*x/v)**(-(v+1)/2);k=math.gamma((v+1)/2)/math.sqrt(v*math.pi)/math.gamma(v/2)
    return 1-2*k*h*(sum(f((i+.5)*h) for i in range(N)))
tp=mean(d)/(sd(d)/math.sqrt(n));se=math.sqrt((sd(c)**2+sd(s)**2)/n);tu=mean(d)/se
print('組: t=%.3f 自由度14 p=%.4f 95%%幅 %.2f〜%.2f'%(tp,tcdf_tail(tp,14),mean(d)-2.1448*sd(d)/n**.5,mean(d)+2.1448*sd(d)/n**.5))
print('組なし: t=%.3f 自由度28 p=%.4f 95%%幅 %.2f〜%.2f'%(tu,tcdf_tail(tu,28),mean(d)-2.0484*se,mean(d)+2.0484*se))
mc,ms=mean(c),mean(s);print('組の中の相関 %.3f'%(sum((a-mc)*(b-ms) for a,b in zip(c,s))/14/sd(c)/sd(s)),' 標準偏差 他家 %.2f 自家 %.2f'%(sd(c),sd(s)))
S=sum(d);k=0
for m in range(1<<n):
    t=S-2*sum(d[i] for i in range(n) if m>>i&1);k+=abs(t)>=abs(S)-1e-9
print('符号を入れ替える 32768 通りのうち、差の和が同じかそれ以上',k,'%.4f'%(k/2**n))
srt=[a-b for a,b in zip(sorted(c,reverse=True),sorted(s,reverse=True))];print('大きい順に組み直した差',srt,'他家が高い組',sum(x>0 for x in srt),'標準偏差 %.2f t=%.2f'%(sd(srt),mean(srt)/(sd(srt)/n**.5)))
print('高い順の組: t=%.3f 自由度14 95%%幅 %.2f〜%.2f'%(mean(srt)/(sd(srt)/n**.5),mean(srt)-2.1448*sd(srt)/n**.5,mean(srt)+2.1448*sd(srt)/n**.5))
e=[x for x in d if x>-6];print('負の大きい 2 組(-8.375,-6)を外す: n',len(e),'平均 %.2f'%mean(e),'t=%.2f'%(mean(e)/(sd(e)/len(e)**.5)))
for p in(1,2,3,4):
    q=[z for z in Z if z[0]==p];print('鉢',p,len(q),'組 平均 %.2f %.2f 差 %.2f'%(mean([z[1] for z in q]),mean([z[2] for z in q]),mean([z[1]-z[2] for z in q])))
