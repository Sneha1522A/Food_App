import os
import sys
from sqlalchemy import create_engine
from dotenv import load_dotenv

# Add backend directory to system path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import Base, engine, SessionLocal
from backend.models import User, Restaurant, MenuItem

import bcrypt

def get_password_hash(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode('utf-8')

def seed_db():
    # Load environment variables
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    load_dotenv(dotenv_path=env_path)

    # If it's MySQL, try to make sure the database exists before we create tables
    db_user = os.getenv("DB_USER", "root")
    db_password = os.getenv("DB_PASSWORD", "")
    db_host = os.getenv("DB_HOST", "127.0.0.1")
    db_port = os.getenv("DB_PORT", "3306")
    db_name = os.getenv("DB_NAME", "biteswift")

    try:
        # Connect to MySQL server (without database name) to check/create the db
        mysql_base_url = f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}"
        temp_engine = create_engine(mysql_base_url, connect_args={"connect_timeout": 2})
        with temp_engine.connect() as conn:
            conn.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
        print(f"Verified/Created MySQL database '{db_name}' successfully.")
    except Exception as e:
        print(f"Skipping MySQL DB pre-creation: {e}. (Likely using SQLite instead)")

    # Create tables
    Base.metadata.create_all(bind=engine)
    print("Database tables initialized.")

    db = SessionLocal()
    try:
        # Check if users already exist
        if db.query(User).first() is not None:
            print("Database already contains data. Skipping seeding.")
            return

        # Seed Users
        customer_user = User(
            full_name="Jane Doe",
            email="customer@biteswift.com",
            hashed_password=get_password_hash("password123"),
            role="Customer"
        )
        restaurant_user = User(
            full_name="BiteSwift Kitchen",
            email="restaurant@biteswift.com",
            hashed_password=get_password_hash("password123"),
            role="Restaurant"
        )
        db.add(customer_user)
        db.add(restaurant_user)

        # Seed Restaurants
        restaurants_data = [
            {
                "id": 1,
                "name": "Toscana Pizzeria",
                "cuisine": "Italian • Pizza",
                "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
                "rating": 4.9,
                "delivery_time": "20-25 mins",
                "offer": "Free Delivery"
            },
            {
                "id": 2,
                "name": "Zen Sushi Lounge",
                "cuisine": "Japanese • Sushi",
                "image": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600",
                "rating": 4.8,
                "delivery_time": "25-30 mins",
                "offer": "20% OFF Orders"
            },
            {
                "id": 3,
                "name": "Gourmet Patty Co.",
                "cuisine": "American • Burgers",
                "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600",
                "rating": 4.7,
                "delivery_time": "15-20 mins",
                "offer": "Buy 1 Get 1 Free"
            },
            {
                "id": 4,
                "name": "The Green Garden",
                "cuisine": "Healthy • Bowls",
                "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600",
                "rating": 4.6,
                "delivery_time": "15-22 mins",
                "offer": "10% OFF"
            },
            {
                "id": 5,
                "name": "Le Parisien Bistro",
                "cuisine": "French • Pastries",
                "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600",
                "rating": 4.8,
                "delivery_time": "10-15 mins",
                "offer": "Free Pastry"
            },
            {
                "id": 6,
                "name": "Le Spice Taj",
                "cuisine": "Indian • Indian",
                "image": "https://images.unsplash.com/photo-1585938338392-50a59970d2ee?auto=format&fit=crop&q=80&w=600",
                "rating": 4.9,
                "delivery_time": "30-35 mins",
                "offer": "Free Delivery"
            }
        ]

        for r_data in restaurants_data:
            restaurant = Restaurant(**r_data)
            db.add(restaurant)

        # Seed Menu Items
        menu_items_data = [
            # Toscana Pizzeria
            { "id": "m1_1", "restaurant_id": 1, "name": "Truffle Mushroom Pizza", "price": 18.99, "description": "Fresh truffles, wild forest mushrooms, creamy mozzarella, and white truffle oil base.", "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=200" },
            { "id": "m1_2", "restaurant_id": 1, "name": "Margherita DOC", "price": 14.50, "description": "San Marzano tomatoes, fresh buffalo mozzarella, sweet basil, and extra virgin olive oil.", "image": "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&q=80&w=200" },
            { "id": "m1_3", "restaurant_id": 1, "name": "Garlic Focaccia", "price": 8.00, "description": "Rosemary-infused flatbread brushed with garlic-infused butter and extra sea salt.", "image": "https://images.unsplash.com/photo-1579751001597-209ef54a11ba?auto=format&fit=crop&q=80&w=200" },
            { "id": "m1_4", "restaurant_id": 1, "name": "Tiramisu Classico", "price": 9.50, "description": "Espresso-soaked ladyfinger cookies layered with sweetened mascarpone cream.", "image": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=200" },
            
            # Zen Sushi Lounge
            { "id": "m2_1", "restaurant_id": 2, "name": "Dragon Roll", "price": 16.50, "description": "Broiled unagi eel and cucumber inside, wrapped in thin layers of avocado and sweet unagi glaze.", "image": "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&q=80&w=200" },
            { "id": "m2_2", "restaurant_id": 2, "name": "Spicy Tuna Deluxe", "price": 14.00, "description": "Spicy minced yellowfin tuna and cucumber, rolled with crispy panko crumbs.", "image": "https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&q=80&w=200" },
            { "id": "m2_3", "restaurant_id": 2, "name": "Tonkotsu Ramen", "price": 18.00, "description": "24-hour slow-cooked pork broth, wheat noodles, pork chashu belly, soft-boiled egg, and bamboo shoots.", "image": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&q=80&w=200" },
            { "id": "m2_4", "restaurant_id": 2, "name": "Miso Glazed Edamame", "price": 6.00, "description": "Steamed green soybean pods tossed in sweet-savory garlic miso glaze.", "image": "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=200" },
            
            # Gourmet Patty Co.
            { "id": "m3_1", "restaurant_id": 3, "name": "Double Wagyu Smash", "price": 15.50, "description": "Two smashed wagyu beef patties, melted sharp cheddar, sweet onions, house aioli on toasted brioche.", "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=200" },
            { "id": "m3_2", "restaurant_id": 3, "name": "Smoky Bacon Bourbon Burger", "price": 16.00, "description": "Crispy bacon, sweet bourbon BBQ sauce glaze, fried onion strings, and smoked gouda cheese.", "image": "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&q=80&w=200" },
            { "id": "m3_3", "restaurant_id": 3, "name": "Truffle Parm Fries", "price": 7.50, "description": "Hand-cut Idaho potato fries tossed in white truffle salt, aged parmesan, and parsley.", "image": "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=200" },
            { "id": "m3_4", "restaurant_id": 3, "name": "Double Chocolate Shake", "price": 6.50, "description": "Rich double chocolate ice cream blended with whole milk and whipped cocoa cream.", "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=200" },
            
            # The Green Garden
            { "id": "m4_1", "restaurant_id": 4, "name": "Avocado Quinoa Bowl", "price": 14.50, "description": "Tri-color quinoa, sliced fresh avocado, cherry tomatoes, roasted chickpeas, and tahini drizzle.", "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=200" },
            { "id": "m4_2", "restaurant_id": 4, "name": "Citrus Beet Salad", "price": 13.00, "description": "Slow-roasted beets, orange segments, fresh goat cheese crumbles, and baby spinach.", "image": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=200" },
            { "id": "m4_3", "restaurant_id": 4, "name": "Cold Pressed Ginger Greens", "price": 6.50, "description": "Freshly pressed organic kale, spinach, green apple, and spicy ginger juice.", "image": "https://images.unsplash.com/photo-1610970881699-44a5587caaec?auto=format&fit=crop&q=80&w=200" },
            
            # Le Parisien Bistro
            { "id": "m5_1", "restaurant_id": 5, "name": "Butter Croissant", "price": 4.50, "description": "Flaky, buttery multi-layered traditional pastry made with premium French butter.", "image": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200" },
            { "id": "m5_2", "restaurant_id": 5, "name": "Pain au Chocolat", "price": 5.00, "description": "Classic sweet pastry rolled with two chocolate batons.", "image": "https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&q=80&w=200" },
            { "id": "m5_3", "restaurant_id": 5, "name": "Cafe au Lait", "price": 4.00, "description": "Fresh double espresso shot served with warm steamed milk.", "image": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200" },
            
            # Le Spice Taj
            { "id": "m6_1", "restaurant_id": 6, "name": "Butter Chicken (Murgh Makhani)", "price": 18.50, "description": "Tandoori-grilled chicken pieces simmered in cream, mild butter spices, and tomato gravy.", "image": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&q=80&w=200" },
            { "id": "m6_2", "restaurant_id": 6, "name": "Garlic Naan Basket", "price": 4.50, "description": "Freshly baked tandoor clay flatbread brushed generously with warm garlic ghee.", "image": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=200" },
            { "id": "m6_3", "restaurant_id": 6, "name": "Vegetable Samosas (3 pcs)", "price": 7.00, "description": "Crispy fried pastries filled with cumin potatoes and green peas, served with sweet tamarind sauce.", "image": "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=200" }
        ]

        for m_data in menu_items_data:
            menu_item = MenuItem(**m_data)
            db.add(menu_item)

        db.commit()
        print("Successfully seeded the database.")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
