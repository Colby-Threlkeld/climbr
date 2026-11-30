"""Draws the onboarding climber's body parts (original art) and writes one SVG per part + scheme.

Usage: python assets/dev/climber/src/build.py <out-dir>, then render each SVG to PNG at 4x.

Why parts: the climber is a cut-out puppet. Each part is a small image that the app only moves
and rotates, so it needs no SVG library and runs the same on web and native.
Each bone has an "ink" silhouette and a slightly smaller "fill". The app draws all of a limb's ink
first, then its fills, so the outline runs unbroken around a bent elbow or knee.
Bones lie along +x: joint A at (PAD, H/2), joint B at (PAD + length, H/2). Colors mirror tokens.ts.
"""
import math, os, sys

PAD, H = 10, 28
SCHEMES = {
    "light": dict(line="#141414", skin="#FFFFFF", shirt="#0A5CD8", shirt_line="#FFFFFF", hair="#141414", curl="#FFFFFF"),
    "dark": dict(line="#F5F5F7", skin="#1C1C1E", shirt="#4C8DF6", shirt_line="#141414", hair="#000000", curl="#98989F"),
}
OUTLINE = 3.0  # drawn centred on the edge, so 1.5 px shows outside the fill

def tapered(length, profile):
    """Closed limb with rounded ends. profile = half-widths, evenly spaced from A to B."""
    n = len(profile) - 1
    c = H / 2
    xs = [PAD + length * i / n for i in range(n + 1)]
    def side(sign, idx):
        out = ""
        for a, b in zip(idx, idx[1:]):
            mx = (xs[a] + xs[b]) / 2
            out += f" C{mx:.1f} {c + sign * profile[a]:.1f} {mx:.1f} {c + sign * profile[b]:.1f} {xs[b]:.1f} {c + sign * profile[b]:.1f}"
        return out
    f, r = list(range(n + 1)), list(range(n, -1, -1))
    a, b = profile[0], profile[-1]
    return (f"M{xs[0]:.1f} {c - a:.1f}" + side(-1, f) + f" A{b} {b} 0 0 1 {xs[-1]:.1f} {c + b:.1f}"
            + side(1, r) + f" A{a} {a} 0 0 1 {xs[0]:.1f} {c - a:.1f} Z")

def bone(length, profile, detail="", extra=""):
    d = tapered(length, profile)
    w = length + PAD * 2
    def make(p):
        base = f'<path d="{d}"/>' + (f'<path d="{extra}"/>' if extra else "")
        ink = f'<g fill="{p["line"]}" stroke="{p["line"]}" stroke-width="{OUTLINE}" stroke-linejoin="round">{base}</g>'
        fill = f'<g fill="{p["skin"]}">{base}</g>' + pen(p, detail)
        return ink, fill
    return w, H, make

def pen(p, d, width=1.1, color=None):
    return (f'<path d="{d}" fill="none" stroke="{color or p["line"]}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>') if d else ""

def outlined(p, d, fill, width=1.5):
    return f'<path d="{d}" fill="{fill}" stroke="{p["line"]}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>'

def torso(p):
    # Seen from behind. Neck (28,12) to pelvis (28,52). Shorts seat first, then a loose tank top.
    seat = "M17.5 44 C16 50 16.5 56 19 59 C24 61.5 32 61.5 37 59 C39.5 56 40 50 38.5 44 Z"
    neck = "M24.5 4 L24.5 13 L31.5 13 L31.5 4 Z"
    back = "M28 11 C22 11 17 11.5 13.5 14 C11 17 12.5 23 15 28 C17 34 17.5 40 17 47.5 C23 49.5 33 49.5 39 47.5 C38.5 40 39 34 41 28 C43.5 23 45 17 42.5 14 C39 11.5 34 11 28 11 Z"
    # Racerback straps: wide scoops leave the shoulder blades showing.
    tank = "M22 11.6 C21.6 17 19.5 21.5 15.2 27.6 C17 34 17.5 40 17 47.5 C23 49.8 33 49.8 39 47.5 C38.5 40 39 34 40.8 27.6 C36.5 21.5 34.4 17 34 11.6 C31 15 25 15 22 11.6 Z"
    return (outlined(p, seat, p["skin"])
            + pen(p, "M20.5 50 L18.5 56 M24.5 51 L22 59 M28.5 51 L26.5 60 M32.5 51 L31 59.8 M36.5 50 L35 58.5", 1)
            + outlined(p, neck, p["skin"], 1.3)
            + outlined(p, back, p["skin"])
            + outlined(p, tank, p["shirt"], 1.2)
            + pen(p, "M28 22 C27.6 28 28.3 34 28 40", 1.2, p["shirt_line"])
            + pen(p, "M23.5 25 C23 28 21.5 30 20.5 31 M32.5 25 C33 28 34.5 30 35.5 31", 1.1, p["shirt_line"]))

def head(p):
    # Back of the head: ears, then a mop of curls (a ring of lobes plus scribbled loops).
    c = 20
    ears = "".join(f'<ellipse cx="{x}" cy="23.5" rx="2.3" ry="3.1" fill="{p["skin"]}" stroke="{p["line"]}" stroke-width="1.3"/>' for x in (9.6, 30.4))
    skull = f'<ellipse cx="{c}" cy="20.5" rx="9" ry="9.6" fill="{p["skin"]}" stroke="{p["line"]}" stroke-width="1.4"/>'
    lobes = [(c + 9.2 * math.cos(math.radians(a)), 18.6 + 8.8 * math.sin(math.radians(a)), r)
             for a, r in ((175, 3.6), (205, 3.9), (235, 4.2), (268, 4.3), (300, 4.1), (330, 4.0), (5, 3.6), (38, 3.4), (72, 3.3), (108, 3.3), (142, 3.4))]
    rim = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{p["hair"]}" stroke="{p["line"]}" stroke-width="1.8"/>' for x, y, r in lobes)
    core = f'<ellipse cx="{c}" cy="18.6" rx="10.2" ry="9.6" fill="{p["hair"]}"/>'
    curl = ""
    for x, y, r in ((14, 13, 2.2), (20, 10.8, 2.3), (26, 13.2, 2.2), (12.6, 19, 2), (18, 17.2, 2.4), (24, 18.4, 2.3), (28, 19.4, 1.7), (16, 23, 1.9), (22, 23.2, 1.9)):
        curl += f"M{x - r} {y} A{r} {r} 0 1 1 {x} {y + r} A{r * .5:.2f} {r * .5:.2f} 0 0 1 {x} {y} "
    return ears + skull + rim + core + pen(p, curl, 0.9, p["curl"])

def hand(p):
    # Gripping hand seen from behind, knuckles up. The wrist is at the bottom centre.
    palm = "M6.2 19 L5.4 13 C4.6 10 5 7 5.6 5.4 C6.2 3.8 8 4 8.2 5.4 C8.6 3 10.8 3 11 5 C11.6 3.2 13.6 3.6 13.6 5.6 C14.6 4.6 16 5.4 15.8 7.2 C15.8 10 15.2 12.6 13.8 14.4 L13.8 19 Z"
    thumb = "M5.6 12.6 C3.6 12 2.6 10 3 8.2 C3.6 7 5 7.6 5.4 9"
    return outlined(p, palm, p["skin"], 1.3) + outlined(p, thumb, p["skin"], 1.3) + pen(p, "M8.2 5.6 L8.4 8.4 M11 5.2 L11 8.2 M13.6 5.8 L13.3 8.6", 0.9)

def shoe(p):
    # Climbing shoe pointing right, with a downturned toe. The ankle is at about (8,5).
    body = "M4 3.5 C6.5 2.2 10 2.4 12 4.4 C15.5 6 20.5 7.6 23 10.6 C23.8 12.4 22.4 13.8 20 13.4 C14.5 12.4 10 13 5.4 12.8 C2.8 12.4 2.4 6.4 4 3.5 Z"
    rand = "M14.5 11.4 C17 10 20 10 22.6 11.2 C23.2 12.6 22 13.4 20 13.2 Z"
    return outlined(p, body, p["shirt"], 1.4) + f'<path d="{rand}" fill="{p["line"]}"/>' + pen(p, "M7 6.8 L12.6 7.4 M7 9.6 L13 9.8", 1.1, p["shirt_line"])

SHORTS = "M6 3.4 C16 3 27 3.2 36 4 L37.5 24 C27 25 16 25 6 24.6 C3.5 18 3.5 10 6 3.4 Z"
bones = {
    "upper-arm": bone(30, [5, 5.5, 4.3, 3.5], "M19 16.8 C23 17.8 27 17.4 30 16.2"),
    "forearm": bone(30, [3.6, 4.5, 3.6, 2.6], "M15 11.6 C18 10.8 21 11.2 24 12.2"),
    "thigh": bone(36, [8, 7.6, 6.2, 4.8], "M37.2 5 L38 23.4 M33 6 L29.5 22 M27 5.8 L23.5 22.4 M21 5.6 L17.5 22.4 M15 5.6 L11.5 22", SHORTS),
    "shin": bone(36, [4.7, 5.8, 4.2, 3], "M16 17 C20 18.4 25 17.8 29 16"),
}
solids = {"torso": (56, 64, torso), "head": (40, 40, head), "hand": (19, 20, hand), "shoe": (26, 16, shoe)}

if __name__ == "__main__":
    out = sys.argv[1]
    for scheme, p in SCHEMES.items():
        os.makedirs(os.path.join(out, scheme), exist_ok=True)
        files = {}
        for name, (w, h, make) in bones.items():
            ink, fill = make(p)
            files[f"{name}-ink"], files[f"{name}-fill"] = (w, h, ink), (w, h, fill)
        for name, (w, h, draw) in solids.items():
            files[name] = (w, h, draw(p))
        for name, (w, h, body) in files.items():
            with open(os.path.join(out, scheme, name + ".svg"), "w") as f:
                f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>\n')
