import os
import math
from PIL import Image, ImageDraw, ImageFilter

def draw_civicfix_logo(size, is_maskable=False):
    # Create RGBA canvas
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = size / 2.0, size / 2.0
    
    # Background
    if is_maskable:
        # Full bleed solid/gradient background for maskable icons
        for y in range(size):
            factor = y / float(size)
            r = int(7 + (16 - 7) * (1 - factor))
            g = int(13 + (28 - 13) * (1 - factor))
            b = int(28 + (56 - 28) * (1 - factor))
            draw.line([(0, y), (size, y)], fill=(r, g, b, 255))
        scale = 0.68  # 68% size to safely fit inside 80% Android maskable circular crop
    else:
        # Rounded squircle background for standard icons
        corner_r = int(size * 0.22)
        bg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        bg_draw = ImageDraw.Draw(bg)
        bg_draw.rounded_rectangle(
            [(0, 0), (size - 1, size - 1)],
            radius=corner_r,
            fill=(7, 13, 28, 255),
            outline=(34, 211, 238, 80),
            width=max(1, int(size * 0.015))
        )
        img.paste(bg, (0, 0), bg)
        scale = 0.82

    # Draw glow ring behind shield
    ring_r = int(size * 0.38 * scale)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse(
        [(cx - ring_r, cy - ring_r), (cx + ring_r, cy + ring_r)],
        fill=(6, 182, 212, 40)
    )
    glow = glow.filter(ImageFilter.GaussianBlur(radius=int(size * 0.05)))
    img.paste(glow, (0, 0), glow)

    # Shield dimensions mapped from 48x48 viewport:
    # 48x48 viewport coordinates:
    # Top peak: (24, 3)
    # Top right: (42, 10)
    # Right mid: (42, 23.2)
    # Bottom peak: (24, 45)
    # Left mid: (6, 23.2)
    # Top left: (6, 10)
    
    view_w, view_h = 48.0, 48.0
    s_factor = (size * scale) / view_w
    offset_x = cx - (view_w / 2.0) * s_factor
    offset_y = cy - (view_h / 2.0) * s_factor

    def pt(vx, vy):
        return (offset_x + vx * s_factor, offset_y + vy * s_factor)

    shield_pts = [
        pt(24, 3),
        pt(42, 10),
        pt(42, 23.2),
        pt(34.4, 34.7),
        pt(24, 45),
        pt(13.6, 34.7),
        pt(6, 23.2),
        pt(6, 10),
    ]

    # Draw Shield with Gradient Fill
    shield_mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(shield_mask)
    mask_draw.polygon(shield_pts, fill=255)

    shield_grad = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shield_grad)
    for y in range(size):
        factor = max(0.0, min(1.0, (y - offset_y) / (45 * s_factor)))
        # Gradient: #3B82F6 (59, 130, 246) -> #06B6D4 (6, 182, 212) -> #8B5CF6 (139, 92, 246)
        if factor < 0.5:
            t = factor / 0.5
            r = int(59 + (6 - 59) * t)
            g = int(130 + (182 - 130) * t)
            b = int(246 + (212 - 246) * t)
        else:
            t = (factor - 0.5) / 0.5
            r = int(6 + (139 - 6) * t)
            g = int(182 + (92 - 182) * t)
            b = int(212 + (246 - 212) * t)
        s_draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    img.paste(shield_grad, (0, 0), shield_mask)

    # Shield border outline
    draw.polygon(shield_pts, outline=(255, 255, 255, 160), width=max(1, int(size * 0.008)))

    # City Skyline Buildings inside shield
    # rect 1: x=12.5, y=23, w=5, h=12, rx=1.2
    # rect 2: x=19.5, y=17, w=6.5, h=18, rx=1.4
    # rect 3: x=28, y=25.5, w=5, h=9.5, rx=1.2
    buildings = [
        (12.5, 23.0, 5.0, 12.0, 1.2),
        (19.5, 17.0, 6.5, 18.0, 1.4),
        (28.0, 25.5, 5.0, 9.5, 1.2),
    ]
    for bx, by, bw, bh, br in buildings:
        p1 = pt(bx, by)
        p2 = pt(bx + bw, by + bh)
        draw.rounded_rectangle([p1, p2], radius=max(1, int(br * s_factor)), fill=(255, 255, 255, 240))

    # Windows on Center Tower
    windows = [
        (21.2, 20.0, 1.5, 1.5),
        (24.4, 20.0, 1.5, 1.5),
        (21.2, 23.5, 1.5, 1.5),
        (24.4, 23.5, 1.5, 1.5),
        (13.8, 26.0, 1.4, 1.4),
        (29.3, 28.0, 1.4, 1.4),
    ]
    for wx, wy, ww, wh in windows:
        p1 = pt(wx, wy)
        p2 = pt(wx + ww, wy + wh)
        draw.rectangle([p1, p2], fill=(15, 118, 110, 220))

    # Verified Tick Circle
    # circle cx=34.5, cy=34, r=8
    tick_cx, tick_cy = pt(34.5, 34.0)
    tick_r = 7.5 * s_factor
    draw.ellipse(
        [(tick_cx - tick_r, tick_cy - tick_r), (tick_cx + tick_r, tick_cy + tick_r)],
        fill=(255, 255, 255, 255),
        outline=(6, 182, 212, 180),
        width=max(1, int(size * 0.008))
    )

    # Checkmark Path: (30.8, 34) -> (33.3, 36.6) -> (37.9, 31.4)
    chk_p1 = pt(30.8, 34.0)
    chk_p2 = pt(33.3, 36.6)
    chk_p3 = pt(37.9, 31.4)
    line_w = max(2, int(2.6 * s_factor))
    draw.line([chk_p1, chk_p2], fill=(37, 99, 235, 255), width=line_w)
    draw.line([chk_p2, chk_p3], fill=(37, 99, 235, 255), width=line_w)

    return img

def main():
    out_dir = os.path.join("frontend", "public", "icons")
    os.makedirs(out_dir, exist_ok=True)

    configs = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-192.png", 192, True),
        ("icon-maskable-512.png", 512, True),
        ("apple-touch-icon.png", 180, False),
        ("favicon-32x32.png", 32, False),
        ("badge-72.png", 72, True),
    ]

    for fname, size, is_maskable in configs:
        img = draw_civicfix_logo(size, is_maskable)
        dest = os.path.join(out_dir, fname)
        img.save(dest, "PNG", optimize=True)
        print(f"Generated {dest} ({size}x{size}, maskable={is_maskable})")

    # Also save apple-touch-icon in public root for iOS fallback
    img_apple = draw_civicfix_logo(180, False)
    img_apple.save(os.path.join("frontend", "public", "apple-touch-icon.png"), "PNG", optimize=True)
    print("Generated frontend/public/apple-touch-icon.png")

if __name__ == "__main__":
    main()
