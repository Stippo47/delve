"""e24-folk: picture pages. Each art file is shown with the game's outline (2.4 room units, grown as the game does:
2.4 * 220 / sizeU SVG units for a figure drawn sizeU room units wide), on a floor tone, large or at game size."""
import pathlib, re, json, subprocess, html as _h

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TMP = HERE / "tmp"
INK = "#2B2230"
PX_PER_U = 44 / 86.4      # css px per room unit at game zoom (a hero's 220 box is 44 css px on the phone)
FLOORS = {"wood": "#5B6B4A", "stone": "#57525E", "sand": "#B49A6A", "cream": "#EDE6D8", "dark": "#3E3743"}


def outline_filter(r, fid="olx"):
    a, b, c = r, r * 2.5 / 6, r * 4.6 / 6
    return (f'<filter id="{fid}" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" '
            f'radius="{a:.2f} {b:.2f}" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="{b:.2f} {a:.2f}" result="b"/>'
            f'<feMorphology in="SourceAlpha" operator="dilate" radius="{c:.2f}" result="c"/><feMerge result="d"><feMergeNode in="a"/>'
            f'<feMergeNode in="b"/><feMergeNode in="c"/></feMerge><feFlood flood-color="{INK}"/><feComposite in2="d" operator="in" result="o"/>'
            f'<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')


_n = [0]


def inline(src, sizeU, px, deg=0):
    """The art as inline SVG, px css pixels for its 248 box, with the outline; ids made unique per copy."""
    _n[0] += 1
    k = f"q{_n[0]}_"
    t = pathlib.Path(src).read_text(encoding="utf-8")
    t = re.sub(r'<\?xml.*?\?>', '', t)
    t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
    t = re.sub(r'<filter id="outline".*?</filter>', '', t, flags=re.S)
    r = 2.4 * 220 / sizeU
    if "<defs>" in t:
        t = t.replace("<defs>", "<defs>" + outline_filter(r), 1)
    else:
        t = re.sub(r'(<svg[^>]*>)', lambda m: m.group(1) + "<defs>" + outline_filter(r) + "</defs>", t, count=1)
    t = re.sub(r'<g id="sprite"[^>]*>', '<g id="sprite" filter="url(#olx)">', t, count=1)
    t = re.sub(r'viewBox="[^"]*"', 'viewBox="-24 -24 248 248"', t, count=1)
    t = re.sub(r'(<svg[^>]*?) width="[^"]*" height="[^"]*"', r'\1', t, count=1)
    t = t.replace("<svg ", f'<svg style="width:{px:.1f}px;height:{px:.1f}px;transform:rotate({deg}deg);display:block;flex:none;overflow:visible" ', 1)
    t = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{k}{m.group(1)}"', t)
    t = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{k}{m.group(1)})', t)
    t = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{k}{m.group(1)}"', t)
    return t


def game_px(sizeU):
    return sizeU * PX_PER_U * 248 / 220


CSS = ("body{margin:0;font:600 15px system-ui,Segoe UI,sans-serif;color:#EDE6D8}"
       ".row{display:flex;align-items:flex-end;gap:10px;padding:14px 18px}"
       ".cell{display:flex;flex-direction:column;align-items:center}.lab{margin-top:6px;font-size:14px;opacity:.9}"
       ".c{display:flex;align-items:center;justify-content:center;flex:none}")

JOBS = []


def page(name, body, w, h, out, bg="wood", scale=2):
    TMP.mkdir(exist_ok=True)
    p = TMP / f"{name}.html"
    p.write_text(f'<!doctype html><meta charset=utf-8><style>{CSS}body{{background:{FLOORS.get(bg, bg)}}}</style>{body}', encoding="utf-8")
    JOBS.append({"html": str(p), "out": str(out), "w": w, "h": h, "scale": scale})


def row(name, items, out, big=3.2, bg="wood", game=True):
    """items = [(label, svg, sizeU)]: one row, each `big` times game size; under it the same at game size, four facings."""
    cells, w, hmax = [], 36, 0
    for lab, src, sizeU in items:
        g = game_px(sizeU)
        b = g * big
        four = "".join(f'<div class="c" style="width:{g+6:.0f}px;height:{g+6:.0f}px">{inline(src, sizeU, g, d)}</div>' for d in (0, 90, 180, 270)) if game else ""
        cells.append(f'<div class="cell"><div class="c" style="width:{b:.0f}px;height:{b:.0f}px">{inline(src, sizeU, b)}</div>'
                     f'<div style="display:flex">{four}</div><div class="lab">{_h.escape(lab)}</div></div>')
        w += max(b, 4 * (g + 6)) + 10
        hmax = max(hmax, b + g + 6 + 40)
    page(name, f'<div class="row">{"".join(cells)}</div>', w, hmax + 28, out, bg)


def single(name, src, sizeU, out, px=900, bg="wood"):
    """One piece, large (full resolution), nothing else."""
    page(name, f'<div class="c" style="width:{px}px;height:{px}px">{inline(src, sizeU, px * 0.94)}</div>', px, px, out, bg, scale=1)


def run():
    j = TMP / "jobs.json"
    j.write_text(json.dumps(JOBS), encoding="utf-8")
    subprocess.run(["node", str(HERE / "shoot.mjs"), str(j)], check=True)
    JOBS.clear()
