"""Catalog data extracted from src/lib/catalog/data.ts for Python import.

This module provides the same product and category data that the TypeScript
catalog provides, enabling the customer simulation to run without a live
Next.js development server.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import List, Optional

ARABIC_RE = re.compile(r"[\u0600-\u06FF]")


@dataclass
class ProductVariant:
    """Represents a product variant (size, etc.)."""
    slug: str
    name: str
    price: int = 0


@dataclass
class CatalogProduct:
    """Represents a catalog product."""
    slug: str
    name: str
    description: str = ""
    categorySlug: str = ""
    basePrice: int = 0
    variants: List[ProductVariant] = field(default_factory=list)
    isFeatured: bool = False
    sortOrder: int = 0


@dataclass
class CatalogCategory:
    """Represents a product category."""
    slug: str
    name: str
    description: str = ""
    imagePath: str | None = None
    sortOrder: int = 0


# ── Categories (10 total) ──────────────────────────────────────────────────

CATEGORIES: List[CatalogCategory] = [
    CatalogCategory(slug="burgers", name="برجر", description="برجر مشوي طازج بتوليفات Muslim، من الكلاسيك للدبل تشيز", sortOrder=1),
    CatalogCategory(slug="chicken", name="دجاج", description="سندوتشات دجاج بأحجام وسط وكبير وكبير أوي", sortOrder=2),
    CatalogCategory(slug="meat", name="لحوم", description="لحوم مشوية وسندوتشات دسمة على مزاجك", sortOrder=3),
    CatalogCategory(slug="liver", name="كبدة", description="كبدة مشوية على الفحم بالتوابل الشرقية", sortOrder=4),
    CatalogCategory(slug="fish", name="أسماك", description="سي فود وجمبري بتوليفات مشوية ومقلية", sortOrder=5),
    CatalogCategory(slug="meals", name="وجبات مسلم", description="وجبات كاملة وميكسات سي فود من مطبخ مسلم", sortOrder=6),
    CatalogCategory(slug="quarter", name="وجبات الربع", description="ربع كيلو مشوي مع العيش والصوصات", sortOrder=7),
    CatalogCategory(slug="kids", name="وجبات أطفال", description="وجبات صغيرة مع بطاطس وعصير ولعبة", sortOrder=8),
    CatalogCategory(slug="sides", name="جانبية", description="بطاطس وصوصات ومشروبات تكمل الطلب", sortOrder=9),
    CatalogCategory(slug="combos", name="كومبو وحلويات", description="كومبو مع مشروب وحلويات لآخر الوجبة", sortOrder=10),
]


# ── Products (68 total) - extracted from data.ts ───────────────────────────

PRODUCTS: List[CatalogProduct] = [
    # ==================== BURGERS (12 products, all no variants) ====================
    CatalogProduct(
        slug="burger-supreme-chicken",
        name="برجر سوبريم دجاج",
        description="برجر دجاج مع الجبنة الشيدر والطماطم والخس والبصل والبطاطس المقلية والمخلل وصوص الشيدر.",
        categorySlug="burgers",
        basePrice=4400,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="burger-supreme-beef",
        name="برجر سوبريم لحم",
        description="برجر لحم مع الجبنة الشيدر والطماطم والخس والبصل والبطاطس المقلية والمخلل وصوص الشيدر.",
        categorySlug="burgers",
        basePrice=7600,
        variants=[],
        isFeatured=True,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="double-cheese-chicken",
        name="دبل تشيز برجر دجاج",
        description="قطعتان من برجر الدجاج مع صوص الجبنة الشيدر والمخلل والطماطم والخس.",
        categorySlug="burgers",
        basePrice=8800,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="double-cheese-beef",
        name="دبل تشيز برجر لحم",
        description="قطعتان من برجر اللحم مع صوص الجبنة الشيدر والمخلل والطماطم والخس.",
        categorySlug="burgers",
        basePrice=11000,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    CatalogProduct(
        slug="pizza-burger-chicken",
        name="بيتزا برجر دجاج",
        description="برجر دجاج مع صوص التشيزي وشريحة جبنة شيدر وصوص تكساس والطماطم والمخلل.",
        categorySlug="burgers",
        basePrice=8100,
        variants=[],
        isFeatured=False,
        sortOrder=5,
    ),
    CatalogProduct(
        slug="pizza-burger-beef",
        name="بيتزا برجر لحم",
        description="برجر لحم مع صوص التشيزي وشريحة جبنة شيدر وصوص تكساس والطماطم والمخلل.",
        categorySlug="burgers",
        basePrice=9100,
        variants=[],
        isFeatured=False,
        sortOrder=6,
    ),
    CatalogProduct(
        slug="double-pizza-burger-chicken",
        name="دبل بيتزا برجر دجاج",
        description="قطعتان من بيتزا برجر الدجاج مع صوص التشيزي وجبنة شيدر.",
        categorySlug="burgers",
        basePrice=10500,
        variants=[],
        isFeatured=False,
        sortOrder=7,
    ),
    CatalogProduct(
        slug="double-pizza-burger-beef",
        name="دبل بيتزا برجر لحم",
        description="قطعتان من بيتزا برجر اللحم مع صوص التشيزي وجبنة شيدر.",
        categorySlug="burgers",
        basePrice=12000,
        variants=[],
        isFeatured=False,
        sortOrder=8,
    ),
    CatalogProduct(
        slug="classic-beef-burger",
        name="برجر كلاسيك لحم",
        description="برجر لحم كلاسيكي مع الخس والطماطم والصلصة السرية",
        categorySlug="burgers",
        basePrice=5500,
        variants=[],
        isFeatured=False,
        sortOrder=9,
    ),
    CatalogProduct(
        slug="cheeseburger-beef",
        name="تشيز برجر لحم",
        description="برجر لحم مع الجبنة الشيدر والخس والطماطم",
        categorySlug="burgers",
        basePrice=6200,
        variants=[],
        isFeatured=False,
        sortOrder=10,
    ),
    CatalogProduct(
        slug="classic-chicken-burger",
        name="برجر كلاسيك دجاج",
        description="برجر دجاج كلاسيكي مع الخس والطماطم والصلصة",
        categorySlug="burgers",
        basePrice=5200,
        variants=[],
        isFeatured=False,
        sortOrder=11,
    ),
    CatalogProduct(
        slug="cheeseburger-chicken",
        name="تشيز برجر دجاج",
        description="برجر دجاج مع الجبنة الشيدر والخس والطماطم",
        categorySlug="burgers",
        basePrice=5800,
        variants=[],
        isFeatured=False,
        sortOrder=12,
    ),
    # ==================== CHICKEN (15 products) ====================
    CatalogProduct(
        slug="chicken-witch",
        name="تشيكن ويتش",
        description="سندوتش دجاج مع سرمة speciale والخس والطماطم والخيار",
        categorySlug="chicken",
        basePrice=5500,
        variants=[
            ProductVariant(slug="medium", name="وسط", price=5500),
            ProductVariant(slug="large", name="كبير", price=7500),
            ProductVariant(slug="xl", name="كبير أوي", price=9000),
        ],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="bee-crunchy",
        name="به كراشي",
        description="سندوتش دجاج مقرمش معsecret sauce",
        categorySlug="chicken",
        basePrice=5200,
        variants=[
            ProductVariant(slug="medium", name="وسط", price=5200),
            ProductVariant(slug="large", name="كبير", price=7000),
        ],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="shish-tawook-sandwich",
        name="شيش طاووق",
        description="سندويش دجاج طاووق مع الخبز والخضروات",
        categorySlug="chicken",
        basePrice=5800,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="ranch-chicken",
        name="رانش",
        description="سندوتش دجاج برانش-style",
        categorySlug="chicken",
        basePrice=6200,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    CatalogProduct(
        slug="mont-cheddar",
        name="مونت تشيز",
        description="سندوتش دجاج مع المونت杰克 والجبن",
        categorySlug="chicken",
        basePrice=6500,
        variants=[],
        isFeatured=False,
        sortOrder=5,
    ),
    CatalogProduct(
        slug="kander",
        name="كندر",
        description="سندوتش دجاج especial",
        categorySlug="chicken",
        basePrice=5500,
        variants=[],
        isFeatured=False,
        sortOrder=6,
    ),
    CatalogProduct(
        slug="zinger",
        name="زنجر",
        description="سندوتش دجاج زنجر مقرمش",
        categorySlug="chicken",
        basePrice=5800,
        variants=[],
        isFeatured=False,
        sortOrder=7,
    ),
    CatalogProduct(
        slug="special-chicken",
        name="سبيشيال",
        description="سندوتش دجاج special daily",
        categorySlug="chicken",
        basePrice=6800,
        variants=[],
        isFeatured=False,
        sortOrder=8,
    ),
    CatalogProduct(
        slug="mozzarella-chicken",
        name="موتزاريلا",
        description="سندوتش دجاج موتزاريلا",
        categorySlug="chicken",
        basePrice=6200,
        variants=[],
        isFeatured=False,
        sortOrder=9,
    ),
    CatalogProduct(
        slug="fresco-chicken",
        name="فريسكو",
        description="سندوتش دجاج فريسكو بالخضروات",
        categorySlug="chicken",
        basePrice=6500,
        variants=[],
        isFeatured=False,
        sortOrder=10,
    ),
    CatalogProduct(
        slug="deli-chicken",
        name="دلي",
        description="سندوتش دجاج من الديلي",
        categorySlug="chicken",
        basePrice=6000,
        variants=[],
        isFeatured=False,
        sortOrder=11,
    ),
    CatalogProduct(
        slug="colombo-ranch",
        name="كولومبو رانش",
        description="سندويش دجاج كولومبو برانش",
        categorySlug="chicken",
        basePrice=7200,
        variants=[],
        isFeatured=False,
        sortOrder=12,
    ),
    CatalogProduct(
        slug="mushroom-chicken",
        name="مشروم",
        description="سندوتش دجاج مع champignons",
        categorySlug="chicken",
        basePrice=6100,
        variants=[
            ProductVariant(slug="medium", name="وسط", price=6100),
            ProductVariant(slug="large", name="كبير", price=8000),
        ],
        isFeatured=False,
        sortOrder=13,
    ),
    CatalogProduct(
        slug="mickey-chicken",
        name="ميكي",
        description="سندوتش دجاج ميكي للأطفال",
        categorySlug="chicken",
        basePrice=5500,
        variants=[],
        isFeatured=False,
        sortOrder=14,
    ),
    CatalogProduct(
        slug="grilled-chicken-sandwich",
        name="تشيكن مشوي",
        description="سندويش دجاج مشوي بالخضروات",
        categorySlug="chicken",
        basePrice=6300,
        variants=[],
        isFeatured=False,
        sortOrder=15,
    ),
    # ==================== MEAT (4 products) ====================
    CatalogProduct(
        slug="philly-mushroom",
        name="فيل مشروم",
        description="لحم فيليه مع champignons والصلصة البيضاء والعيش",
        categorySlug="meat",
        basePrice=10500,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="slice-beef",
        name="سليس بيف",
        description="شرائح لحم",
        categorySlug="meat",
        basePrice=9800,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="roast-beef",
        name="رست بيف",
        description="لحم بقري محمص",
        categorySlug="meat",
        basePrice=11200,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="kofta-charcoal",
        name="كفتة على الفحم",
        description="كفتة مشوية على الفحم مع التوابل",
        categorySlug="meat",
        basePrice=9500,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    # ==================== LIVER (1 product) ====================
    CatalogProduct(
        slug="grilled-liver",
        name="كبدة مشوية على الفحم",
        description="كبدة مشوية على الفحم بالتوابل الشرقية",
        categorySlug="liver",
        basePrice=4800,
        variants=[
            ProductVariant(slug="medium", name="وسط", price=4800),
            ProductVariant(slug="large", name="كبير", price=6500),
            ProductVariant(slug="xl", name="كبير أوي", price=8000),
        ],
        isFeatured=False,
        sortOrder=1,
    ),
    # ==================== FISH (12 products) ====================
    CatalogProduct(
        slug="shrimp-with-fish",
        name="جمبري بالسمك",
        description="جمبري مع صلصة السمك",
        categorySlug="fish",
        basePrice=5500,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="grilled-shrimp-tray",
        name="جمبري بطارح مشوي",
        description="جمبري بطارح مشوي مع الخضروات",
        categorySlug="fish",
        basePrice=6800,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="vajra",
        name="فياجرا",
        description="سندوتش سمكspecial",
        categorySlug="fish",
        basePrice=7000,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="shanghai-shrimp",
        name="جمبري شنجهاي",
        description="جمبري شنغهاي-style",
        categorySlug="fish",
        basePrice=7500,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    CatalogProduct(
        slug="super-seafood",
        name="سوبر سي فود",
        description="أ assortment من المأكولات البحرية",
        categorySlug="fish",
        basePrice=9500,
        variants=[],
        isFeatured=False,
        sortOrder=5,
    ),
    CatalogProduct(
        slug="shrimp-pane",
        name="جمبري بانيه",
        description="جمبري بانيه مقرمش",
        categorySlug="fish",
        basePrice=6200,
        variants=[],
        isFeatured=False,
        sortOrder=6,
    ),
    CatalogProduct(
        slug="grilled-shrimp",
        name="جمبري مشوي",
        description="جمبري مشوي مع lemon",
        categorySlug="fish",
        basePrice=5800,
        variants=[],
        isFeatured=False,
        sortOrder=7,
    ),
    CatalogProduct(
        slug="crab-shrimp-pane",
        name="جمبري بالكابوريا بانيه",
        description="جمبري وباركوريا بانيه",
        categorySlug="fish",
        basePrice=8500,
        variants=[],
        isFeatured=False,
        sortOrder=8,
    ),
    CatalogProduct(
        slug="crab-shrimp-grilled",
        name="جمبري بالكابوريا مشوي",
        description="جمبري وباركوريا مشوي",
        categorySlug="fish",
        basePrice=9000,
        variants=[],
        isFeatured=False,
        sortOrder=9,
    ),
    CatalogProduct(
        slug="fajita-shrimp-jumbo",
        name="فاهيتا جمبريجامبو",
        description="جمبري فاهيتا جامبو",
        categorySlug="fish",
        basePrice=10500,
        variants=[],
        isFeatured=False,
        sortOrder=10,
    ),
    CatalogProduct(
        slug="mega-seafood",
        name="ميجا سي فود",
        description="أكبر تشكيلة من المأكولات البحرية",
        categorySlug="fish",
        basePrice=12000,
        variants=[],
        isFeatured=False,
        sortOrder=11,
    ),
    CatalogProduct(
        slug="special-pane",
        name="سبيشيال بانيه",
        description=" Special بانيه",
        categorySlug="fish",
        basePrice=7800,
        variants=[],
        isFeatured=False,
        sortOrder=12,
    ),
    # ==================== MOUSLIM MEALS (4 products) ====================
    CatalogProduct(
        slug="mix-vajra-meal",
        name="ميكس فياجرا",
        description="مزيج من وجبات فياجرا",
        categorySlug="meals",
        basePrice=18000,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="mix-grill-meal",
        name="ميكس جريل",
        description="مزيج من المشويات",
        categorySlug="meals",
        basePrice=22000,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="shish-tawook-meal",
        name="وجبة شيش طاووق",
        description="وجبة شيش طاووق مع الأرز والسلطة",
        categorySlug="meals",
        basePrice=16500,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="chicken-curry-meal",
        name="وجبة دجاج كاري",
        description="وجبة دجاج كاري مع الأرز",
        categorySlug="meals",
        basePrice=15500,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    # ==================== QUARTER KILO (2 products) ====================
    CatalogProduct(
        slug="quarter-shish-tawook",
        name="ربع كيلو شيش طاووق",
        description="ربع كيلو شيش طاووق مع العيش",
        categorySlug="quarter",
        basePrice=3800,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="quarter-kofta",
        name="ربع كيلو كفتة",
        description="ربع كيلو كفتة مع الأرز والخبز",
        categorySlug="quarter",
        basePrice=4200,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    # ==================== KIDS (3 products) ====================
    CatalogProduct(
        slug="kids-chicken-burger",
        name="وجبة برجر دجاج أطفال",
        description="وجبة برجر دجاج صغيرة مع بطاطس وعصير",
        categorySlug="kids",
        basePrice=2800,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="kids-chicken-pane",
        name="وجبة دجاج بانيه أطفال",
        description="وجبة دجاج بانيه صغيرة مع بطاطس وعصير",
        categorySlug="kids",
        basePrice=3000,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="kids-grilled-chicken",
        name="وجبة دجاج مشوي أطفال",
        description="وجبة دجاج مشوي صغيرة مع بطاطس وعصير",
        categorySlug="kids",
        basePrice=3200,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    # ==================== SIDES (9 products) ====================
    CatalogProduct(
        slug="cheddar-fries",
        name="بطاطس شيدر",
        description="بطاطس مقلية مع شيدر",
        categorySlug="sides",
        basePrice=1700,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="ranch-sauce",
        name="صوص رانش",
        description="صوص رانش",
        categorySlug="sides",
        basePrice=1200,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="texas-sauce",
        name="صوص تكساس",
        description="صوص تكساس",
        categorySlug="sides",
        basePrice=1300,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="cheesy-sauce",
        name="صوص تشيزي",
        description="صوص جبنة",
        categorySlug="sides",
        basePrice=1400,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    CatalogProduct(
        slug="cheese-sauce",
        name="صوص جبنة",
        description="صوص جبنة خالص",
        categorySlug="sides",
        basePrice=1100,
        variants=[],
        isFeatured=False,
        sortOrder=5,
    ),
    CatalogProduct(
        slug="french-fries",
        name="بطاطس فرنش فرايز",
        description="بطاطس فرنش فرايز",
        categorySlug="sides",
        basePrice=1500,
        variants=[],
        isFeatured=False,
        sortOrder=6,
    ),
    CatalogProduct(
        slug="juice",
        name="عصير",
        description="عصير فريش",
        categorySlug="sides",
        basePrice=1300,
        variants=[],
        isFeatured=False,
        sortOrder=7,
    ),
    CatalogProduct(
        slug="mineral-water",
        name="مياه معدنية",
        description="مياه معدنية",
        categorySlug="sides",
        basePrice=200,
        variants=[],
        isFeatured=False,
        sortOrder=8,
    ),
    CatalogProduct(
        slug="family-cola",
        name="كولا عائلي",
        description="كولا حجم عائلي",
        categorySlug="sides",
        basePrice=250,
        variants=[],
        isFeatured=False,
        sortOrder=9,
    ),
    # ==================== COMBOS & DESSERTS (6 products) ====================
    CatalogProduct(
        slug="combo-medium",
        name="كومبو وسط",
        description="كومبو عائلي-medium",
        categorySlug="combos",
        basePrice=6500,
        variants=[],
        isFeatured=False,
        sortOrder=1,
    ),
    CatalogProduct(
        slug="combo-large",
        name="كومبو كبير",
        description="كومبو عائلي-large",
        categorySlug="combos",
        basePrice=8500,
        variants=[],
        isFeatured=False,
        sortOrder=2,
    ),
    CatalogProduct(
        slug="combo-cheddar",
        name="كومبو شيدر",
        description="كومبو مع شيدر",
        categorySlug="combos",
        basePrice=7200,
        variants=[],
        isFeatured=False,
        sortOrder=3,
    ),
    CatalogProduct(
        slug="tiramisu",
        name="تراميسو",
        description="تراميسو الإيطالي",
        categorySlug="combos",
        basePrice=4500,
        variants=[],
        isFeatured=False,
        sortOrder=4,
    ),
    CatalogProduct(
        slug="chocolate-mousse",
        name="شوكليت موس",
        description="شوكليت موس",
        categorySlug="combos",
        basePrice=5000,
        variants=[],
        isFeatured=False,
        sortOrder=5,
    ),
    CatalogProduct(
        slug="trifle",
        name="تراي فل",
        description="تراي فل إنجليزي",
        categorySlug="combos",
        basePrice=5500,
        variants=[],
        isFeatured=False,
        sortOrder=6,
    ),
]


def get_products_by_category(category_slug: str) -> List[CatalogProduct]:
    """Get all products in a given category."""
    return [p for p in PRODUCTS if p.categorySlug == category_slug]


def get_all_products() -> List[CatalogProduct]:
    """Get all products."""
    return PRODUCTS


def get_categories() -> List[CatalogCategory]:
    """Get all categories."""
    return CATEGORIES


# Export for backward compatibility
categories = CATEGORIES
products = PRODUCTS

# Export the helper function
getProductsByCategory = get_products_by_category