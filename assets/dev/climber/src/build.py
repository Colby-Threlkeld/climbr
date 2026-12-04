"""Draws the onboarding climber's body parts (original art) and writes one SVG per part + scheme.

Usage: python assets/dev/climber/src/build.py <out-dir> [man|woman]
Then:  node assets/dev/climber/src/render.js <out-dir> assets/dev/climber   (SVG -> 4x PNG)
The woman (D37) shares every part with the man except the head (smooth hair and a high
ponytail) and the top (a racerback tank). Render her into assets/dev/climber/woman; the app
only loads the parts that differ from there.

Why parts: the climber is a cut-out puppet. Each part is a small image that the app only moves
and rotates, which is cheaper every frame than redrawing paths, on web and native.

Why ink + fill: every limb, the back and the hips come as an "ink" silhouette and a slightly
smaller "fill". The app draws a group's ink first and its fills after, so one unbroken outline
runs around the whole group. That's what joins arms to shoulders and shorts to hips with no seam.

Bones lie along +x: joint A at (PAD, H/2), joint B at (PAD + length, H/2). Both halves of a limb
have the SAME half-width where they meet, as a full round cap, so an elbow or knee stays smooth
at any angle. Colors mirror tokens.ts; sizes mirror Climber.tsx.
"""
import math, os, random, sys

PAD, H = 14, 36
SCHEMES = {
    "light": dict(line="#141414", skin="#FFFFFF", shirt="#0A5CD8", on_shirt="#FFFFFF", hair="#141414", curl="#FFFFFF"),
    "dark": dict(line="#F5F5F7", skin="#1C1C1E", shirt="#4C8DF6", on_shirt="#141414", hair="#0A0A0B", curl="#C8C8D0"),
}
OUTLINE = 3.4  # centred on the edge, so 1.7 px shows outside the fill


def spline(pts, closed=False):
    """Smooth curve through every point (Catmull-Rom as cubic Beziers)."""
    n = len(pts)
    at = (lambda i: pts[i % n]) if closed else (lambda i: pts[min(max(i, 0), n - 1)])
    d = f"M{pts[0][0]:.2f} {pts[0][1]:.2f}"
    for i in range(n if closed else n - 1):
        a, b, c, e = at(i - 1), at(i), at(i + 1), at(i + 2)
        d += (f" C{b[0] + (c[0] - a[0]) / 6:.2f} {b[1] + (c[1] - a[1]) / 6:.2f}"
              f" {c[0] - (e[0] - b[0]) / 6:.2f} {c[1] - (e[1] - b[1]) / 6:.2f} {c[0]:.2f} {c[1]:.2f}")
    return d + (" Z" if closed else "")


def limb(length, top, bottom):
    """Closed limb. top/bottom = half-widths, evenly spaced from A to B, on each side of the bone.
    They differ a little, so muscles bulge on one side. The ends are exact half circles."""
    c, n = H / 2, len(top) - 1
    xs = [PAD + length * i / n for i in range(n + 1)]
    upper = [(x, c - w) for x, w in zip(xs, top)]
    lower = [(x, c + w) for x, w in zip(reversed(xs), reversed(bottom))]
    def cap(cx, r, start):
        return [(cx + r * math.cos(math.radians(start + s)), c + r * math.sin(math.radians(start + s)))
                for s in (30, 60, 90, 120, 150)]
    return spline(upper + cap(xs[-1], top[-1], -90) + lower + cap(xs[0], top[0], 90), True)


def pen(p, d, width=1.2, color=None):
    return (f'<path d="{d}" fill="none" stroke="{color or p["line"]}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def outlined(p, d, fill, width=1.7):
    return (f'<path d="{d}" fill="{fill}" stroke="{p["line"]}" stroke-width="{width}" '
            f'stroke-linejoin="round" stroke-linecap="round"/>')


def ink(p, *shapes):
    body = "".join(f'<path d="{d}"/>' for d in shapes)
    return f'<g fill="{p["line"]}" stroke="{p["line"]}" stroke-width="{OUTLINE}" stroke-linejoin="round">{body}</g>'


def flat(d, color):
    return f'<path d="{d}" fill="{color}"/>'


def hatching(seed, x0, x1, y0, y1, gap, lean):
    """Loose pen strokes, the app's own hatching (src/components/sketch/geometry.ts)."""
    r, d, x = random.Random(seed), "", x0
    while x <= x1:
        a, b = x + lean + r.uniform(-.5, .5), x + r.uniform(-.5, .5)
        d += f"M{a:.1f} {y0 + r.uniform(0, 1.4):.1f} Q{(a + b) / 2 + r.uniform(.3, 1.2):.1f} {(y0 + y1) / 2:.1f} {b:.1f} {y1 - r.uniform(0, 1.6):.1f} "
        x += gap
    return d


# --- Limbs. Joint half-widths: elbow 4.4, knee 6. ---
UPPER_ARM = limb(30, [5.6, 6.2, 5.9, 5.0, 4.4], [5.6, 5.9, 5.4, 4.7, 4.4])
FOREARM = limb(30, [4.4, 5.1, 4.8, 3.9, 3.2], [4.4, 5.0, 4.5, 3.7, 3.2])
THIGH = limb(36, [7.2, 7.5, 7.2, 6.5, 6.0], [7.2, 7.6, 7.3, 6.6, 6.0])
SHIN = limb(36, [6.0, 6.8, 6.3, 4.6, 3.4], [6.0, 6.3, 5.6, 4.3, 3.4])
# Shorts: round over the hip (radius 7.8, the same as the seat, so they join), then straight
# cloth that ends in a curved, slightly uneven hem above the knee. No flare: it widened the hips.
HEM = [(39.6, 9.2), (40.5, 13.2), (40.8, 18.2), (40.4, 23), (39.2, 27)]
SHORTS = spline([(PAD, 10.2), (21, 9.9), (29, 9.6), (35, 9.3)] + HEM + [(34, 26.8), (27, 26.5), (20, 26.1), (PAD, 25.8),
                 (10.1, 24.75), (7.25, 21.9), (6.2, 18), (7.25, 14.1), (10.1, 11.25)], True)

bones = {
    "upper-arm": (30, [UPPER_ARM], lambda p: flat(UPPER_ARM, p["skin"]) + pen(p, "M23 22 C27 23.2 31 22.6 35 21")),
    "forearm": (30, [FOREARM], lambda p: flat(FOREARM, p["skin"]) + pen(p, "M19 15.4 C23 14.4 27 14.9 31 16.2")),
    "thigh": (36, [THIGH, SHORTS], lambda p: (
        flat(THIGH, p["skin"]) + flat(SHORTS, p["skin"])
        + pen(p, hatching(5, 18, 32, 12.4, 23.8, 4.6, 2.4), 1.15)
        + pen(p, spline(HEM), 1.7)
        + pen(p, "M38 10.6 C38.8 15.4 38.8 20.8 37.8 25.4", 0.9))),
    "shin": (36, [SHIN], lambda p: flat(SHIN, p["skin"]) + pen(p, "M20 22.6 C25 24 30 23 34.6 20.6")),
}

# --- Body, seen from behind. 64 x 72: base of the neck at (32,16), pelvis at (32,56). ---
# The back's shoulders are round, radius 5.6 at (19,20) and (45,20): the upper arm's own cap.
BACK = ("M28.6 4 C28.8 8 28.4 11.4 26.6 12.9 C23.8 14.4 20.8 14 18 14.5 C14.6 15.2 13 18 13.6 21.4 "
        "C14.2 26.4 17.2 30.4 18.4 35.4 C19.6 40.6 20 47 20.2 55 L43.8 55 C44 47 44.4 40.6 45.6 35.4 "
        "C46.8 30.4 49.8 26.4 50.4 21.4 C51 18 49.4 15.2 46 14.5 C43.2 14 40.2 14.4 37.4 12.9 "
        "C35.6 11.4 35.2 8 35.4 4 Z")
# The seat's corners are round, radius 7.8 at the hip joints (26.5,56) and (37.5,56), so the top
# of each leg of the shorts sits exactly inside it. It's barely wider than the waist.
SEAT = ("M20.2 47.6 C19.3 50.2 18.7 53 18.7 56 C18.7 60.3 22.2 63.8 26.5 63.8 C28.8 63.8 30.6 63.2 32 62 "
        "C33.4 63.2 35.2 63.8 37.5 63.8 C41.8 63.8 45.3 60.3 45.3 56 C45.3 53 44.7 50.2 43.8 47.6 "
        "C36 46.6 28 46.6 20.2 47.6 Z")
TANK = ("M26.4 13.4 C26.4 19.4 23.6 24.6 18.2 29.6 C19 33.2 19.6 37.6 19.8 42 C19.9 45.6 19.7 48.6 19.4 51.6 "
        "C23.4 53.4 28 53.9 32 53.8 C36.2 53.9 40.8 53.2 44.6 51.5 C44.3 48.6 44.1 45.6 44.2 42 "
        "C44.4 37.6 45 33.2 45.8 29.6 C40.4 24.6 37.6 19.4 37.6 13.4 C34.6 17.2 29.4 17.2 26.4 13.4 Z")


def back_fill(p):
    # Shoulder blades, half hidden by the straps.
    return flat(BACK, p["skin"]) + pen(p, "M18.4 22.4 C19.8 23.6 20.6 24.8 21 26.2 M45.6 22.4 C44.2 23.6 43.4 24.8 43 26.2", 1.1)


def seat_fill(p):
    return (flat(SEAT, p["skin"]) + pen(p, hatching(9, 22.4, 27, 55, 61.4, 4, 1.6), 1.15)
            + pen(p, hatching(4, 37, 41, 55, 61.4, 4, 1.6), 1.15)
            + pen(p, "M32 55.4 C31.6 57.6 32.3 59.8 32 61.8", 1.2))


def tank(p):
    return (outlined(p, TANK, p["shirt"])
            + pen(p, "M32 23.6 C31.5 30 32.5 36.4 31.9 43.4", 1.3, p["on_shirt"])
            + pen(p, "M27.4 25.4 C27 28.4 25.6 30.6 24 32.2 M36.6 25.4 C37 28.4 38.4 30.6 40 32.2", 1.2, p["on_shirt"])
            + pen(p, "M23.6 48.8 C25.2 49.6 26.8 50 28.6 50.2", 1, p["on_shirt"]))


def head(p):
    # 44 x 44, centre (22,22). Ears, then a mop of curls: uneven lobes, then one loose, looping
    # pen line through them. That scribble is where the whole app's look comes from.
    c, r = 22, random.Random(12)
    ears = "".join(outlined(p, f"M{x} 22.4 C{x + s * 3.4} 21 {x + s * 4} 28.6 {x + s * .6} 28.4 Z", p["skin"], 1.5)
                   for x, s in ((12.4, -1), (31.6, 1)))
    nape = outlined(p, "M15 24 C15.4 31 18 34.6 22 34.8 C26 34.6 28.6 31 29 24 Z", p["skin"], 1.6)
    lobes = []
    for a in range(150, 391, 24):
        rad = math.radians(a)
        lobes.append((c + 10.4 * math.cos(rad), 19.4 + 10 * math.sin(rad), 4.2 + r.uniform(-.5, .7)))
    for x, y in ((14.4, 27.4), (19.4, 29.4), (24.8, 29.2), (29.6, 27.2)):
        lobes.append((x, y, 3.3 + r.uniform(-.2, .4)))
    rim = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{p["hair"]}" stroke="{p["line"]}" stroke-width="2"/>'
                  for x, y, q in lobes)
    core = f'<ellipse cx="{c}" cy="20.4" rx="11.6" ry="10.6" fill="{p["hair"]}"/>'
    curls = ""
    for y, x0, x1, loops in ((14.6, 14.2, 29.8, 3), (20.6, 12.2, 31.8, 4), (26.2, 14.6, 29.4, 3)):
        steps = loops * 16
        pts = []
        for i in range(steps + 1):
            t, a = i / steps, 2 * math.pi * loops * i / steps
            pts.append((x0 + (x1 - x0) * t - 2.5 * math.sin(a), y + 2 * math.cos(a) + .5 * math.sin(t * 7)))
        curls += spline(pts) + " "
    return ears + nape + rim + core + pen(p, curls, 1, p["curl"])


def hand(p):
    # 22 x 24. A right hand over a hold, seen from behind: four rounded fingers, a thumb toward
    # the body. The wrist is open at the bottom, so the forearm's fill runs into it.
    palm = ("M7.4 22.6 C7.2 19.6 5.8 17.2 5.4 14.2 C5.1 11.4 5.2 8.8 5.7 6.6 C6.3 4.5 8.5 4.6 8.8 6.6 "
            "C9 3.4 12 3.2 12.2 6.2 C12.7 3.6 15.4 4 15.4 6.8 C16.2 5.2 18.4 5.9 18.2 8.2 "
            "C18.2 11.8 17.6 15 15.9 17.6 C15.1 19.2 14.8 20.8 14.8 22.6")
    thumb = "M5.8 16.2 C3.7 15.4 2.3 13.2 2.5 10.8 C2.9 9 5 9.4 5.3 11.4"
    return (outlined(p, palm, p["skin"], 1.6) + outlined(p, thumb, p["skin"], 1.6)
            + pen(p, "M8.8 6.8 C8.8 8.2 8.9 9.4 9 10.6 M12.2 6.6 C12.2 8 12.2 9.2 12.2 10.4 M15.3 7.2 C15.3 8.4 15.2 9.4 15 10.6", 1))


def shoe(p):
    # 30 x 20. A climbing shoe pointing right: heel cup, arched sole, downturned toe. Ankle (9,6).
    body = ("M4.8 3.8 C7.6 2.4 11 2.6 13.2 4.6 C16.6 7 22.4 8 26.4 11.8 C28.4 14 27.4 16.6 24.4 16.4 "
            "C19.8 15.6 15.2 14.4 11 15.4 C8.2 16 5.2 16.2 3.6 14.4 C2 11.4 2.6 6.4 4.8 3.8 Z")
    toe = "M19.4 14.8 C20.2 11.8 22.8 10.8 26 11.8 C28.2 13.8 27.4 16.4 24.4 16.2 Z"
    heel = "M3.4 13.6 C2.6 11 3 8.2 4 6.2 C5.4 9 5.8 12 5.6 15.4 C4.6 15.2 3.8 14.6 3.4 13.6 Z"
    return (outlined(p, body, p["shirt"], 1.7) + flat(toe, p["line"]) + flat(heel, p["line"])
            + pen(p, "M9 8 C11 8.8 13 9 15.2 8.6 M8.8 11.2 C11.2 11.8 13.8 11.8 16.4 11.2", 1.3, p["on_shirt"]))


def head_woman(p):
    # 44 x 44, centre (22,22). From behind: smooth hair pulled up into a high ponytail with a
    # blue tie, the tail falling down the back of the head. Same pen strokes as the curls, but
    # long and combed instead of looping.
    ears = "".join(outlined(p, f"M{x} 23 C{x + s * 3.2} 21.8 {x + s * 3.8} 28.6 {x + s * .6} 28.6 Z", p["skin"], 1.5)
                   for x, s in ((12.6, -1), (31.4, 1)))
    nape = outlined(p, "M15.4 24 C15.8 31 18.2 34.8 22 35 C25.8 34.8 28.2 31 28.6 24 Z", p["skin"], 1.6)
    cap = ("M10.6 21.8 C10 14.4 14.8 8.6 22 8.4 C29.2 8.6 34 14.4 33.4 21.8 "
           "C33 26.6 31 29.6 28.4 31 C24.4 32.4 19.6 32.4 15.6 31 C13 29.6 11 26.6 10.6 21.8 Z")
    # The tail: from the tie, a soft S down past the nape. Thick at the top, a point at the end.
    tail = ("M19.2 14.8 C16.8 19.4 16.8 24.8 18.6 29.6 C19.8 33.4 20.4 37.4 20.6 42.4 "
            "C23.4 39.4 26 35.4 26.8 30.6 C27.6 25.4 27.2 19.6 24.8 14.8 Z")
    combed = ("M13.2 22.4 C13.6 17.4 16.4 14.2 19.6 13.2 M30.8 22.4 C30.4 17.4 27.6 14.2 24.4 13.2 "
              "M15.6 27.4 C15.4 23.4 16 20 17.4 17.4 M28.4 27.4 C28.6 23.4 28 20 26.6 17.4")
    strands = "M21.6 19 C20.8 25 21.6 31 21.8 38.6 M24 19.4 C24.6 24.4 24.2 29.4 23.2 34"
    tie = outlined(p, "M18.4 13.6 C20.2 11.6 23.8 11.6 25.6 13.6 C25.8 15.2 25.4 16.6 24.6 17.6 C22.8 18.4 21.2 18.4 19.4 17.6 C18.6 16.6 18.2 15.2 18.4 13.6 Z", p["shirt"], 1.4)
    # The tail gets a light edge inside its ink one, so it reads against the dark hair too.
    tail_drawn = (f'<path d="{tail}" fill="{p["hair"]}" stroke="{p["line"]}" stroke-width="3.6" stroke-linejoin="round"/>'
                  f'<path d="{tail}" fill="{p["hair"]}" stroke="{p["curl"]}" stroke-width="1.1" stroke-linejoin="round"/>')
    return (ears + nape + outlined(p, cap, p["hair"], 2) + pen(p, combed, 1, p["curl"])
            + tail_drawn + pen(p, strands, 1, p["curl"]) + tie)


# The woman's top: a racerback tank. The straps run in from the neck and meet in a narrow panel
# between the shoulder blades, so more of the back shows than on the man's tank.
TANK_WOMAN = ("M27 13.4 C27.6 17.6 28.4 21.4 29.4 25.2 C27.6 28.6 24 31.4 19.6 33.4 "
              "C19.9 37 20 39.6 19.9 42 C19.9 45.6 19.7 48.6 19.4 51.6 "
              "C23.4 53.4 28 53.9 32 53.8 C36.2 53.9 40.8 53.2 44.6 51.5 C44.3 48.6 44.1 45.6 44.1 42 "
              "C44 39.6 44.1 37 44.4 33.4 C40 31.4 36.4 28.6 34.6 25.2 C35.6 21.4 36.4 17.6 37 13.4 "
              "C34.6 15.4 29.4 15.4 27 13.4 Z")


def tank_woman(p):
    return (outlined(p, TANK_WOMAN, p["shirt"])
            + pen(p, "M32 28.4 C31.5 33.4 32.5 38.4 31.9 44.4", 1.3, p["on_shirt"])
            + pen(p, "M23.6 48.8 C25.2 49.6 26.8 50 28.6 50.2", 1, p["on_shirt"]))


solids = {
    "back-ink": (64, 72, lambda p: ink(p, BACK)),
    "back-fill": (64, 72, back_fill),
    "seat-ink": (64, 72, lambda p: ink(p, SEAT)),
    "seat-fill": (64, 72, seat_fill),
    "tank": (64, 72, tank),
    "head": (44, 44, head),
    "hand": (22, 24, hand),
    "shoe": (30, 20, shoe),
}

if __name__ == "__main__":
    out = sys.argv[1]
    if len(sys.argv) > 2 and sys.argv[2] == "woman":
        solids["head"] = (44, 44, head_woman)
        solids["tank"] = (64, 72, tank_woman)
    for scheme, p in SCHEMES.items():
        os.makedirs(os.path.join(out, scheme), exist_ok=True)
        files = {name: (w, h, draw(p)) for name, (w, h, draw) in solids.items()}
        for name, (length, shapes, fill) in bones.items():
            w = length + PAD * 2
            files[f"{name}-ink"], files[f"{name}-fill"] = (w, H, ink(p, *shapes)), (w, H, fill(p))
        for name, (w, h, body) in files.items():
            with open(os.path.join(out, scheme, name + ".svg"), "w") as f:
                f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>\n')
