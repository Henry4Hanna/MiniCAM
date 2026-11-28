# make rustc's newer LLVM IR readable by clang 18 (drop attributes it does not know)
import re,sys
p=sys.argv[1];t=open(p).read()
t=re.sub(r'\b(range|captures|initializes|nofpclass)\((?:[^()]|\([^()]*\))*\)\s*','',t)
for a,b in [(' inbounds nuw ',' inbounds '),(' nusw nuw ',' '),(' nuw ',' '),(' nusw ',' '),(' samesign ',' '),(' nneg ',' '),(' disjoint ',' ')]:t=t.replace(a,b)
for w in ['nocreateundeforpoison']:t=t.replace(' '+w,'')
t=re.sub(r'"target-(cpu|features)"="[^"]*"','',t);t=re.sub(r'"tune-cpu"="[^"]*"','',t)
t=re.sub(r'^\s*#dbg_.*\n','',t,flags=re.M)
open(p,'w').write(t)
