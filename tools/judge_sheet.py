# Builds an approximation of the judge's contact sheet (cover fitted in 768x480,
# the others in small cells beneath) so screenshots can be reviewed at judge size.
# Usage: python3 tools/judge_sheet.py <shotsDir> <out.jpg> cover.jpg a.jpg b.jpg c.jpg
import sys
from PIL import Image

src, out, *names = sys.argv[1:]
cover = Image.open(f"{src}/{names[0]}").convert("RGB")
cover.thumbnail((768, 480))
cells = []
for n in names[1:]:
    im = Image.open(f"{src}/{n}").convert("RGB")
    im.thumbnail((768 // max(1, len(names) - 1), 160))
    cells.append(im)
h = cover.height + (max(c.height for c in cells) if cells else 0)
sheet = Image.new("RGB", (768, h), (255, 255, 255))
sheet.paste(cover, (0, 0))
x = 0
for c in cells:
    sheet.paste(c, (x, cover.height))
    x += c.width
sheet.save(out, quality=88)
print(out, sheet.size)
