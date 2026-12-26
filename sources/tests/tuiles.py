# découpe les vignettes (2:1) et compose l'image du lien partagé
from PIL import Image, ImageFilter, ImageEnhance
import os
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'photos/'); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../commun/vignettes/'); os.makedirs(D, exist_ok=True)
K = {'magnat': ('magnat-2', 100, 0, 520), 'sortilege': ('sortilege-2', 0, 36, 640), 'loups': ('loups-2', 60, 20, 700), 'cassette': ('cassette-1', 95, 0, 580), 'bouge': ('bouge-1', 215, 22, 530), 'train': ('train-1', 170, 70, 590), 'seance': ('seance-1', 140, 0, 625), 'noir': ('noir-1', 155, 0, 442)}
P = Image.new('RGB', (1300, 1330), '#333')
for i, (n, (f, x, y, w)) in enumerate(K.items()):
    k = 1280 / 765; im = Image.open(V + 'v-' + f + '.png').convert('RGB'); c = im.crop((round(x * k), round(y * k), round((x + w) * k), round((y + w / 2) * k))).resize((720, 360), Image.LANCZOS)
    if n == 'magnat': c = ImageEnhance.Brightness(c).enhance(1.06)
    c.save(D + n + '.webp', quality=80, method=6); print(n, os.path.getsize(D + n + '.webp') // 1024, 'Ko'); P.paste(c.resize((640, 320)), ((i % 2) * 650, (i // 2) * 330))
P.save(V + 'choix.png')
