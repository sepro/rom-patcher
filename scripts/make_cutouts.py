"""Cuts the characters out of the submodules' screenshots (needs Pillow).

The results are committed in src/assets, so this only has to run again when the screenshots change:

    python3 scripts/make_cutouts.py
"""
from collections import Counter
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DIXIE_SCREENSHOTS = ROOT / "patches/dkl-dixie-release/docs/screenshots"
PARK_SCREENSHOTS = ROOT / "patches/jurassic-park-dx/docs"
ASSETS = ROOT / "src/assets"

GAME_BOY_SCREEN = (160, 144)
# Same four tones as the #dixie-tint filter in App.svelte, from black to white
DIXIE_TONES = [(58, 13, 63), (194, 36, 110), (255, 154, 192), (255, 244, 214)]


def load_screenshot(path):
    """Screenshots are enlarged, the original pixels make sharper and smaller cutouts."""
    return Image.open(path).convert("RGB").resize(GAME_BOY_SCREEN, Image.NEAREST)


def tint(image):
    tones = [DIXIE_TONES[min(3, value * 4 // 255)] for value in image.convert("L").tobytes()]
    tinted = Image.new("RGB", image.size)
    tinted.putdata(tones)
    return tinted


def cut_out(image, box):
    """Make the background transparent, starting from the edges so enclosed areas stay filled."""
    figure = image.crop(box).convert("RGBA")
    width, height = figure.size
    pixels = figure.load()
    edge = [(x, y) for x in range(width) for y in range(height) if x in (0, width - 1) or y in (0, height - 1)]
    background = Counter(pixels[position] for position in edge).most_common(1)[0][0]

    to_visit = edge
    while to_visit:
        x, y = to_visit.pop()
        if 0 <= x < width and 0 <= y < height and pixels[x, y] == background:
            pixels[x, y] = (0, 0, 0, 0)
            to_visit += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return figure


def erase(figure, box):
    figure.paste((0, 0, 0, 0), box)


def save(figure, name):
    figure.crop(figure.getbbox()).save(ASSETS / name, optimize=True)


flying_dixie = cut_out(tint(load_screenshot(DIXIE_SCREENSHOTS / "helicopter.png")), (58, 8, 95, 40))
save(flying_dixie, "dixie-flying.png")

portrait = cut_out(tint(load_screenshot(DIXIE_SCREENSHOTS / "title.png")), (107, 45, 160, 126))
portrait = portrait.crop(portrait.getbbox())
# Donkey Kong stands next to her, his arm reaches into the crop
erase(portrait, (0, 22, 4, 40))
erase(portrait, (0, 40, 12, portrait.height))
save(portrait, "dixie-portrait.png")

explorer = cut_out(load_screenshot(PARK_SCREENSHOTS / "06_main_gate.png"), (77, 64, 98, 88))
save(explorer, "park-explorer.png")
