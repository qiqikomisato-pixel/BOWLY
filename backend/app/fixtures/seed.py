import sys
import os
import random
import asyncio

# Настраиваем пути для импорта
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import delete
from app.database import async_session_maker
from app.models import Ingredient, BowlSet

# --- 1. ДАННЫЕ ИНГРЕДИЕНТОВ (С ПЕРЕВОДОМ) ---
INGREDIENTS_DATA = [
    # Шаг 1: Основа
    {"id": "rice-white", "step": 1, "name_ru": "Рис белый", "name_en": "White rice", "description_ru": "Классическая база, нежный вкус", "description_en": "Classic base, mild taste", "emoji": "🍚", "weight": "150г", "calories": 180, "protein": 4.0, "fats": 1.0, "carbs": 38.0, "price": 50},
    {"id": "rice-brown", "step": 1, "name_ru": "Рис бурый", "name_en": "Brown rice", "description_ru": "Полезный, с ореховым оттенком", "description_en": "Healthy, nutty flavor", "emoji": "🌾", "weight": "150г", "calories": 165, "protein": 4.0, "fats": 1.5, "carbs": 34.0, "price": 60},
    {"id": "quinoa", "step": 1, "name_ru": "Киноа", "name_en": "Quinoa", "description_ru": "Суперфуд, богат белком", "description_en": "Superfood, rich in protein", "emoji": "🌱", "weight": "120г", "calories": 140, "protein": 5.0, "fats": 2.5, "carbs": 24.0, "price": 80},
    {"id": "noodle-rice", "step": 1, "name_ru": "Лапша рисовая", "name_en": "Rice noodles", "description_ru": "Легкая и воздушная", "description_en": "Light and airy", "emoji": "🍜", "weight": "140г", "calories": 160, "protein": 2.0, "fats": 0.5, "carbs": 36.0, "price": 55},
    
    # Шаг 2: Белок
    {"id": "chicken", "step": 2, "name_ru": "Курица гриль", "name_en": "Grilled chicken", "description_ru": "Нежное филе на гриле", "description_en": "Tender grilled fillet", "emoji": "🍗", "weight": "120г", "calories": 165, "protein": 31.0, "fats": 3.5, "carbs": 0.0, "price": 120},
    {"id": "salmon", "step": 2, "name_ru": "Лосось", "name_en": "Salmon", "description_ru": "Богат омега-3", "description_en": "Rich in omega-3", "emoji": "🐟", "weight": "130г", "calories": 250, "protein": 25.0, "fats": 16.0, "carbs": 0.0, "price": 180},
    {"id": "tofu", "step": 2, "name_ru": "Тофу", "name_en": "Tofu", "description_ru": "Растительный белок", "description_en": "Plant-based protein", "emoji": "🧈", "weight": "140г", "calories": 120, "protein": 12.0, "fats": 7.0, "carbs": 3.0, "price": 90},
    
    # Шаг 3: Овощи
    {"id": "cucumber", "step": 3, "name_ru": "Огурец", "name_en": "Cucumber", "description_ru": "Свежий и хрустящий", "description_en": "Fresh and crunchy", "emoji": "🥒", "weight": "60г", "calories": 10, "protein": 0.5, "fats": 0.0, "carbs": 2.0, "price": 20},
    {"id": "avocado", "step": 3, "name_ru": "Авокадо", "name_en": "Avocado", "description_ru": "Кремовый и питательный", "description_en": "Creamy and nutritious", "emoji": "🥑", "weight": "60г", "calories": 95, "protein": 1.0, "fats": 9.0, "carbs": 3.0, "price": 80},
    
    # Шаг 4: Соус
    {"id": "ranch", "step": 4, "name_ru": "Йогуртовый ранч", "name_en": "Yogurt ranch", "description_ru": "Нежный и сливочный", "description_en": "Tender and creamy", "emoji": "🥛", "weight": "40г", "calories": 45, "protein": 2.0, "fats": 2.5, "carbs": 3.0, "price": 30},
    {"id": "pesto", "step": 4, "name_ru": "Зелёный песто-лайт", "name_en": "Light green pesto", "description_ru": "Ароматный и яркий", "description_en": "Aromatic and vibrant", "emoji": "🌿", "weight": "35г", "calories": 80, "protein": 1.5, "fats": 7.0, "carbs": 2.0, "price": 40},
    
    # Шаг 5: Посыпка
    {"id": "sesame-white", "step": 5, "name_ru": "Кунжут белый", "name_en": "White sesame", "description_ru": "Нежный ореховый привкус", "description_en": "Mild nutty flavor", "emoji": "⚪", "weight": "15г", "calories": 40, "protein": 1.5, "fats": 3.5, "carbs": 1.0, "price": 20}
]

# --- 2. НАЗВАНИЯ СЕТОВ (С ПЕРЕВОДОМ) ---
SET_NAMES = {
    "chicken": {
        "ru": ["Фитнес с курицей", "Курица терияки", "Протеиновый буст", "Гриль-боул", "Куриный рай"],
        "en": ["Chicken Fitness", "Teriyaki Chicken", "Protein Boost", "Grill Bowl", "Chicken Heaven"]
    },
    "seafood": {
        "ru": ["Средиземноморский", "Тайский с креветками", "Лосось на киноа", "Тунец-боул", "Морской коктейль"],
        "en": ["Mediterranean", "Thai Shrimp", "Quinoa Salmon", "Tuna Bowl", "Seafood Cocktail"]
    },
    "vegan": {
        "ru": ["Веган-детокс", "Зелёный боул", "Тофу-терапия", "Растительный баланс", "Эко-боул"],
        "en": ["Vegan Detox", "Green Bowl", "Tofu Therapy", "Plant Balance", "Eco Bowl"]
    },
    "spicy": {
        "ru": ["Кимчи-боул", "Огненный дракон", "Острые креветки", "Спайси-микс", "Перечный буст"],
        "en": ["Kimchi Bowl", "Fire Dragon", "Spicy Shrimp", "Spicy Mix", "Pepper Boost"]
    }
}

def generate_sets(count=100):
    sets = []
    
    bases = [i for i in INGREDIENTS_DATA if i["step"] == 1]
    proteins = [i for i in INGREDIENTS_DATA if i["step"] == 2]
    veggies = [i for i in INGREDIENTS_DATA if i["step"] == 3]
    sauces = [i for i in INGREDIENTS_DATA if i["step"] == 4]
    toppings = [i for i in INGREDIENTS_DATA if i["step"] == 5]

    categories = ["chicken", "seafood", "vegan", "spicy"]
    
    for i in range(count):
        cat = categories[i % 4]
        
        base = random.choice(bases)
        
        if cat == "chicken":
            protein = next(p for p in proteins if p["id"] == "chicken")
        elif cat == "seafood":
            protein = random.choice([p for p in proteins if p["id"] in ["salmon", "tofu"]])
        elif cat == "vegan":
            protein = next(p for p in proteins if p["id"] == "tofu")
        else:
            protein = random.choice([p for p in proteins if p["id"] in ["chicken", "salmon"]])

        chosen_veggies = random.sample(veggies, min(3, len(veggies)))
        sauce = random.choice(sauces)
        topping = random.choice(toppings)

        all_ing = [base, protein] + chosen_veggies + [sauce, topping]
        
        # Генерация названий на двух языках
        name_ru = f"{SET_NAMES[cat]['ru'][i % len(SET_NAMES[cat]['ru'])]} #{i+1}"
        name_en = f"{SET_NAMES[cat]['en'][i % len(SET_NAMES[cat]['en'])]} #{i+1}"
        
        desc_ru = f"Идеально сбалансированный сет. Включает {base['name_ru'].lower()} и {protein['name_ru'].lower()}."
        desc_en = f"Perfectly balanced set. Includes {base['name_en'].lower()} and {protein['name_en'].lower()}."

        tags = ["Хит"] if i % 7 == 0 else (["Новинка"] if i % 11 == 0 else [])
        emoji_map = {"vegan": "🥗", "chicken": "🍗", "seafood": "🍤", "spicy": "🌶️"}

        sets.append({
            "id": f"set-gen-{i+1}",
            "name_ru": name_ru,
            "name_en": name_en,
            "description_ru": desc_ru,
            "description_en": desc_en,
            "emoji": emoji_map[cat],
            "category": cat,
            "tags": tags,
            "price": sum(x["price"] for x in all_ing),
            "calories": sum(x["calories"] for x in all_ing),
            "protein": float(sum(x["protein"] for x in all_ing)),
            "fats": float(sum(x["fats"] for x in all_ing)),
            "carbs": float(sum(x["carbs"] for x in all_ing)),
            "ingredients": [x["id"] for x in all_ing]
        })
        
    return sets

# --- 3. ФУНКЦИИ ЗАПИСИ В БД ---
async def clear_tables(session: AsyncSession):
    # Очищаем старые данные, чтобы не было дубликатов при повторном запуске
    await session.execute(delete(BowlSet))
    await session.execute(delete(Ingredient))
    await session.commit()
    print("🧹 Old data cleared.")

async def seed_ingredients(session: AsyncSession):
    for item in INGREDIENTS_DATA:
        session.add(Ingredient(**item))
    await session.commit()
    print(f"✅ Added {len(INGREDIENTS_DATA)} ingredients")

async def seed_bowl_sets(session: AsyncSession):
    sets_data = generate_sets(100)
    for item in sets_data:
        session.add(BowlSet(**item))
    await session.commit()
    print(f"✅ Added {len(sets_data)} bowl sets")

async def main():
    print("🚀 Starting database seeding...")
    async with async_session_maker() as session:
        await clear_tables(session)
        await seed_ingredients(session)
        await seed_bowl_sets(session)
    print("🎉 Seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())