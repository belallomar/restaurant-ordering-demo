#!/usr/bin/env python3
"""Read-only browser smoke tests for the Mouslim storefront.

The development environment already has Python Playwright installed, so this
suite deliberately avoids adding a Node browser-testing dependency.

The tests never submit authentication, checkout, or order forms. The only
mutation is the cart persisted in the browser's localStorage.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlparse

from playwright.sync_api import Browser, expect, sync_playwright

ARABIC_RE = re.compile(r"[\u0600-\u06FF]")
MOJIBAKE_RE = re.compile(r"[\u00D8\u00D9\u0080-\u009F\uFFFD]")
BROKEN_TEXT_RE = re.compile(r"\?{3,}")

BASE_URL = os.environ.get("E2E_BASE_URL", "http://127.0.0.1:3100").rstrip("/")
HEADLESS = True
BROWSER_NAME = "chromium"
TIMEOUT_MS = 20_000
NAV_TIMEOUT_MS = 45_000
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"

CRITICAL_ROUTES = [
    "/",
    "/menu",
    "/menu/chicken-witch",
    "/cart",
    "/about",
    "/menu/original",
    "/login",
    "/register",
]

LINK_CRAWL_ROUTES = [
    "/",
    "/menu",
    "/menu/chicken-witch",
    "/cart",
    "/about",
    "/menu/original",
    "/login",
    "/register",
]

EXPECTED_CATEGORY_NAMES = [
    "برجر",
    "دجاج",
    "لحوم",
    "كبدة",
    "أسماك",
    "وجبات مسلم",
    "وجبات الربع",
    "وجبات أطفال",
    "جانبية",
    "كومبو وحلويات",
]

EXPECTED_PRODUCT_COUNT = 68


class SmokeTests(unittest.TestCase):
    playwright = None
    browser: Browser | None = None

    @classmethod
    def setUpClass(cls) -> None:
        cls.playwright = sync_playwright().start()
        browser_type = getattr(cls.playwright, BROWSER_NAME)
        cls.browser = browser_type.launch(headless=HEADLESS)

    @classmethod
    def tearDownClass(cls) -> None:
        if cls.browser is not None:
            cls.browser.close()
        if cls.playwright is not None:
            cls.playwright.stop()

    def setUp(self) -> None:
        assert self.browser is not None
        self.context = self.browser.new_context(
            locale="ar-EG",
            timezone_id="Africa/Cairo",
            viewport={"width": 1440, "height": 1000},
        )
        self.page = self.context.new_page()
        self.page.set_default_timeout(TIMEOUT_MS)
        self.page.set_default_navigation_timeout(NAV_TIMEOUT_MS)
        self.console_errors: list[str] = []
        self.page_errors: list[str] = []
        self.failed_requests: list[str] = []
        self.bad_responses: list[str] = []
        self._failure_captured = False
        self.page.on("console", self._on_console)
        self.page.on("pageerror", self._on_page_error)
        self.page.on("requestfailed", self._on_request_failed)
        self.page.on("response", self._on_response)

    def tearDown(self) -> None:
        if getattr(self, "context", None) is not None:
            self.context.close()

    def _on_console(self, message) -> None:
        if message.type == "error":
            self.console_errors.append(message.text)

    def _on_page_error(self, error) -> None:
        self.page_errors.append(str(error))

    def _on_request_failed(self, request) -> None:
        failure = request.failure or ""
        if "ERR_ABORTED" in failure:
            return
        self.failed_requests.append(
            f"{request.method} {request.url} ({failure})"
        )

    def _on_response(self, response) -> None:
        if response.status < 400:
            return
        if response.url.endswith("/favicon.ico"):
            return
        resource_type = response.request.resource_type
        if resource_type in {"document", "script", "stylesheet", "image", "font"}:
            self.bad_responses.append(f"{response.status} {response.url}")

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def scenario(self, name: str, func) -> None:
        try:
            func()
            self.assert_clean_browser(name)
        except Exception:
            self.capture_failure(name)
            raise

    def goto(self, path: str):
        url = path if path.startswith("http") else f"{BASE_URL}{path}"
        response = self.page.goto(
            url, wait_until="load", timeout=NAV_TIMEOUT_MS
        )
        self.assertIsNotNone(response, f"No response for {url}")
        assert response is not None
        self.assertLess(
            response.status, 400, f"{url} returned HTTP {response.status}"
        )
        try:
            self.page.wait_for_load_state("networkidle", timeout=5_000)
        except Exception:
            # Next.js prefetching can keep a request open; the page is already
            # usable and the explicit assertions below are authoritative.
            pass
        return response

    def assert_rtl(self) -> None:
        html = self.page.locator("html")
        self.assertEqual(
            "ar", (html.get_attribute("lang") or "").lower()
        )
        self.assertEqual(
            "rtl", (html.get_attribute("dir") or "").lower()
        )
        direction = self.page.evaluate(
            "getComputedStyle(document.documentElement).direction"
        )
        self.assertEqual("rtl", direction)
        charset = self.page.evaluate("document.characterSet")
        self.assertEqual("UTF-8", str(charset).upper())

    def assert_arabic_clean(self, value: str, label: str) -> None:
        self.assertTrue(
            ARABIC_RE.search(value), f"{label} does not contain Arabic text"
        )
        bad = MOJIBAKE_RE.findall(value)
        self.assertEqual(
            [],
            bad,
            f"{label} contains mojibake or replacement characters: {bad!r}",
        )
        broken = BROKEN_TEXT_RE.findall(value)
        self.assertEqual(
            [],
            broken,
            f"{label} contains question-mark runs typical of encoding damage",
        )
        self.assertNotIn(
            "\ufffd", value, f"{label} contains U+FFFD replacement text"
        )

    def assert_clean_browser(self, name: str) -> None:
        # Give late console errors and request failures a chance to surface.
        self.page.wait_for_timeout(300)
        self.assertEqual(
            [], self.page_errors, f"{name} page errors: {self.page_errors}"
        )
        self.assertEqual(
            [],
            self.console_errors,
            f"{name} console errors: {self.console_errors}",
        )
        self.assertEqual(
            [],
            self.failed_requests,
            f"{name} failed requests: {self.failed_requests}",
        )
        self.assertEqual(
            [],
            self.bad_responses,
            f"{name} error responses: {self.bad_responses}",
        )

    def capture_failure(self, name: str) -> None:
        if self._failure_captured:
            return
        self._failure_captured = True

        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        safe_name = re.sub(r"[^A-Za-z0-9_.-]+", "-", name).strip("-")
        directory = ARTIFACTS_DIR / f"{stamp}-{safe_name or 'failure'}"
        directory.mkdir(parents=True, exist_ok=True)

        screenshot_path: Path | None = directory / "screenshot.png"
        try:
            self.page.screenshot(
                path=str(screenshot_path), full_page=True
            )
        except Exception:
            screenshot_path = None

        try:
            page_url = self.page.url
            page_title = self.page.title()
        except Exception:
            page_url = "unavailable"
            page_title = "unavailable"

        diagnostics = {
            "test": name,
            "url": page_url,
            "title": page_title,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "consoleErrors": self.console_errors,
            "pageErrors": self.page_errors,
            "failedRequests": self.failed_requests,
            "badResponses": self.bad_responses,
            "screenshot": (
                str(screenshot_path) if screenshot_path is not None else None
            ),
        }
        (directory / "failure.json").write_text(
            json.dumps(diagnostics, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        try:
            (directory / "page.html").write_text(
                self.page.content(), encoding="utf-8"
            )
        except Exception:
            pass

        print(f"\n[e2e] failure artifacts: {directory}", flush=True)

    # ------------------------------------------------------------------
    # Tests
    # ------------------------------------------------------------------
    def test_homepage(self) -> None:
        self.scenario("homepage", self._homepage)

    def _homepage(self) -> None:
        self.goto("/")
        expect(self.page.locator("main h1")).to_contain_text("طعم مسلم")
        expect(
            self.page.get_by_text("أقسام المنيو", exact=True)
        ).to_be_visible()
        expect(
            self.page.locator('main a[href="/menu#burgers"]').first
        ).to_be_visible()
        expect(
            self.page.locator('main a[href^="/menu#"]')
        ).to_have_count(len(EXPECTED_CATEGORY_NAMES))
        expect(self.page.locator("footer")).to_contain_text("مطعم مسلم")
        self.assert_rtl()
        self.assert_arabic_clean(
            self.page.locator("body").inner_text(), "homepage"
        )

    def test_menu_and_catalog_text(self) -> None:
        self.scenario("menu", self._menu)

    def _menu(self) -> None:
        self.goto("/menu")
        expect(self.page.locator("main h1")).to_have_text("منيو مسلم")
        expect(
            self.page.locator("main section#burgers h2")
        ).to_have_text("برجر")
        expect(
            self.page.locator('main a[href="/menu/chicken-witch"]').first
        ).to_be_visible()

        product_names = self.page.locator("main article h3").all_inner_texts()
        self.assertEqual(
            EXPECTED_PRODUCT_COUNT,
            len(product_names),
            "The menu should list every catalog product exactly once",
        )
        for product_name in product_names:
            self.assert_arabic_clean(
                product_name, f"product name {product_name!r}"
            )

        heading_locator = self.page.locator("main section[id] h2")
        category_names = heading_locator.all_inner_texts()
        self.assertEqual(
            len(EXPECTED_CATEGORY_NAMES),
            len(category_names),
            "The menu should list every catalog category exactly once",
        )
        self.assertEqual(
            set(EXPECTED_CATEGORY_NAMES),
            set(category_names),
            "Menu category headings do not match the catalog",
        )
        for category_name in category_names:
            self.assert_arabic_clean(
                category_name, f"category name {category_name!r}"
            )

        self.assert_rtl()
        self.assert_arabic_clean(
            self.page.locator("body").inner_text(), "menu page"
        )

    def test_product_details(self) -> None:
        self.scenario("product-details", self._product_details)

    def _product_details(self) -> None:
        self.goto("/menu/chicken-witch")
        expect(self.page.locator("main h1")).to_have_text("تشيكن ويتش")
        expect(
            self.page.get_by_text("اختار الحجم", exact=True)
        ).to_be_visible()

        variant_text = " | ".join(
            self.page.locator("fieldset label").all_inner_texts()
        )
        for variant in ("وسط", "كبير", "كبير أوي"):
            self.assertIn(variant, variant_text)

        expect(
            self.page.get_by_role(
                "button", name="أضف للسلة", exact=True
            )
        ).to_be_visible()
        self.assert_rtl()
        self.assert_arabic_clean(
            self.page.locator("body").inner_text(), "product page"
        )

    def test_cart_empty_and_add_flow(self) -> None:
        self.scenario("cart", self._cart)

    def _cart(self) -> None:
        self.goto("/cart")
        expect(self.page.locator("main h1")).to_have_text("سلة الطلبات")
        expect(
            self.page.get_by_text("سلتك لسه فاضية", exact=True)
        ).to_be_visible()

        self.goto("/menu/chicken-witch")
        self.page.get_by_role(
            "button", name="أضف للسلة", exact=True
        ).click()
        cart_link = self.page.get_by_role(
            "link", name="افتح السلة", exact=True
        )
        expect(cart_link).to_be_visible()
        cart_link.click()
        self.page.wait_for_url(re.compile(r"/cart$"))

        expect(self.page.locator("main h1")).to_have_text("سلة الطلبات")
        expect(
            self.page.get_by_text("1 عنصر في السلة", exact=True)
        ).to_be_visible()
        expect(
            self.page.get_by_text("تشيكن ويتش", exact=True).first
        ).to_be_visible()
        expect(
            self.page.get_by_role("link", name="إتمام الطلب", exact=True)
        ).to_be_visible()

        stored = self.page.evaluate(
            "localStorage.getItem('mouslim-cart-v1')"
        )
        self.assertIsInstance(stored, str)
        self.assertIn("chicken-witch", stored)

        self.assert_arabic_clean(
            self.page.locator("body").inner_text(), "cart page"
        )

    def test_navigation(self) -> None:
        self.scenario("navigation", self._navigation)

    def _navigation(self) -> None:
        self.goto("/")
        self.page.locator('header nav a[href="/menu"]').first.click()
        self.page.wait_for_url(re.compile(r"/menu$"))
        expect(self.page.locator("main h1")).to_have_text("منيو مسلم")

        self.page.locator('header a[href="/"]').first.click()
        self.page.wait_for_url(re.compile(r"/$"))
        expect(self.page.locator("main h1")).to_contain_text("طعم مسلم")

        self.page.locator('footer a[href="/about"]').first.click()
        self.page.wait_for_url(re.compile(r"/about$"))
        self.assertGreater(self.page.locator("main").count(), 0)

    def test_critical_routes(self) -> None:
        self.scenario("critical-routes", self._critical_routes)

    def _critical_routes(self) -> None:
        for path in CRITICAL_ROUTES:
            response = self.goto(path)
            self.assertLess(
                response.status, 400, f"{path} returned {response.status}"
            )
            actual_path = urlparse(self.page.url).path.rstrip("/") or "/"
            self.assertEqual(path, actual_path)
            self.assertTrue(
                self.page.title().strip(), f"{path} has an empty title"
            )
            self.assertGreater(
                self.page.locator("main").count(),
                0,
                f"{path} has no main content",
            )
            self.assert_arabic_clean(
                self.page.locator("body").inner_text(), path
            )

    def test_internal_links(self) -> None:
        self.scenario("internal-links", self._internal_links)

    def _internal_links(self) -> None:
        base = urlparse(BASE_URL)
        urls: set[str] = set()

        for route in LINK_CRAWL_ROUTES:
            self.goto(route)
            hrefs = self.page.eval_on_selector_all(
                "a[href]",
                "anchors => anchors.map((anchor) => anchor.getAttribute('href'))",
            )
            for href in hrefs:
                if not href:
                    continue
                absolute, _ = urldefrag(urljoin(self.page.url, href))
                parsed = urlparse(absolute)
                if parsed.scheme not in {"http", "https"}:
                    continue
                if parsed.netloc != base.netloc:
                    continue
                if parsed.path.startswith("/api/") or parsed.path == "/auth/signout":
                    continue
                urls.add(absolute)

        self.assertGreaterEqual(len(urls), 10, "Expected internal links to check")
        failures: list[str] = []
        for url in sorted(urls):
            response = self.context.request.get(
                url, max_redirects=10, timeout=20_000
            )
            if response.status >= 400:
                failures.append(f"{response.status} {url}")

        self.assertEqual(
            [],
            failures,
            "Broken internal links:\n" + "\n".join(failures),
        )
        print(f"[e2e] checked {len(urls)} internal links", flush=True)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Read-only Playwright smoke tests for the Mouslim storefront."
    )
    parser.add_argument(
        "--base-url",
        default=os.environ.get("E2E_BASE_URL", "http://127.0.0.1:3100"),
        help="Root URL to test (default: %(default)s).",
    )
    parser.add_argument(
        "--browser",
        default="chromium",
        choices=["chromium", "firefox", "webkit"],
        help="Playwright browser to use (default: %(default)s).",
    )
    parser.add_argument(
        "--headed",
        action="store_true",
        help="Show the browser window instead of running headless.",
    )
    parser.add_argument(
        "--timeout",
        type=float,
        default=20.0,
        help="Action timeout in seconds (default: %(default)s).",
    )
    parser.add_argument(
        "--artifacts",
        default=str(ARTIFACTS_DIR),
        help="Directory for failure screenshots and diagnostics.",
    )
    return parser.parse_args()


def main() -> int:
    global BASE_URL, HEADLESS, BROWSER_NAME, TIMEOUT_MS, ARTIFACTS_DIR

    args = parse_args()
    BASE_URL = args.base_url.rstrip("/")
    HEADLESS = not args.headed
    BROWSER_NAME = args.browser
    TIMEOUT_MS = int(args.timeout * 1000)
    ARTIFACTS_DIR = Path(args.artifacts).expanduser().resolve()

    print(f"[e2e] base URL: {BASE_URL}")
    print(f"[e2e] browser: {BROWSER_NAME}")
    print(f"[e2e] artifacts: {ARTIFACTS_DIR}")
    print(f"[e2e] mode: {'headless' if HEADLESS else 'headed'}")

    suite = unittest.defaultTestLoader.loadTestsFromTestCase(SmokeTests)
    result = unittest.TextTestRunner(verbosity=2).run(suite)

    print(
        f"[e2e] {result.testsRun} tests, "
        f"{len(result.failures)} failure(s), "
        f"{len(result.errors)} error(s), "
        f"{len(result.skipped)} skipped",
        flush=True,
    )
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
