# 把 DotGothic16 裁成只含遊戲用到的字，輸出 WOFF2（新增文字後重新執行一次）
# 用法：在專案資料夾執行  python fonts/裁字型.py
# 需要：pip install fonttools brotli
import pathlib
from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'fonts' / 'DotGothic16-Regular.ttf'
OUT = ROOT / 'fonts' / 'DotGothic16.woff2'
TEXT_FILES = ['index.html', '素材資訊.js', 'manifest.webmanifest', *[str(p.relative_to(ROOT)) for p in ROOT.glob('customers/**/*.js')]]

chars = set()
for f in TEXT_FILES:
    chars |= set((ROOT / f).read_text(encoding='utf-8'))
chars |= {chr(c) for c in range(0x20, 0x7F)}        # 英數與符號
chars |= {chr(c) for c in range(0xFF01, 0xFF5F)}    # 全形英數與符號
chars |= {chr(c) for c in range(0x3000, 0x3040)}    # 中文標點
chars = {c for c in chars if c.isprintable() or c == ' '}

opt = subset.Options()
opt.flavor = 'woff2'
opt.layout_features = ['*']
font = subset.load_font(str(SRC), opt)
s = subset.Subsetter(opt)
s.populate(text=''.join(sorted(chars)))
s.subset(font)
subset.save_font(font, str(OUT), opt)

missing = [c for c in chars if ord(c) > 0x7F and ord(c) not in font.getBestCmap()]
print(f'{len(chars)} 個字 → {OUT.name} {OUT.stat().st_size // 1024} KB（原字型沒有的字 {len(missing)} 個，會用系統字顯示）')
