import sys
import os
import random
import asyncio

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import delete
from app.database import async_session_maker
from app.models import Ingredient, BowlSet
from app.models import User
from app.core.security import hash_password
from sqlalchemy import select
# ============================================================
# ИНГРЕДИЕНТЫ (все из мок-данных с переводами)
# ============================================================

INGREDIENTS_DATA = [
    # --- Шаг 1: Основа ---
    {"id": "rice-white", "step": 1, "name_ru": "Рис белый", "name_en": "White rice", "description_ru": "Классическая база, нежный вкус", "description_en": "Classic base, mild taste", "emoji": "🍚", "weight": "150г", "calories": 180, "protein": 4.0, "fats": 1.0, "carbs": 38.0, "price": 50},
    {"id": "rice-brown", "step": 1, "name_ru": "Рис бурый", "name_en": "Brown rice", "description_ru": "Полезный, с ореховым оттенком", "description_en": "Healthy, nutty flavor", "emoji": "🌾", "weight": "150г", "calories": 165, "protein": 4.0, "fats": 1.5, "carbs": 34.0, "price": 60},
    {"id": "quinoa", "step": 1, "name_ru": "Киноа", "name_en": "Quinoa", "description_ru": "Суперфуд, богат белком", "description_en": "Superfood, rich in protein", "emoji": "🌱", "weight": "120г", "calories": 140, "protein": 5.0, "fats": 2.5, "carbs": 24.0, "price": 80},
    {"id": "noodle-rice", "step": 1, "name_ru": "Лапша рисовая", "name_en": "Rice noodles", "description_ru": "Легкая и воздушная", "description_en": "Light and airy", "emoji": "🍜", "weight": "140г", "calories": 160, "protein": 2.0, "fats": 0.5, "carbs": 36.0, "price": 55},
    {"id": "noodle-wheat", "step": 1, "name_ru": "Лапша пшеничная", "name_en": "Wheat noodles", "description_ru": "Плотная и сытная", "description_en": "Dense and hearty", "emoji": "🍝", "weight": "140г", "calories": 175, "protein": 6.0, "fats": 1.5, "carbs": 34.0, "price": 55},
    {"id": "noodle-egg", "step": 1, "name_ru": "Лапша яичная", "name_en": "Egg noodles", "description_ru": "Насыщенный вкус", "description_en": "Rich flavor", "emoji": "🥢", "weight": "140г", "calories": 190, "protein": 7.0, "fats": 3.0, "carbs": 33.0, "price": 65},
    {"id": "buckwheat", "step": 1, "name_ru": "Гречка", "name_en": "Buckwheat", "description_ru": "Классика здорового питания", "description_en": "Classic healthy choice", "emoji": "🌰", "weight": "130г", "calories": 155, "protein": 5.5, "fats": 2.0, "carbs": 30.0, "price": 50},
    
    # --- Шаг 2: Белок ---
    {"id": "chicken", "step": 2, "name_ru": "Курица гриль", "name_en": "Grilled chicken", "description_ru": "Нежное филе на гриле", "description_en": "Tender grilled fillet", "emoji": "🍗", "weight": "120г", "calories": 165, "protein": 31.0, "fats": 3.5, "carbs": 0.0, "price": 120},
    {"id": "salmon", "step": 2, "name_ru": "Лосось", "name_en": "Salmon", "description_ru": "Богат омега-3", "description_en": "Rich in omega-3", "emoji": "🐟", "weight": "130г", "calories": 250, "protein": 25.0, "fats": 16.0, "carbs": 0.0, "price": 180},
    {"id": "tuna", "step": 2, "name_ru": "Тунец", "name_en": "Tuna", "description_ru": "Постный и питательный", "description_en": "Lean and nutritious", "emoji": "🐠", "weight": "120г", "calories": 200, "protein": 30.0, "fats": 8.0, "carbs": 0.0, "price": 160},
    {"id": "tofu", "step": 2, "name_ru": "Тофу", "name_en": "Tofu", "description_ru": "Растительный белок", "description_en": "Plant-based protein", "emoji": "🧈", "weight": "140г", "calories": 120, "protein": 12.0, "fats": 7.0, "carbs": 3.0, "price": 90},
    {"id": "beef", "step": 2, "name_ru": "Говядина", "name_en": "Beef", "description_ru": "Сочная и сытная", "description_en": "Juicy and hearty", "emoji": "🥩", "weight": "130г", "calories": 220, "protein": 26.0, "fats": 12.0, "carbs": 0.0, "price": 150},
    {"id": "shrimp", "step": 2, "name_ru": "Креветки", "name_en": "Shrimp", "description_ru": "Нежные и ароматные", "description_en": "Tender and aromatic", "emoji": "🦐", "weight": "110г", "calories": 140, "protein": 24.0, "fats": 4.0, "carbs": 1.0, "price": 170},
    
    # --- Шаг 3: Овощи ---
    {"id": "cucumber", "step": 3, "name_ru": "Огурец", "name_en": "Cucumber", "description_ru": "Свежий и хрустящий", "description_en": "Fresh and crunchy", "emoji": "🥒", "weight": "60г", "calories": 10, "protein": 0.5, "fats": 0.0, "carbs": 2.0, "price": 20},
    {"id": "carrot", "step": 3, "name_ru": "Морковь маринованная", "name_en": "Pickled carrot", "description_ru": "Пряная и пикантная", "description_en": "Spicy and tangy", "emoji": "🥕", "weight": "50г", "calories": 25, "protein": 0.5, "fats": 0.0, "carbs": 6.0, "price": 25},
    {"id": "pepper", "step": 3, "name_ru": "Перец болгарский", "name_en": "Bell pepper", "description_ru": "Сочный и сладкий", "description_en": "Juicy and sweet", "emoji": "🫑", "weight": "70г", "calories": 20, "protein": 0.8, "fats": 0.2, "carbs": 4.0, "price": 30},
    {"id": "avocado", "step": 3, "name_ru": "Авокадо", "name_en": "Avocado", "description_ru": "Кремовый и питательный", "description_en": "Creamy and nutritious", "emoji": "🥑", "weight": "60г", "calories": 95, "protein": 1.0, "fats": 9.0, "carbs": 3.0, "price": 80},
    {"id": "lettuce", "step": 3, "name_ru": "Листья салата", "name_en": "Lettuce", "description_ru": "Свежая зелень", "description_en": "Fresh greens", "emoji": "🥬", "weight": "40г", "calories": 8, "protein": 0.5, "fats": 0.0, "carbs": 1.5, "price": 15},
    {"id": "tomato", "step": 3, "name_ru": "Помидоры черри", "name_en": "Cherry tomatoes", "description_ru": "Сладкие черри", "description_en": "Sweet cherry tomatoes", "emoji": "🍅", "weight": "70г", "calories": 15, "protein": 0.7, "fats": 0.2, "carbs": 3.0, "price": 25},
    {"id": "cucumber-crushed", "step": 3, "name_ru": "Битые огурцы", "name_en": "Smashed cucumber", "description_ru": "Острые и хрустящий", "description_en": "Spicy and crunchy", "emoji": "🥒", "weight": "60г", "calories": 12, "protein": 0.5, "fats": 0.0, "carbs": 2.5, "price": 25},
    {"id": "corn", "step": 3, "name_ru": "Кукуруза консерв.", "name_en": "Canned corn", "description_ru": "Сладкая и сочная", "description_en": "Sweet and juicy", "emoji": "🌽", "weight": "70г", "calories": 55, "protein": 2.0, "fats": 0.5, "carbs": 12.0, "price": 30},
    {"id": "mushrooms", "step": 3, "name_ru": "Грибы", "name_en": "Mushrooms", "description_ru": "Лесной аромат", "description_en": "Forest aroma", "emoji": "🍄", "weight": "70г", "calories": 20, "protein": 2.5, "fats": 0.3, "carbs": 3.0, "price": 35},
    
    # --- Шаг 4: Соус ---
    {"id": "ranch", "step": 4, "name_ru": "Йогуртовый ранч", "name_en": "Yogurt ranch", "description_ru": "Нежный и сливочный", "description_en": "Tender and creamy", "emoji": "🥛", "weight": "40г", "calories": 45, "protein": 2.0, "fats": 2.5, "carbs": 3.0, "price": 30},
    {"id": "umami", "step": 4, "name_ru": "Азиатский умами", "name_en": "Asian umami", "description_ru": "Глубокий и насыщенный", "description_en": "Deep and rich", "emoji": "🌊", "weight": "40г", "calories": 60, "protein": 1.0, "fats": 3.0, "carbs": 7.0, "price": 35},
    {"id": "pesto", "step": 4, "name_ru": "Зелёный песто-лайт", "name_en": "Light green pesto", "description_ru": "Ароматный и яркий", "description_en": "Aromatic and vibrant", "emoji": "🌿", "weight": "35г", "calories": 80, "protein": 1.5, "fats": 7.0, "carbs": 2.0, "price": 40},
    {"id": "kimchi", "step": 4, "name_ru": "Кимчи-йогурт", "name_en": "Kimchi yogurt", "description_ru": "Острый и пикантный", "description_en": "Spicy and tangy", "emoji": "🔥", "weight": "40г", "calories": 50, "protein": 2.5, "fats": 2.0, "carbs": 5.0, "price": 35},
    {"id": "tomyam", "step": 4, "name_ru": "Том ям", "name_en": "Tom yum", "description_ru": "Тайская острота", "description_en": "Thai spiciness", "emoji": "🍲", "weight": "40г", "calories": 55, "protein": 1.0, "fats": 3.5, "carbs": 4.0, "price": 35},
    {"id": "teriyaki", "step": 4, "name_ru": "Терияки", "name_en": "Teriyaki", "description_ru": "Сладкий и соленый", "description_en": "Sweet and salty", "emoji": "🍯", "weight": "40г", "calories": 65, "protein": 1.5, "fats": 0.5, "carbs": 14.0, "price": 30},
    
    # --- Шаг 5: Посыпка ---
    {"id": "sesame-white", "step": 5, "name_ru": "Кунжут белый", "name_en": "White sesame", "description_ru": "Нежный ореховый привкус", "description_en": "Mild nutty flavor", "emoji": "⚪", "weight": "15г", "calories": 40, "protein": 1.5, "fats": 3.5, "carbs": 1.0, "price": 20},
    {"id": "sesame-black", "step": 5, "name_ru": "Кунжут черный", "name_en": "Black sesame", "description_ru": "Насыщенный и хрустящий", "description_en": "Rich and crunchy", "emoji": "⚫", "weight": "15г", "calories": 40, "protein": 1.5, "fats": 3.5, "carbs": 1.0, "price": 20},
    {"id": "cashew", "step": 5, "name_ru": "Орешки кешью", "name_en": "Cashew nuts", "description_ru": "Сливочные орехи", "description_en": "Creamy nuts", "emoji": "🥜", "weight": "20г", "calories": 60, "protein": 2.0, "fats": 5.0, "carbs": 3.0, "price": 40},
    {"id": "seeds", "step": 5, "name_ru": "Микс семян", "name_en": "Seed mix", "description_ru": "Полезный хруст", "description_en": "Healthy crunch", "emoji": "🌰", "weight": "15г", "calories": 50, "protein": 2.0, "fats": 4.0, "carbs": 2.0, "price": 25},
    {"id": "nori", "step": 5, "name_ru": "Чипсы нори", "name_en": "Nori chips", "description_ru": "Морская хрусткость", "description_en": "Sea crispiness", "emoji": "🌊", "weight": "10г", "calories": 15, "protein": 1.5, "fats": 0.5, "carbs": 1.0, "price": 30},
]

# ============================================================
# ГОТОВЫЕ СЕТЫ (из мок-данных + генерация дополнительных)
# ============================================================

BASE_SETS = [
    # ---------- С КУРИЦЕЙ ----------
    {
        "id": "set-chicken-classic",
        "name_ru": "Фитнес с курицей",
        "name_en": "Chicken Fitness",
        "description_ru": "Классический боул с курицей гриль и свежими овощами",
        "description_en": "Classic bowl with grilled chicken and fresh vegetables",
        "emoji": "🍗",
        "category": "chicken",
        "tags": ["Хит"],
        "price": 420,
        "calories": 480,
        "protein": 34.0,
        "fats": 12.0,
        "carbs": 55.0,
        "ingredients": ["rice-brown", "chicken", "cucumber", "tomato", "lettuce", "ranch", "sesame-white"]
    },
    {
        "id": "set-chicken-teriyaki",
        "name_ru": "Курица терияки",
        "name_en": "Chicken Teriyaki",
        "description_ru": "Курица с лапшой и соусом терияки",
        "description_en": "Chicken with noodles and teriyaki sauce",
        "emoji": "🍱",
        "category": "chicken",
        "tags": [],
        "price": 450,
        "calories": 520,
        "protein": 33.0,
        "fats": 14.0,
        "carbs": 62.0,
        "ingredients": ["noodle-rice", "chicken", "pepper", "carrot", "corn", "teriyaki", "sesame-black"]
    },
    {
        "id": "set-chicken-avocado",
        "name_ru": "Курица с авокадо",
        "name_en": "Chicken with Avocado",
        "description_ru": "Сытный боул с курицей и авокадо на киноа",
        "description_en": "Hearty bowl with chicken and avocado on quinoa",
        "emoji": "🥑",
        "category": "chicken",
        "tags": ["Хит"],
        "price": 490,
        "calories": 540,
        "protein": 32.0,
        "fats": 22.0,
        "carbs": 48.0,
        "ingredients": ["quinoa", "chicken", "avocado", "cucumber", "lettuce", "pesto", "seeds"]
    },
    {
        "id": "set-chicken-buckwheat",
        "name_ru": "Гречка с курицей",
        "name_en": "Buckwheat with Chicken",
        "description_ru": "Традиционная гречка с курицей и грибами",
        "description_en": "Traditional buckwheat with chicken and mushrooms",
        "emoji": "🌰",
        "category": "chicken",
        "tags": [],
        "price": 400,
        "calories": 460,
        "protein": 36.0,
        "fats": 10.0,
        "carbs": 52.0,
        "ingredients": ["buckwheat", "chicken", "mushrooms", "pepper", "lettuce", "ranch"]
    },

    # ---------- С МОРЕПРОДУКТАМИ ----------
    {
        "id": "set-mediterranean",
        "name_ru": "Средиземноморский",
        "name_en": "Mediterranean",
        "description_ru": "Лосось с авокадо и песто на киноа",
        "description_en": "Salmon with avocado and pesto on quinoa",
        "emoji": "🥗",
        "category": "seafood",
        "tags": ["Хит", "Новинка"],
        "price": 590,
        "calories": 560,
        "protein": 30.0,
        "fats": 24.0,
        "carbs": 50.0,
        "ingredients": ["quinoa", "salmon", "avocado", "tomato", "lettuce", "pesto", "sesame-white"]
    },
    {
        "id": "set-thai-shrimp",
        "name_ru": "Тайский с креветками",
        "name_en": "Thai with Shrimp",
        "description_ru": "Креветки с рисовой лапшой и соусом том ям",
        "description_en": "Shrimp with rice noodles and tom yum sauce",
        "emoji": "🍤",
        "category": "seafood",
        "tags": ["Острый"],
        "price": 560,
        "calories": 500,
        "protein": 28.0,
        "fats": 14.0,
        "carbs": 58.0,
        "ingredients": ["noodle-rice", "shrimp", "pepper", "carrot", "cucumber-crushed", "tomyam", "nori"]
    },
    {
        "id": "set-tuna-bowl",
        "name_ru": "Тунец с рисом",
        "name_en": "Tuna with Rice",
        "description_ru": "Тунец с рисом и авокадо",
        "description_en": "Tuna with rice and avocado",
        "emoji": "🐟",
        "category": "seafood",
        "tags": [],
        "price": 520,
        "calories": 490,
        "protein": 33.0,
        "fats": 12.0,
        "carbs": 54.0,
        "ingredients": ["rice-white", "tuna", "cucumber", "avocado", "corn", "umami", "sesame-black"]
    },

    # ---------- ВЕГЕТАРИАНСКИЕ ----------
    {
        "id": "set-vegan-detox",
        "name_ru": "Веган-детокс",
        "name_en": "Vegan Detox",
        "description_ru": "Тофу с авокадо и песто на киноа",
        "description_en": "Tofu with avocado and pesto on quinoa",
        "emoji": "🌱",
        "category": "vegan",
        "tags": ["Хит"],
        "price": 380,
        "calories": 420,
        "protein": 16.0,
        "fats": 18.0,
        "carbs": 48.0,
        "ingredients": ["quinoa", "tofu", "avocado", "cucumber", "lettuce", "pesto", "seeds"]
    },
    {
        "id": "set-green-bowl",
        "name_ru": "Зелёный боул",
        "name_en": "Green Bowl",
        "description_ru": "Тофу с зеленью и авокадо на гречке",
        "description_en": "Tofu with greens and avocado on buckwheat",
        "emoji": "🥬",
        "category": "vegan",
        "tags": [],
        "price": 360,
        "calories": 380,
        "protein": 14.0,
        "fats": 14.0,
        "carbs": 46.0,
        "ingredients": ["buckwheat", "tofu", "lettuce", "cucumber", "avocado", "ranch", "sesame-white"]
    },
    {
        "id": "set-tofu-teriyaki",
        "name_ru": "Тофу терияки",
        "name_en": "Tofu Teriyaki",
        "description_ru": "Тофу с овощами и соусом терияки",
        "description_en": "Tofu with vegetables and teriyaki sauce",
        "emoji": "🧈",
        "category": "vegan",
        "tags": ["Новинка"],
        "price": 400,
        "calories": 450,
        "protein": 18.0,
        "fats": 16.0,
        "carbs": 56.0,
        "ingredients": ["noodle-wheat", "tofu", "pepper", "carrot", "corn", "teriyaki", "sesame-black"]
    },

    # ---------- ОСТРЫЕ ----------
    {
        "id": "set-kimchi-bowl",
        "name_ru": "Кимчи-боул",
        "name_en": "Kimchi Bowl",
        "description_ru": "Говядина с битыми огурцами и кимчи",
        "description_en": "Beef with smashed cucumber and kimchi",
        "emoji": "🌶️",
        "category": "spicy",
        "tags": ["Острый", "Хит"],
        "price": 480,
        "calories": 470,
        "protein": 26.0,
        "fats": 13.0,
        "carbs": 56.0,
        "ingredients": ["rice-white", "beef", "cucumber-crushed", "carrot", "corn", "kimchi", "sesame-black"]
    },
    {
        "id": "set-spicy-shrimp",
        "name_ru": "Острые креветки",
        "name_en": "Spicy Shrimp",
        "description_ru": "Креветки с яичной лапшой и том ям",
        "description_en": "Shrimp with egg noodles and tom yum",
        "emoji": "🔥",
        "category": "spicy",
        "tags": ["Острый"],
        "price": 540,
        "calories": 510,
        "protein": 27.0,
        "fats": 15.0,
        "carbs": 55.0,
        "ingredients": ["noodle-egg", "shrimp", "pepper", "cucumber-crushed", "mushrooms", "tomyam", "nori"]
    },
]

def generate_additional_sets(count=88):
    """Генерирует дополнительные сеты для пагинации"""
    sets = []
    
    bases = [i for i in INGREDIENTS_DATA if i["step"] == 1]
    proteins = [i for i in INGREDIENTS_DATA if i["step"] == 2]
    veggies = [i for i in INGREDIENTS_DATA if i["step"] == 3]
    sauces = [i for i in INGREDIENTS_DATA if i["step"] == 4]
    toppings = [i for i in INGREDIENTS_DATA if i["step"] == 5]

    categories = ["chicken", "seafood", "vegan", "spicy"]
    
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
    
    for i in range(count):
        cat = categories[i % 4]
        
        base = random.choice(bases)
        
        if cat == "chicken":
            protein = next(p for p in proteins if p["id"] == "chicken")
        elif cat == "seafood":
            protein = random.choice([p for p in proteins if p["id"] in ["salmon", "tuna", "shrimp"]])
        elif cat == "vegan":
            protein = next(p for p in proteins if p["id"] == "tofu")
        else:
            protein = random.choice([p for p in proteins if p["id"] in ["beef", "shrimp", "chicken"]])

        chosen_veggies = random.sample(veggies, min(3, len(veggies)))
        sauce = random.choice(sauces)
        topping = random.choice(toppings)

        all_ing = [base, protein] + chosen_veggies + [sauce, topping]
        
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

# ============================================================
# ФУНКЦИИ ЗАПИСИ В БД
# ============================================================

async def clear_tables(session: AsyncSession):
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
    all_sets = BASE_SETS + generate_additional_sets(88)
    for item in all_sets:
        session.add(BowlSet(**item))
    await session.commit()
    print(f"✅ Added {len(all_sets)} bowl sets ({len(BASE_SETS)} base + {len(all_sets) - len(BASE_SETS)} generated)")

async def seed_admin(session: AsyncSession):
    """Создает администратора по умолчанию, если его нет"""
    existing = await session.execute(select(User).where(User.email == "admin@bowly.ru"))
    if existing.scalar_one_or_none():
        print("⚠️ Admin already exists")
        return
    
    admin = User(
        email="admin@bowly.ru",
        hashed_password=hash_password("admin123"),
        name="Admin",
        role="admin",
    )
    session.add(admin)
    await session.commit()
    print("👑 Admin created: admin@bowly.ru / admin123")
async def main():
    print("🚀 Starting database seeding...")
    async with async_session_maker() as session:
        await clear_tables(session)
        await seed_ingredients(session)
        await seed_bowl_sets(session)
        await seed_admin(session) 
    print("🎉 Seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(main())