from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import math

# Colors
C_BG        = RGBColor(0x16, 0x21, 0x3E)   # dark blue bg
C_ACCENT    = RGBColor(0xE9, 0x45, 0x60)   # red accent
C_LIGHT     = RGBColor(0xA8, 0xD8, 0xEA)   # light blue
C_WHITE     = RGBColor(0xFF, 0xFF, 0xFF)
C_GRAY      = RGBColor(0xAA, 0xAA, 0xAA)
C_CARD      = RGBColor(0x0F, 0x34, 0x60)   # card bg
C_GREEN     = RGBColor(0x4A, 0xDE, 0x80)
C_YELLOW    = RGBColor(0xFA, 0xCC, 0x15)

prs = Presentation()
prs.slide_width  = Inches(13.33)
prs.slide_height = Inches(7.5)

blank_layout = prs.slide_layouts[6]  # completely blank

# ─────────────────────────────────────────────────────────────────────────────
# Helper functions
# ─────────────────────────────────────────────────────────────────────────────

def add_rect(slide, x, y, w, h, fill=None, line=None, line_w=None):
    shape = slide.shapes.add_shape(1, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.line.fill.background() if line is None else None
    if fill:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    else:
        shape.fill.background()
    if line:
        shape.line.color.rgb = line
        if line_w:
            shape.line.width = line_w
    else:
        shape.line.fill.background()
    return shape

def add_textbox(slide, text, x, y, w, h, size=14, bold=False, color=C_WHITE,
                align=PP_ALIGN.LEFT, wrap=True):
    txb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    txb.word_wrap = wrap
    tf = txb.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    return txb

def add_tag(slide, text, x, y):
    rect = add_rect(slide, x, y, len(text)*0.11 + 0.3, 0.28, fill=C_ACCENT)
    rect.line.fill.background()
    tf = rect.text_frame
    tf.word_wrap = False
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    run.text = text.upper()
    run.font.size = Pt(9)
    run.font.bold = True
    run.font.color.rgb = C_WHITE

def add_heading(slide, title, subtitle, tag_text):
    # Background
    add_rect(slide, 0, 0, 13.33, 7.5, fill=C_BG)
    add_tag(slide, tag_text, 0.5, 0.3)
    add_textbox(slide, title, 0.5, 0.7, 12, 0.8, size=32, bold=True, color=C_ACCENT)
    add_textbox(slide, subtitle, 0.5, 1.4, 12, 0.5, size=16, color=C_LIGHT)

def bullet_block(slide, title, bullets, x, y, w, h):
    add_textbox(slide, title.upper(), x, y, w, 0.3, size=10, bold=True,
                color=C_ACCENT)
    txb = slide.shapes.add_textbox(Inches(x), Inches(y+0.35), Inches(w), Inches(h))
    txb.word_wrap = True
    tf = txb.text_frame
    tf.word_wrap = True
    first = True
    for b in bullets:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()
        p.space_before = Pt(3)
        run = p.add_run()
        run.text = "▸  " + b
        run.font.size = Pt(12)
        run.font.color.rgb = C_GRAY

def card(slide, icon, title, lines, badge, x, y, w=3.8, h=3.2):
    add_rect(slide, x, y, w, h, fill=C_CARD)
    add_textbox(slide, icon,  x, y+0.15, w, 0.5, size=28, align=PP_ALIGN.CENTER)
    add_textbox(slide, title.upper(), x, y+0.7,  w, 0.3,  size=10, bold=True,
                color=C_LIGHT, align=PP_ALIGN.CENTER)
    body = "\n".join(lines)
    add_textbox(slide, body,  x, y+1.05, w, 1.4,  size=12, color=C_GRAY,
                align=PP_ALIGN.CENTER)
    # badge
    bw = len(badge)*0.10 + 0.3
    bx = x + (w - bw) / 2
    add_rect(slide, bx, y+h-0.42, bw, 0.28, fill=C_ACCENT)
    add_textbox(slide, badge, bx, y+h-0.44, bw, 0.28, size=9, bold=True,
                color=C_WHITE, align=PP_ALIGN.CENTER)


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 1 – Spielkonzept
# ─────────────────────────────────────────────────────────────────────────────
s1 = prs.slides.add_slide(blank_layout)
add_heading(s1, "Dungeon Crawler", "Touch-basiertes Top-Down Kampfspiel", "Laborprojekt 1 · MCI2")

# left column
bullet_block(s1, "Spielidee", [
    "Top-Down Dungeon Crawler im Casual-Stil",
    "Spieler erkundet Räume und bekämpft Monster",
    "Jedes Level endet mit einem Bosskampf",
    "Nach dem Boss: Upgrade wählen (Leben / Speed / Angriff)",
    "5 Level mit steigender Schwierigkeit",
], 0.5, 2.0, 5.8, 2.2)

bullet_block(s1, "Spielablauf", [
    "Räume über Türen verbunden",
    "Tür öffnet sich erst wenn alle Monster besiegt sind",
    "Neue Waffe ab Level 3: Bogen statt Schwert",
    "Spieler hat Lebensbalken – bei 0 = Game Over",
], 0.5, 4.5, 5.8, 2.0)

bullet_block(s1, "Technologie", [
    "HTML Canvas + TypeScript",
    "Lauffähig auf Chrome, Edge, Firefox",
    "Touch-optimiert für Mobilgeräte und Tablets",
], 0.5, 6.3, 5.8, 1.0)

# right column – level table
add_textbox(s1, "LEVEL-ÜBERSICHT", 7.1, 2.0, 5.7, 0.3, size=10, bold=True, color=C_ACCENT)

rows = [
    ("Level", "Neu eingeführt", True),
    ("1", "Grundmechaniken, Schwert, einfache Gegner", False),
    ("2", "Schnellere Gegner", False),
    ("3", "Bogen freigeschaltet", False),
    ("4", "Gegner mit mehr HP", False),
    ("5", "Finaler Boss + Endscreen", False),
]
for i, (l, r, header) in enumerate(rows):
    row_y = 2.4 + i * 0.42
    bg = C_ACCENT if header else (C_CARD if i % 2 == 0 else RGBColor(0x12, 0x28, 0x4a))
    add_rect(s1, 7.1, row_y, 1.1, 0.38, fill=bg)
    add_rect(s1, 8.2, row_y, 4.6, 0.38, fill=bg)
    tc = C_WHITE if header else C_GRAY
    add_textbox(s1, l, 7.15, row_y+0.02, 1.0, 0.34, size=11, bold=header, color=tc, align=PP_ALIGN.CENTER)
    add_textbox(s1, r, 8.3,  row_y+0.02, 4.4, 0.34, size=11, bold=header, color=tc)

add_textbox(s1, "1 / 4", 12.8, 7.2, 0.5, 0.25, size=10, color=RGBColor(0x55,0x55,0x55))


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 2 – Visuelle Elemente
# ─────────────────────────────────────────────────────────────────────────────
s2 = prs.slides.add_slide(blank_layout)
add_heading(s2, "Visuelle Elemente", "Skizze der Spieloberfläche und UI-Komponenten", "Spieloberfläche")

# ── Sketch area (left) using shapes ──
sx, sy, sw, sh = 0.5, 2.0, 6.0, 4.8

# sketch bg
add_rect(s2, sx, sy, sw, sh, fill=C_CARD)

# room walls
add_rect(s2, sx+0.1, sy+0.1, sw-0.2, sh-0.5, fill=None, line=RGBColor(0x47,0x55,0x69), line_w=Pt(4))

# HP bar bg
add_rect(s2, sx+0.2, sy+0.2, 1.8, 0.22, fill=RGBColor(0x1e,0x29,0x3b))
add_rect(s2, sx+0.2, sy+0.2, 1.2, 0.22, fill=C_GREEN)
add_textbox(s2, "HP", sx+0.25, sy+0.2, 0.4, 0.22, size=9, color=C_WHITE)

# Level indicator
add_textbox(s2, "Level 3", sx+sw-1.1, sy+0.2, 0.9, 0.22, size=10, bold=True, color=C_YELLOW)

# Door (top center)
door_x = sx + sw/2 - 0.25
add_rect(s2, door_x, sy+0.08, 0.5, 0.12, fill=RGBColor(0x33,0x41,0x55))

# Player (circle via shape)
from pptx.util import Pt as UPt
px_i, py_i = sx + sw/2 - 0.2, sy + sh/2 - 0.6
player = s2.shapes.add_shape(9, Inches(px_i), Inches(py_i), Inches(0.4), Inches(0.4))
player.fill.solid(); player.fill.fore_color.rgb = RGBColor(0xa7,0x8b,0xfa)
player.line.fill.background()

# Direction arrow
arr = s2.shapes.add_shape(1, Inches(px_i+0.38), Inches(py_i+0.05), Inches(0.35), Inches(0.04))
arr.fill.solid(); arr.fill.fore_color.rgb = C_WHITE
arr.line.fill.background()

# Enemies
for ex, ey in [(sx+1.2, sy+1.2), (sx+3.8, sy+1.5), (sx+4.5, sy+2.8)]:
    e = s2.shapes.add_shape(9, Inches(ex), Inches(ey), Inches(0.3), Inches(0.3))
    e.fill.solid(); e.fill.fore_color.rgb = RGBColor(0xf8,0x71,0x71)
    e.line.fill.background()

# Joystick (bottom left of sketch)
js = s2.shapes.add_shape(9, Inches(sx+0.3), Inches(sy+sh-0.75), Inches(0.7), Inches(0.7))
js.fill.solid(); js.fill.fore_color.rgb = RGBColor(0x20,0x40,0x70)
js.line.color.rgb = RGBColor(0x60,0xa5,0xfa)
js.line.width = Pt(1.5)

jsn = s2.shapes.add_shape(9, Inches(sx+0.48), Inches(sy+sh-0.62), Inches(0.34), Inches(0.34))
jsn.fill.solid(); jsn.fill.fore_color.rgb = RGBColor(0x60,0xa5,0xfa)
jsn.line.fill.background()

# Attack button (bottom right of sketch)
ab = s2.shapes.add_shape(9, Inches(sx+sw-1.0), Inches(sy+sh-0.75), Inches(0.7), Inches(0.7))
ab.fill.solid(); ab.fill.fore_color.rgb = RGBColor(0x40,0x15,0x20)
ab.line.color.rgb = RGBColor(0xf8,0x71,0x71)
ab.line.width = Pt(1.5)
add_textbox(s2, "⚔", sx+sw-0.88, sy+sh-0.72, 0.45, 0.45, size=16, align=PP_ALIGN.CENTER)

# ── Legend (right) ──
add_textbox(s2, "UI-ELEMENTE", 6.8, 2.0, 6.0, 0.3, size=10, bold=True, color=C_ACCENT)
ui_items = [
    ("■", C_GREEN,  "Lebensbalken – oben links"),
    ("■", C_YELLOW, "Level-Anzeige – oben rechts"),
    ("○", RGBColor(0x60,0xa5,0xfa), "Virtueller Joystick – unten links"),
    ("○", RGBColor(0xf8,0x71,0x71), "Angriffs-Button – unten rechts"),
]
for i, (sym, col, txt) in enumerate(ui_items):
    iy = 2.4 + i*0.38
    add_textbox(s2, sym, 6.8, iy, 0.3, 0.35, size=14, color=col)
    add_textbox(s2, txt, 7.15, iy+0.03, 5.5, 0.32, size=12, color=C_GRAY)

add_textbox(s2, "SPIELELEMENTE", 6.8, 4.0, 6.0, 0.3, size=10, bold=True, color=C_ACCENT)
game_items = [
    ("●", RGBColor(0xa7,0x8b,0xfa), "Spieler – Kreis mit Richtungspfeil"),
    ("●", RGBColor(0xf8,0x71,0x71), "Gegner – rote Kreise, verschiedene Größen"),
    ("●", RGBColor(0xfb,0x92,0x3c), "Boss – großer oranger Kreis"),
    ("→", RGBColor(0xfb,0xbf,0x24), "Projektil – kleiner gelber Kreis (Pfeil)"),
    ("■", RGBColor(0x47,0x55,0x69), "Wände – graue Rechtecke"),
    ("✦", RGBColor(0x22,0xd3,0xee), "Upgrade-Item – erscheint nach Bosskampf"),
]
for i, (sym, col, txt) in enumerate(game_items):
    iy = 4.4 + i*0.38
    add_textbox(s2, sym, 6.8, iy, 0.3, 0.35, size=14, color=col)
    add_textbox(s2, txt, 7.15, iy+0.03, 5.5, 0.32, size=12, color=C_GRAY)

add_textbox(s2, "2 / 4", 12.8, 7.2, 0.5, 0.25, size=10, color=RGBColor(0x55,0x55,0x55))


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 3 – Interaktionskonzept Übersicht
# ─────────────────────────────────────────────────────────────────────────────
s3 = prs.slides.add_slide(blank_layout)
add_heading(s3, "3 Touch-Interaktionen", "Spielsteuerung im Überblick", "Interaktionskonzept")

card(s3, "🕹️", "Joystick – Bewegen",
     ["1-Finger Drag (linke Bildschirmhälfte)",
      "Spieler bewegt sich zur Zielrichtung",
      "Charakter rotiert zur Bewegungsrichtung"],
     "Rotation + Translation", 0.4, 2.1)

card(s3, "👆", "Tap – Angriff",
     ["Tap auf rechter Bildschirmhälfte",
      "Schwert: Nahkampf-Hieb in Blickrichtung",
      "Bogen: Pfeil wird abgeschossen"],
     "Tap", 4.77, 2.1)

card(s3, "🤏", "Pinch – Zoom",
     ["2-Finger Pinch auf dem Canvas",
      "Finger auseinander = herauszoomen",
      "Finger zusammen = hineinzoomen"],
     "2-Finger Pinch", 9.13, 2.1)

# Requirements check
add_textbox(s3, "ANFORDERUNGSERFÜLLUNG", 0.4, 5.55, 12.5, 0.3, size=10, bold=True, color=C_ACCENT)
checks = [
    "✓  3 Interaktionen",
    "✓  1× Rotation  (Joystick → Charakter dreht sich zur Bewegungsrichtung)",
    "✓  1× Zwei-Finger Interaktion  (Pinch-Zoom)",
    "✓  Touch-Events auf HTML Canvas",
]
for i, ch in enumerate(checks):
    add_textbox(s3, ch, 0.4 + i*3.2, 5.9, 3.1, 0.4, size=11, color=C_GREEN)

add_textbox(s3, "3 / 4", 12.8, 7.2, 0.5, 0.25, size=10, color=RGBColor(0x55,0x55,0x55))


# ─────────────────────────────────────────────────────────────────────────────
# SLIDE 4 – Interaktions-Skizzen
# ─────────────────────────────────────────────────────────────────────────────
s4 = prs.slides.add_slide(blank_layout)
add_heading(s4, "Interaktions-Skizzen", "Gesten und technische Umsetzung im Detail", "Interaktionskonzept")

# ── 3 sketch boxes ──
sketch_positions = [0.3, 4.57, 8.83]
sketch_labels    = ["Joystick – 1 Finger", "Tap – Angriff", "2-Finger Pinch – Zoom"]
sketch_w, sketch_h = 3.9, 3.5

for xi, (sx2, lbl) in enumerate(zip(sketch_positions, sketch_labels)):
    add_rect(s4, sx2, 2.0, sketch_w, sketch_h, fill=C_CARD)
    add_textbox(s4, lbl, sx2, 5.6, sketch_w, 0.35, size=11, color=C_GRAY, align=PP_ALIGN.CENTER)

# --- Joystick sketch (box 0) ---
bx0 = sketch_positions[0]
# base circle
jb = s4.shapes.add_shape(9, Inches(bx0+0.5), Inches(2.6), Inches(1.3), Inches(1.3))
jb.fill.solid(); jb.fill.fore_color.rgb = RGBColor(0x1a,0x35,0x5a)
jb.line.color.rgb = RGBColor(0x60,0xa5,0xfa); jb.line.width = Pt(2)
# knob
jk = s4.shapes.add_shape(9, Inches(bx0+1.0), Inches(2.75), Inches(0.6), Inches(0.6))
jk.fill.solid(); jk.fill.fore_color.rgb = RGBColor(0x60,0xa5,0xfa)
jk.line.fill.background()
# finger
fi = s4.shapes.add_shape(9, Inches(bx0+1.05), Inches(2.35), Inches(0.45), Inches(0.55))
fi.fill.solid(); fi.fill.fore_color.rgb = RGBColor(0xfd,0xe6,0x8a)
fi.line.fill.background()
# player circle
pc = s4.shapes.add_shape(9, Inches(bx0+2.4), Inches(2.8), Inches(0.7), Inches(0.7))
pc.fill.solid(); pc.fill.fore_color.rgb = RGBColor(0xa7,0x8b,0xfa)
pc.line.fill.background()
# rotation arc label
add_textbox(s4, "↻ rotiert", bx0+2.2, 3.55, 1.2, 0.35, size=11, color=C_ACCENT, align=PP_ALIGN.CENTER)
add_textbox(s4, "zur Richtung", bx0+2.1, 3.85, 1.4, 0.3, size=10, color=C_GRAY, align=PP_ALIGN.CENTER)

# --- Tap sketch (box 1) ---
bx1 = sketch_positions[1]
# player
tp = s4.shapes.add_shape(9, Inches(bx1+0.5), Inches(2.9), Inches(0.65), Inches(0.65))
tp.fill.solid(); tp.fill.fore_color.rgb = RGBColor(0xa7,0x8b,0xfa)
tp.line.fill.background()
# enemy
en = s4.shapes.add_shape(9, Inches(bx1+2.7), Inches(2.5), Inches(0.5), Inches(0.5))
en.fill.solid(); en.fill.fore_color.rgb = RGBColor(0xf8,0x71,0x71)
en.line.fill.background()
# attack line
al = s4.shapes.add_shape(1, Inches(bx1+1.15), Inches(3.05), Inches(1.55), Inches(0.05))
al.fill.solid(); al.fill.fore_color.rgb = RGBColor(0xfa,0xcc,0x15)
al.line.fill.background()
# finger + rings
add_textbox(s4, "👆", bx1+1.6, 3.7, 0.6, 0.5, size=22, align=PP_ALIGN.CENTER)
for r_size in [0.35, 0.55, 0.75]:
    rr = s4.shapes.add_shape(9, Inches(bx1+1.75-r_size/2), Inches(3.88-r_size/2), Inches(r_size), Inches(r_size))
    rr.fill.background()
    rr.line.color.rgb = C_ACCENT; rr.line.width = Pt(1)

# --- Pinch sketch (box 2) ---
bx2 = sketch_positions[2]
# finger 1 (top-left)
f1 = s4.shapes.add_shape(9, Inches(bx2+0.6), Inches(2.3), Inches(0.4), Inches(0.55))
f1.fill.solid(); f1.fill.fore_color.rgb = RGBColor(0xfd,0xe6,0x8a)
f1.line.fill.background()
# finger 2 (bottom-right)
f2 = s4.shapes.add_shape(9, Inches(bx2+2.8), Inches(4.2), Inches(0.4), Inches(0.55))
f2.fill.solid(); f2.fill.fore_color.rgb = RGBColor(0xfd,0xe6,0x8a)
f2.line.fill.background()
# arrows (lines showing spreading)
arrow1 = s4.shapes.add_shape(1, Inches(bx2+0.5), Inches(2.6), Inches(1.2), Inches(0.06))
arrow1.fill.solid(); arrow1.fill.fore_color.rgb = RGBColor(0x22,0xd3,0xee)
arrow1.line.fill.background()
arrow2 = s4.shapes.add_shape(1, Inches(bx2+2.2), Inches(4.2), Inches(1.2), Inches(0.06))
arrow2.fill.solid(); arrow2.fill.fore_color.rgb = RGBColor(0x22,0xd3,0xee)
arrow2.line.fill.background()
add_textbox(s4, "↔", bx2+1.65, 3.1, 0.7, 0.5, size=24, color=RGBColor(0x22,0xd3,0xee), align=PP_ALIGN.CENTER)
add_textbox(s4, "auseinander = Zoom out\nzusammen = Zoom in", bx2+0.3, 4.9, 3.3, 0.55, size=11, color=C_GRAY, align=PP_ALIGN.CENTER)

# Technical notes
add_textbox(s4, "TECHNISCHE UMSETZUNG", 0.4, 5.85, 12.5, 0.3, size=10, bold=True, color=C_ACCENT)
tech = [
    "touchstart / touchmove / touchend Events",
    "Touch-ID Tracking für Mehrfinger-Gesten",
    "Joystick-Winkel via Math.atan2(dy, dx)",
    "Pinch-Distanz via Math.hypot(dx, dy)",
]
for i, t in enumerate(tech):
    add_textbox(s4, "▸  " + t, 0.4 + i*3.22, 6.2, 3.1, 0.4, size=11, color=C_GRAY)

add_textbox(s4, "4 / 4", 12.8, 7.2, 0.5, 0.25, size=10, color=RGBColor(0x55,0x55,0x55))


# ─────────────────────────────────────────────────────────────────────────────
prs.save("c:/Users/Samir/projects/MCI2/Touchspiel_Konzept.pptx")
print("Done!")
