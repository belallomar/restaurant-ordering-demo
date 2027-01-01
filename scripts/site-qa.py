#!/usr/bin/env python3
"""Site QA for the Mouslim storefront (design-rules + site-qa checklist).

Runs against a locally served production build. Captures responsive
screenshots into git-ignored ``site-qa-output/`` and reports on overflow,
touch targets, typography, contrast, headings, images, keyboard/focus,
mobile navigation, reduced motion, no-JS rendering and SEO metadata.

    python scripts/site-qa.py --base-url http://127.0.0.1:3200
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site-qa-output"

ROUTES = ["/", "/menu", "/menu/chicken-witch", "/about", "/menu/original", "/cart", "/login"]
VIEWPORTS = {"mobile": (390, 844), "tablet": (768, 1024), "desktop": (1440, 1000)}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:3100")
    return parser.parse_args()


JS_HELPERS = r"""
() => {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none") return false;
    if (parseFloat(s.opacity) < 0.05) return false;
    if (el.closest(".sr-only")) return false;
    return true;
  };
  const describe = (el) => {
    let out = el.tagName.toLowerCase();
    if (el.id) out += "#" + el.id;
    const cls = (el.getAttribute("class") || "").trim().split(/\s+/).slice(0, 4).join(".");
    if (cls) out += "." + cls;
    const text = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (text) out += ` "${text}"`;
    return out;
  };

  const overflow = {
    doc: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    body: document.body.scrollWidth,
    offenders: [],
  };
  if (overflow.doc > overflow.client + 1) {
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (!visible(el)) continue;
      if (r.right > overflow.client + 1 || r.left < -1) {
        const s = getComputedStyle(el);
        if (s.position === "fixed") continue;
        overflow.offenders.push({ el: describe(el), left: Math.round(r.left), right: Math.round(r.right) });
        if (overflow.offenders.length >= 8) break;
      }
    }
  }

  const smallTargets = [];
  for (const el of document.querySelectorAll("a[href], button, input, select, textarea, [role=button], summary")) {
    if (!visible(el)) continue;
    if (el.matches("input[type=radio], input[type=checkbox]") && el.classList.contains("sr-only")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) {
      smallTargets.push({ el: describe(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
  }

  const tinyText = [];
  const smallBody = [];
  for (const el of document.querySelectorAll("p, li, a, span, button, label, dt, dd, figcaption, input, textarea")) {
    if (!visible(el)) continue;
    const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (own.length < 2) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 12) tinyText.push({ el: describe(el), px: Math.round(size * 10) / 10 });
    // Prose paragraphs (longer than short meta labels) must be >= 16px.
    if (el.matches("p") && own.length > 80 && size < 16) smallBody.push({ el: describe(el), px: Math.round(size * 10) / 10 });
  }

  const missingAlt = Array.from(document.querySelectorAll("img")).filter((img) => !img.hasAttribute("alt")).length;
  const imgCount = document.querySelectorAll("img").length;

  const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"))
    .filter(visible)
    .map((h) => ({ level: Number(h.tagName[1]), text: (h.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50) }));
  let skipped = [];
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) {
      skipped.push(`${headings[i - 1].level}->${headings[i].level} at "${headings[i].text}"`);
    }
  }
  const h1Count = headings.filter((h) => h.level === 1).length;
  const naturalOrder = (() => {
    // Check that visual top-to-bottom order of headings matches DOM order roughly.
    const els = Array.from(document.querySelectorAll("h1,h2,h3")).filter(visible);
    const rects = els.map((e) => e.getBoundingClientRect().top + window.scrollY);
    // Product cards in the same grid row can differ slightly in title top;
    // only a large backward jump indicates a real visual/CSS reorder.
    for (let i = 1; i < rects.length; i++) if (rects[i] < rects[i - 1] - 120) return false;
    return true;
  })();

  // Contrast sampling for visible text elements with a resolvable solid background.
  const parse = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const blend = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const bgFor = (el) => {
    let node = el;
    let acc = null;
    let hasImage = false;
    while (node && node !== document.documentElement) {
      const s = getComputedStyle(node);
      if (s.backgroundImage && s.backgroundImage !== "none") hasImage = true;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) {
        acc = acc ? blend(acc, c) : c;
        if (acc.a >= 0.999) break;
      }
      node = node.parentElement;
    }
    if (!acc) return { color: { r: 255, g: 255, b: 255, a: 1 }, hasImage };
    if (acc.a < 0.999) acc = blend(acc, { r: 255, g: 248, b: 236, a: 1 });
    return { color: acc, hasImage };
  };
  const contrastIssues = [];
  let contrastChecked = 0;
  for (const el of document.querySelectorAll("p, li, a, span, button, label, h1, h2, h3, h4, dt, dd, figcaption, small, strong")) {
    if (!visible(el)) continue;
    const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!own.length) continue;
    const bg = bgFor(el);
    if (bg.hasImage) continue;
    const fgRaw = parse(getComputedStyle(el).color);
    if (!fgRaw) continue;
    const fg = fgRaw.a < 1 ? blend(fgRaw, bg.color) : fgRaw;
    const cr = ratio(fg, bg.color);
    const size = parseFloat(getComputedStyle(el).fontSize);
    const weight = Number(getComputedStyle(el).fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const min = large ? 3 : 4.5;
    contrastChecked++;
    if (cr < min) {
      contrastIssues.push({ el: describe(el), ratio: Math.round(cr * 100) / 100, min, px: Math.round(size) });
    }
  }
  const worstContrast = contrastIssues.sort((a, b) => a.ratio - b.ratio).slice(0, 12);

  return {
    overflow,
    smallTargets,
    tinyText,
    smallBody,
    missingAlt,
    imgCount,
    headings: { h1Count, skipped, naturalOrder },
    contrast: { checked: contrastChecked, issues: worstContrast, issueCount: contrastIssues.length },
  };
}
"""


def summarize(label: str, data: dict, results: list) -> None:
    overflow = data["overflow"]
    overflow_ok = overflow["doc"] <= overflow["client"] + 1
    results.append((label, "no horizontal scroll", overflow_ok, f"{overflow['doc']} vs {overflow['client']}"))
    results.append((label, "images have alt", data["missingAlt"] == 0, f"{data['imgCount']} imgs, {data['missingAlt']} missing"))
    results.append((label, "single h1", data["headings"]["h1Count"] == 1, f"h1={data['headings']['h1Count']}"))
    results.append((label, "no skipped heading levels", not data["headings"]["skipped"], "; ".join(data["headings"]["skipped"][:3]) or "ok"))
    results.append((label, "headings in visual order", data["headings"]["naturalOrder"], ""))
    results.append((label, "no text under 12px", not data["tinyText"], f"{len(data['tinyText'])} elements"))
    results.append((label, "body paragraphs >= 16px", not data["smallBody"], f"{len(data['smallBody'])} paragraphs"))
    results.append((label, "touch targets >= 44px", not data["smallTargets"], f"{len(data['smallTargets'])} under"))
    results.append((label, "text contrast (solid bg)", data["contrast"]["issueCount"] == 0, f"{data['contrast']['issueCount']} issues / {data['contrast']['checked']} checked"))


def main() -> int:
    args = parse_args()
    base = args.base_url.rstrip("/")
    OUT.mkdir(exist_ok=True)
    results: list[tuple[str, str, bool, str]] = []
    details: dict = {"base": base, "pages": {}, "interactions": {}, "reducedMotion": {}, "noJs": {}, "seo": {}}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for vp_name, (w, h) in VIEWPORTS.items():
            ctx = browser.new_context(viewport={"width": w, "height": h}, locale="ar-EG", timezone_id="Africa/Cairo")
            page = ctx.new_page()
            for route in ROUTES:
                page.goto(base + route, wait_until="load")
                page.wait_for_load_state("networkidle")
                page.wait_for_timeout(250)
                slug = "home" if route == "/" else route.strip("/").replace("/", "-")
                shot = OUT / f"{vp_name}-{slug}.png"
                page.screenshot(path=str(shot), full_page=(vp_name == "mobile"))
                data = page.evaluate(JS_HELPERS)
                label = f"{vp_name}:{route}"
                summarize(label, data, results)
                if data["overflow"]["offenders"]:
                    details["pages"].setdefault("overflow", {})[label] = data["overflow"]
                if data["smallTargets"]:
                    details["pages"].setdefault("smallTargets", {})[label] = data["smallTargets"][:30]
                if data["tinyText"]:
                    details["pages"].setdefault("tinyText", {})[label] = data["tinyText"][:30]
                if data["smallBody"]:
                    details["pages"].setdefault("smallBody", {})[label] = data["smallBody"][:30]
                if data["contrast"]["issueCount"]:
                    details["pages"].setdefault("contrast", {})[label] = data["contrast"]
            ctx.close()

        # Desktop screenshots mid-page for visual review of long sections.
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="ar-EG")
        page = ctx.new_page()
        page.goto(base + "/", wait_until="load")
        page.wait_for_load_state("networkidle")
        page.evaluate("window.scrollTo(0, Math.floor(document.body.scrollHeight * 0.42))")
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT / "desktop-home-mid.png"))
        page.goto(base + "/about", wait_until="load")
        page.wait_for_load_state("networkidle")
        page.evaluate("window.scrollTo(0, Math.floor(document.body.scrollHeight * 0.3))")
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT / "desktop-about-mid.png"))
        ctx.close()

        # Keyboard, active nav, focus ring, mobile drawer behaviour.
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="ar-EG")
        page = ctx.new_page()
        page.goto(base + "/menu", wait_until="load")
        active = page.locator('header nav a[aria-current="page"]').first
        active_ok = active.count() > 0 and active.get_attribute("href") == "/menu"
        results.append(("desktop", "active nav has aria-current=page", active_ok, active.inner_text() if active.count() else "none"))
        outline = page.evaluate(
            """() => {
              const el = document.querySelector('header a[href="/menu"]');
              el.focus();
              const s = getComputedStyle(el);
              return { width: parseFloat(s.outlineWidth), style: s.outlineStyle, color: s.outlineColor };
            }"""
        )
        focus_ok = outline["width"] >= 2 and outline["style"] != "none"
        results.append(("desktop", "visible focus ring >= 2px", focus_ok, json.dumps(outline)))
        details["interactions"]["focusRing"] = outline

        # Skip link / first tab target
        page.goto(base + "/", wait_until="load")
        page.keyboard.press("Tab")
        first_tab = page.evaluate("() => { const a = document.activeElement; return a ? (a.tagName + ':' + (a.textContent || '').trim().slice(0, 30)) : 'none'; }")
        details["interactions"]["firstTab"] = first_tab
        ctx.close()

        ctx = browser.new_context(viewport={"width": 390, "height": 844}, locale="ar-EG")
        page = ctx.new_page()
        page.goto(base + "/", wait_until="load")
        page.wait_for_load_state("networkidle")
        trigger = page.locator('button[aria-controls="mobile-menu"]')
        trigger_ok = trigger.count() == 1
        results.append(("mobile", "drawer trigger exposes aria-controls", trigger_ok, "ok" if trigger_ok else "missing"))
        if trigger_ok:
            results.append(("mobile", "drawer trigger aria-expanded=false initially", trigger.get_attribute("aria-expanded") == "false", str(trigger.get_attribute("aria-expanded"))))
            trigger.click()
            page.wait_for_timeout(200)
            dialog = page.locator("#mobile-menu")
            dialog_ok = dialog.count() == 1 and dialog.get_attribute("role") == "dialog" and dialog.get_attribute("aria-modal") == "true"
            results.append(("mobile", "drawer is a labelled modal dialog", dialog_ok, dialog.get_attribute("aria-label") if dialog.count() else "missing"))
            expanded_open = trigger.get_attribute("aria-expanded") == "true"
            results.append(("mobile", "aria-expanded=true when open", expanded_open, str(trigger.get_attribute("aria-expanded"))))
            focus_in = page.evaluate("() => !!document.activeElement && !!document.activeElement.closest('#mobile-menu')")
            results.append(("mobile", "focus moves into drawer", focus_in, page.evaluate("() => document.activeElement ? document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0,30) : 'none'")))
            locked = page.evaluate("() => getComputedStyle(document.body).overflow === 'hidden'")
            results.append(("mobile", "body scroll locked while open", locked, str(locked)))
            page.screenshot(path=str(OUT / "mobile-drawer-open.png"))
            page.keyboard.press("Escape")
            page.wait_for_timeout(200)
            closed = page.locator("#mobile-menu").count() == 0
            results.append(("mobile", "Escape closes drawer", closed, str(closed)))
            restored = page.evaluate("() => document.activeElement === document.querySelector('button[aria-controls=\"mobile-menu\"]')")
            results.append(("mobile", "focus returns to trigger", restored, str(restored)))
            unlocked = page.evaluate("() => getComputedStyle(document.body).overflow !== 'hidden'")
            results.append(("mobile", "body scroll unlocked after close", unlocked, str(unlocked)))

            # Tab trap: open and press Tab 20 times, focus must remain inside dialog.
            trigger.click()
            page.wait_for_timeout(150)
            trapped = True
            for _ in range(20):
                page.keyboard.press("Tab")
                inside = page.evaluate("() => !!document.activeElement && !!document.activeElement.closest('#mobile-menu')")
                if not inside:
                    trapped = False
                    break
            results.append(("mobile", "keyboard focus trapped in drawer", trapped, str(trapped)))
            page.keyboard.press("Escape")
        ctx.close()

        # Reduced motion.
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, reduced_motion="reduce")
        page = ctx.new_page()
        page.goto(base + "/", wait_until="load")
        page.wait_for_load_state("networkidle")
        motion = page.evaluate(
            """() => {
              const link = document.querySelector('main a[href^="/menu/"]');
              const card = link ? link.closest('article') : null;
              const s = card ? getComputedStyle(card) : null;
              return {
                scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
                cardTransition: s ? s.transitionDuration : null,
                cardTransform: s ? s.transform : null,
              };
            }"""
        )
        motion_ok = motion["scrollBehavior"] == "auto" and (not motion["cardTransition"] or all(float(x.strip().rstrip("s")) <= 0.01 for x in motion["cardTransition"].split(",")))
        results.append(("a11y", "reduced motion disables transitions", motion_ok, json.dumps(motion)))
        details["reducedMotion"] = motion
        ctx.close()

        # No-JS rendering.
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, java_script_enabled=False)
        page = ctx.new_page()
        page.goto(base + "/", wait_until="load")
        home_text = page.locator("main").inner_text()
        results.append(("no-js", "home content renders without JS", "طعم مسلم" in home_text and "أقسام المنيو" in home_text, f"{len(home_text)} chars"))
        page.goto(base + "/menu", wait_until="load")
        cards = page.locator("main article").count()
        results.append(("no-js", "menu products render without JS", cards == 68, f"{cards} articles"))
        details["noJs"] = {"homeChars": len(home_text), "menuCards": cards}
        ctx.close()

        # SEO metadata + JSON-LD + manifest.
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000})
        page = ctx.new_page()
        for route in ["/", "/menu", "/menu/chicken-witch", "/about", "/menu/original"]:
            page.goto(base + route, wait_until="load")
            canonical = page.evaluate("() => document.querySelector('link[rel=canonical]')?.getAttribute('href') || null")
            results.append((f"seo:{route}", "canonical link present", bool(canonical), str(canonical)))
            details["seo"].setdefault("canonical", {})[route] = canonical
        page.goto(base + "/", wait_until="load")
        ld_raw = page.evaluate("() => Array.from(document.querySelectorAll('script[type=\"application/ld+json\"]')).map(s => s.textContent)")
        ld_types = []
        ld_ok = True
        for raw in ld_raw:
            try:
                ld_types.append(json.loads(raw).get("@type"))
            except Exception:
                ld_ok = False
        results.append(("seo:/", "restaurant JSON-LD valid", ld_ok and "Restaurant" in ld_types, str(ld_types)))
        results.append(("seo:/", "JSON-LD has no invented opening hours/ratings", all("openingHours" not in raw and "aggregateRating" not in raw and "review" not in raw for raw in ld_raw), ""))
        manifest_href = page.evaluate("() => document.querySelector('link[rel=manifest]')?.getAttribute('href') || null")
        manifest_status = page.request.get(base + (manifest_href or "/manifest.webmanifest")).status
        results.append(("seo:/", "web manifest linked and served", bool(manifest_href) and manifest_status == 200, f"{manifest_href} -> {manifest_status}"))
        details["seo"]["jsonLdTypes"] = ld_types
        details["seo"]["manifest"] = {"href": manifest_href, "status": manifest_status}
        ctx.close()

        browser.close()

    failed = [r for r in results if not r[2]]
    lines = ["# Site QA report", "", f"Base URL: {base}", "", "| Scope | Check | Result | Detail |", "| --- | --- | --- | --- |"]
    for label, check, ok, detail in results:
        lines.append(f"| {label} | {check} | {'PASS' if ok else 'FAIL'} | {str(detail).replace('|', '/')[:120]} |")
    lines.append("")
    lines.append(f"**{len(results) - len(failed)} passed, {len(failed)} failed, {len(results)} checks**")
    (OUT / "report.md").write_text("\n".join(lines), encoding="utf-8")
    (OUT / "details.json").write_text(json.dumps(details, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"{len(results) - len(failed)} passed, {len(failed)} failed, {len(results)} checks")
    for label, check, ok, detail in failed:
        print(f"FAIL [{label}] {check}: {detail}")
    # Compact summary of issues for follow-up even if checks pass elsewhere.
    if details["pages"].get("smallTargets"):
        print("\nSmall touch targets sample:")
        for label, items in list(details["pages"]["smallTargets"].items())[:6]:
            print(f"  {label}: {len(items)} -> " + "; ".join(f"{i['el']} ({i['w']}x{i['h']})" for i in items[:5]))
    if details["pages"].get("tinyText"):
        print("\nTiny text sample:")
        for label, items in list(details["pages"]["tinyText"].items())[:6]:
            print(f"  {label}: {len(items)} -> " + "; ".join(f"{i['el']} {i['px']}px" for i in items[:4]))
    if details["pages"].get("smallBody"):
        print("\nParagraphs under 16px sample:")
        for label, items in list(details["pages"]["smallBody"].items())[:6]:
            print(f"  {label}: {len(items)} -> " + "; ".join(f"{i['el']} {i['px']}px" for i in items[:4]))
    if details["pages"].get("contrast"):
        print("\nContrast issues sample:")
        for label, data in list(details["pages"]["contrast"].items())[:6]:
            print(f"  {label}: {data['issueCount']} -> " + "; ".join(f"{i['el']} {i['ratio']} (<{i['min']})" for i in data["issues"][:4]))
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
