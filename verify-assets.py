import json
from pathlib import Path
from PIL import Image
root=Path(__file__).parent
text=(root/'docs/menu.js').read_text(encoding='utf-8')
menu=json.loads(text.removeprefix('window.MENU = ').strip().removesuffix(';'))
missing=[m['id'] for m in menu if not (root/'docs'/m['image']).is_file()]
assert not missing, 'Missing images: '+', '.join(missing)
total=0
for item in menu:
    path=root/'docs'/item['image']
    with Image.open(path) as image:
        assert image.width>=600 and image.height>=600, str(path)
        image.verify()
    total+=path.stat().st_size
for name in ['hero','hero-lamb','hero-pork','hero-chicken']:
    with Image.open(root/'docs/assets'/f'{name}.webp') as image: image.verify()
sources=json.loads((root/'image-sources.json').read_text(encoding='utf-8'))
for meat in ['lamb','pork','veal','chicken']:
    with Image.open(root/'docs/assets'/f'cutout-{meat}.webp') as image:
        assert image.mode=='RGBA' and image.size==(800,800)
        alpha=image.getchannel('A')
        assert alpha.getextrema()==(0,255), 'Cutout must preserve transparency'
        assert alpha.getbbox(), 'Cutout must contain meat'
assert len(set(sources[m['id']] for m in menu))==152,'Each dish must have a unique generated source'
print(f'PASS: all {len(menu)} dish photos, 4 hero photos and 4 transparent meat cutouts valid; unique sources; menu photos {total/1024/1024:.2f} MB.')
