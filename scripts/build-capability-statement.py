#!/usr/bin/env python3
"""Build public/apex-innovate-capability-statement.pdf from the shared company data.

Single source of truth: src/data/config.ts (company positioning, services, approach, corporate
details, contact links). Re-run after changing that file:

    python3 scripts/build-capability-statement.py

Requires: node + esbuild (devDependency) to read the TypeScript data, and Python reportlab.
"""
import json
import os
import subprocess
import tempfile

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "apex-innovate-capability-statement.pdf")

INK, MUTED, LINE, COPPER, BRAND, PAPER = (HexColor(c) for c in ("#232622", "#50544e", "#d9dbd5", "#9c5a35", "#c88760", "#f8f8f5"))


def load_data():
    """Bundle config.ts with esbuild and print its exports as JSON."""
    with tempfile.TemporaryDirectory() as tmp:
        bundle = os.path.join(tmp, "config.cjs")
        subprocess.run(
            ["npx", "esbuild", "src/data/config.ts", "--bundle", "--format=cjs", "--platform=node", f"--outfile={bundle}", "--log-level=error"],
            cwd=ROOT, check=True,
        )
        out = subprocess.run(["node", "-e", f"process.stdout.write(JSON.stringify(require({json.dumps(bundle)})))"], check=True, capture_output=True, text=True)
        return json.loads(out.stdout)


def register_fonts():
    candidates = {
        "Body": ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"],
        "Bold": ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    }
    for name, paths in candidates.items():
        for path in paths:
            if os.path.exists(path):
                pdfmetrics.registerFont(TTFont(name, path))
                break
        else:
            raise SystemExit(f"Font for {name} not found")


def wrap(c, text, font, size, width):
    words, lines, line = text.split(), [], ""
    for w in words:
        trial = (line + " " + w).strip()
        if c.stringWidth(trial, font, size) <= width:
            line = trial
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def build(data):
    register_fonts()
    W, H = A4
    M = 16 * mm
    c = canvas.Canvas(OUT, pagesize=A4)
    c.setTitle("Apex Innovate FZE LLC — Capability Statement")
    c.setAuthor("Apex Innovate FZE LLC")
    c.setSubject("Company details and services")

    c.setFillColor(PAPER)
    c.rect(0, 0, W, H, stroke=0, fill=1)

    # Header
    y = H - M
    c.setFillColor(INK)
    c.setFont("Bold", 15)
    c.drawString(M, y - 4, "</")
    x = M + c.stringWidth("</", "Bold", 15)
    c.setFillColor(BRAND)
    c.drawString(x, y - 4, "ai")
    x += c.stringWidth("ai", "Bold", 15)
    c.setFillColor(INK)
    c.drawString(x, y - 4, ">  apex innovate")
    c.setFont("Bold", 8)
    c.setFillColor(COPPER)
    c.drawRightString(W - M, y - 2, "CAPABILITY STATEMENT")
    y -= 16
    c.setStrokeColor(LINE)
    c.line(M, y, W - M, y)

    pos = data["companyPositioning"]
    y -= 24
    c.setFillColor(INK)
    c.setFont("Bold", 20)
    c.drawString(M, y, "Apex Innovate FZE LLC")
    y -= 15
    c.setFont("Body", 10)
    c.setFillColor(MUTED)
    for line in wrap(c, pos["description"] + " " + pos["heroSubtitle"], "Body", 10, W - 2 * M):
        c.drawString(M, y, line)
        y -= 13

    # Company details (two columns)
    det, cfg = data["corporateDetails"], data["companyConfig"]
    rows = [
        ("Jurisdiction", det["authority"] + ", Ajman, UAE"),
        ("Registration no.", det["registrationNumber"]),
        ("Registered since", det["registrationDate"]),
        ("Registered office", det["address"]),
        ("Email", data["companyEmail"]),
        ("WhatsApp", "UAE +971 58 674 9577  ·  Lebanon +961 76 713 497"),
        ("Website", data["siteConfig"]["url"].replace("https://", "")),
    ]
    y -= 10
    c.setFillColor(HexColor("#eff0eb"))
    box_h = 16 + len(rows) * 13.5
    c.rect(M, y - box_h, W - 2 * M, box_h, stroke=0, fill=1)
    ty = y - 14
    for k, v in rows:
        c.setFont("Bold", 7)
        c.setFillColor(MUTED)
        c.drawString(M + 10, ty, k.upper())
        c.setFont("Body", 9)
        c.setFillColor(INK)
        c.drawString(M + 42 * mm, ty, v)
        ty -= 13.5
    y -= box_h + 18

    # Services
    c.setFont("Bold", 12)
    c.setFillColor(INK)
    c.drawString(M, y, "Services")
    y -= 6
    c.line(M, y, W - M, y)
    y -= 14
    colw = (W - 2 * M - 8 * mm) / 2
    cols = [M, M + colw + 8 * mm]
    services = data["capabilities"]
    col_y = [y, y]
    for i, (name, detail, items) in enumerate(services):
        col = 0 if i < (len(services) + 1) // 2 else 1
        cy = col_y[col]
        x = cols[col]
        c.setFont("Bold", 7.5)
        c.setFillColor(COPPER)
        c.drawString(x, cy, f"0{i + 1}")
        c.setFont("Bold", 9.5)
        c.setFillColor(INK)
        c.drawString(x + 14, cy, name)
        cy -= 12
        c.setFont("Body", 8)
        c.setFillColor(MUTED)
        for line in wrap(c, detail, "Body", 8, colw):
            c.drawString(x, cy, line)
            cy -= 10
        cy -= 2
        c.setFillColor(INK)
        for item in items:
            for j, line in enumerate(wrap(c, item, "Body", 8, colw - 9)):
                if j == 0:
                    c.setFillColor(COPPER)
                    c.drawString(x, cy, "–")
                    c.setFillColor(INK)
                c.drawString(x + 9, cy, line)
                cy -= 10
        col_y[col] = cy - 10
    y = min(col_y) - 4

    # Approach
    c.setFont("Bold", 12)
    c.setFillColor(INK)
    c.drawString(M, y, "Approach")
    y -= 6
    c.line(M, y, W - M, y)
    y -= 14
    stepw = (W - 2 * M - 3 * 6 * mm) / 4
    low = y
    for i, (name, detail) in enumerate(data["approach"]):
        x = M + i * (stepw + 6 * mm)
        c.setFont("Bold", 9)
        c.setFillColor(COPPER)
        c.drawString(x, y, f"0{i + 1}  ")
        c.setFillColor(INK)
        c.drawString(x + 16, y, name)
        ty = y - 11
        c.setFont("Body", 7.5)
        c.setFillColor(MUTED)
        for line in wrap(c, detail, "Body", 7.5, stepw):
            c.drawString(x, ty, line)
            ty -= 9.5
        low = min(low, ty)

    # Footer
    c.setStrokeColor(LINE)
    c.line(M, M + 10, W - M, M + 10)
    c.setFont("Body", 7)
    c.setFillColor(MUTED)
    c.drawString(M, M, "Apex Innovate FZE LLC · " + det["authority"] + " · Registration " + det["registrationNumber"])
    c.drawRightString(W - M, M, data["siteConfig"]["url"].replace("https://", ""))
    if low < M + 24:
        raise SystemExit("Content overflows the page; shorten copy or reduce sizes")
    c.showPage()
    c.save()
    print("Wrote", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    build(load_data())
