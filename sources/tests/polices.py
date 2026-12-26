import re,sys,os,urllib.request,hashlib
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
F=['Bowlby+One','Patrick+Hand','Rubik:wght@400;500;700;800','Cinzel:wght@700;900','Manrope:wght@500;600;700;800','Grenze+Gotisch:wght@500;700;800','Grenze:wght@400;600;700','Barlow+Semi+Condensed:wght@500;600;700','Permanent+Marker','VT323','Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;1,400','Limelight','Caprasimo','Figtree:wght@400;500;700;800','Gochi+Hand']
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30).read()
out=[];seen={}
for f in F:
    css=get('https://fonts.googleapis.com/css2?family='+f+'&display=swap').decode()
    for sub,bloc in re.findall(r'/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*\{[^}]*\})',css):
        if sub not in('latin','latin-ext'): continue
        fam=re.search(r"font-family:\s*'([^']+)'",bloc).group(1); w=re.search(r'font-weight:\s*([\d ]+)',bloc).group(1).strip(); st=re.search(r'font-style:\s*(\w+)',bloc).group(1)
        url=re.search(r'url\((https:[^)]+)\)',bloc).group(1); ur=re.search(r'unicode-range:\s*([^;]+);',bloc).group(1)
        d=get(url) if url not in seen else None
        if d is not None:
            n=re.sub(r'[^a-z0-9]+','-',fam.lower())+('-i' if st=='italic' else '')+('-ext' if sub=='latin-ext' else '')
            h=hashlib.md5(d).hexdigest()
            k=n
            i=2
            while os.path.exists(k+'.woff2') and hashlib.md5(open(k+'.woff2','rb').read()).hexdigest()!=h: k=f'{n}-{w}' if i==2 else f'{n}-{w}-{i}'; i+=1
            open(k+'.woff2','wb').write(d); seen[url]=k
        out.append((fam,st,w,seen[url],ur))
# même fichier pour plusieurs graisses = police variable : on regroupe
g={}
for fam,st,w,k,ur in out: g.setdefault((fam,st,k,ur),[]).append(w)
css='/* Polices des jeux, rangées ici pour ne dépendre d’aucun autre site. Toutes sont libres (SIL Open Font License 1.1). */\n'
for (fam,st,k,ur),ws in g.items():
    nums=sorted({int(x) for w in ws for x in w.split()}); w=f'{nums[0]} {nums[-1]}' if len(nums)>1 else str(nums[0])
    css+=f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};font-display:swap;src:url({k}.woff2) format('woff2');unicode-range:{ur}}}\n"
open('polices.css','w').write(css)
