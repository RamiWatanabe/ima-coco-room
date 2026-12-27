"""写真を表示用の大きさのWebPにする。使い方: python3 scripts/images.py (Pillowが必要)

元の写真は public/img/ に置いたままにし、できた画像は public/img/r/ に、
大きさの一覧は site/images.json に書き出す。
"""
import io
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public/img"
WIDTHS = (640, 1000, 1600)
# 旧デザインの斜めの緑の帯が下に入っている写真は、帯の手前で切る
CROP_BOTTOM = {"about-main.png": 0.82, "menu-main.png": 0.82, "profile-main.png": 0.82}
SKIP = {"logo.png"}


def load(path):
    image = ImageOps.exif_transpose(Image.open(path))
    profile = image.info.get("icc_profile")
    image = image.convert("RGB")
    if profile:
        source = ImageCms.ImageCmsProfile(io.BytesIO(profile))
        image = ImageCms.profileToProfile(image, source, ImageCms.createProfile("sRGB"))
    keep = CROP_BOTTOM.get(path.name)
    return image.crop((0, 0, image.width, int(image.height * keep))) if keep else image


sizes = {}
(SOURCE / "r").mkdir(exist_ok=True)
for path in sorted(SOURCE.iterdir()):
    if path.suffix.lower() not in {".jpg", ".jpeg", ".png"} or path.name in SKIP | {"ogp.jpg"}:
        continue
    image = load(path)
    # profile.jpg と profile.png のように名前が重なるものは、pngの方に -2 を付ける
    name = path.stem + ("-2" if path.name == "profile.png" else "")
    widths = [w for w in WIDTHS if w < image.width] or []
    if image.width <= WIDTHS[-1]:
        widths.append(image.width)
    for width in widths:
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.LANCZOS).save(
            SOURCE / "r" / f"{name}-{width}.webp", quality=80, method=5)
    sizes[name] = {"widths": widths, "width": widths[-1],
                   "height": round(image.height * widths[-1] / image.width)}

ImageOps.fit(load(SOURCE / "concept.jpg"), (1200, 630)).save(SOURCE / "ogp.jpg", quality=85)
(ROOT / "site/images.json").write_text(json.dumps(sizes, indent=2) + "\n", encoding="utf-8")
