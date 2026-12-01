import re
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.auth import hash_password
from backend.database import AsyncSessionLocal
from backend.models import Category, Product, User


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


async def seed_database(db: AsyncSession | None = None):
    close_after = False
    if db is None:
        db = AsyncSessionLocal()
        close_after = True

    try:
        # 1. Seed Users (Admin, Seller, Buyer)
        users_spec = [
            ("AgriNivo Admin", "admin@agrinivo.com", "9876543210", "admin123", "admin"),
            ("Kisan Agro Traders", "seller@agrinivo.com", "9876543211", "seller123", "seller"),
            ("Ramesh Patel", "user@agrinivo.com", "7859899943", "user123", "user"),
        ]
        user_map: dict[str, User] = {}
        for full_name, email, phone, raw_pw, role in users_spec:
            u = await db.scalar(select(User).where(User.email == email))
            if not u:
                u = User(
                    full_name=full_name,
                    email=email,
                    phone=phone,
                    hashed_password=hash_password(raw_pw),
                    role=role,
                    is_active=True,
                )
                db.add(u)
                await db.flush()
            user_map[role] = u

        seller = user_map["seller"]

        # 2. Seed 8 Categories
        categories_spec = [
            ("Seeds", "High-germination vegetable, cereal & flower seeds"),
            ("Fertilizers", "Balanced NPK, micronutrients & bio-fertilizers"),
            ("Pesticides", "Effective organic & crop protection solutions"),
            ("Farming Tools", "Sprayers, hand tools & harvesting equipment"),
            ("Irrigation", "Water-saving drip & sprinkler irrigation kits"),
            ("Organic Products", "Pure vermicompost, organic compost & natural inputs"),
            ("Gardening", "Home garden tool sets & flower seed mixes"),
            ("Planting Materials", "Healthy grafted saplings & planting stock"),
        ]
        cat_map: dict[str, Category] = {}
        for name, desc in categories_spec:
            c = await db.scalar(select(Category).where(Category.name == name))
            if not c:
                c = Category(name=name, slug=_slugify(name), description=desc, image_url="")
                db.add(c)
                await db.flush()
            cat_map[name] = c

        # 3. Seed 12 Products matching agrinivo/js/data.js & assets/images/products/1.jpg..12.jpg
        products_spec = [
            (1, "Premium Tomato Seeds", "Seeds", 199.0, 149.0, 240, "50 g", "High-germination hybrid tomato seeds for healthy, high-yield crops."),
            (2, "Organic Vermicompost", "Organic Products", 399.0, 299.0, 120, "5 kg", "100% pure earthworm bio-fertilizer rich in humus and micronutrients."),
            (3, "NPK 19-19-19 Fertilizer", "Fertilizers", 649.0, 549.0, 86, "5 kg", "Water-soluble balanced NPK 19-19-19 fertilizer for rapid vegetative growth."),
            (4, "Neem Organic Pesticide", "Pesticides", 299.0, 249.0, 150, "1 L", "Cold-pressed neem oil organic pesticide for broad-spectrum pest control."),
            (5, "Agricultural Sprayer 16L", "Farming Tools", 2599.0, 1899.0, 34, "16 L", "Heavy-duty 16L knapsack manual sprayer with brass nozzle."),
            (6, "Drip Irrigation Kit", "Irrigation", 3499.0, 2499.0, 22, "1 acre", "Complete water-saving drip irrigation kit for 1 acre farmland."),
            (7, "Hybrid Maize Seeds", "Seeds", 449.0, 399.0, 310, "1 kg", "Drought-tolerant hybrid maize seeds with strong cob development."),
            (8, "Garden Hand Tool Set", "Gardening", 999.0, 699.0, 60, "5 pcs", "5-piece rust-resistant steel hand gardening tool set."),
            (9, "Bio Fertilizer Consortia", "Fertilizers", 399.0, 349.0, 9, "1 kg", "Liquid & carrier-based beneficial soil microbes for root strength."),
            (10, "Grafted Mango Sapling", "Planting Materials", 549.0, 449.0, 45, "1 plant", "Healthy nursery-grown grafted mango sapling ready for plantation."),
            (11, "Organic Jaggery Powder", "Organic Products", 249.0, 199.0, 200, "1 kg", "Chemical-free natural organic jaggery powder directly from farm."),
            (12, "Marigold Flower Seed Mix", "Gardening", 169.0, 129.0, 5, "25 g", "Vibrant multi-color marigold flower seeds ideal for farms & gardens."),
        ]

        for pid, name, cat_name, mrp, price, stock, unit, desc in products_spec:
            slug = _slugify(name)
            p = await db.scalar(select(Product).where(Product.slug == slug))
            if not p:
                db.add(
                    Product(
                        seller_id=seller.id,
                        category_id=cat_map[cat_name].id,
                        name=name,
                        slug=slug,
                        description=desc,
                        price=mrp,
                        discount_price=price,
                        stock=stock,
                        unit=unit,
                        image_main=f"assets/images/products/{pid}.jpg",
                        image_back=f"assets/images/products/{pid}_back.jpg",
                        image_use=f"assets/images/products/{pid}_use.jpg",
                        is_approved=True,
                    )
                )

        await db.commit()
    finally:
        if close_after:
            await db.close()


if __name__ == "__main__":
    import asyncio

    asyncio.run(seed_database())
