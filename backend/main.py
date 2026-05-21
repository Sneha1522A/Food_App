import os
import sys
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

# Add backend directory to system path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import get_db
from backend import models, auth

app = FastAPI(title="BiteSwift API Gateway", version="1.0.0")

# Enable CORS for frontend proxy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- PYDANTIC SCHEMAS ---

class UserRegister(BaseModel):
    fullName: str = Field(..., alias="fullName")
    email: str
    password: str
    role: str

    class Config:
        populate_by_name = True

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    fullName: str
    email: str
    role: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class MenuItemResponse(BaseModel):
    id: str
    restaurant_id: int
    name: str
    description: Optional[str] = None
    price: float
    image: Optional[str] = None
    category: Optional[str] = None

    class Config:
        from_attributes = True

class RestaurantResponse(BaseModel):
    id: int
    name: str
    cuisine: str
    image: Optional[str] = None
    rating: float
    delivery_time: Optional[str] = None
    offer: Optional[str] = None

    class Config:
        from_attributes = True

class OrderItemCreate(BaseModel):
    name: str
    price: float
    quantity: int

class OrderCreate(BaseModel):
    restaurant_name: str
    total_amount: float
    items: List[OrderItemCreate]

class OrderItemResponse(BaseModel):
    name: str
    price: float
    quantity: int

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    restaurant_name: str
    total_amount: float
    status: str
    created_at: str
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True

class MenuItemCreateUpdate(BaseModel):
    name: str
    price: float
    category: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None

# --- HELPERS ---

def get_user_restaurant(user: models.User, db: Session) -> models.Restaurant:
    """Helper to find the restaurant associated with a Restaurant owner."""
    # Toscana Pizzeria (id: 1) is mapped to restaurant@biteswift.com
    if user.email == "restaurant@biteswift.com":
        restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == 1).first()
        if restaurant:
            return restaurant
    
    # Try finding a restaurant whose name matches the user's name (e.g. if they registered custom)
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.name == user.full_name).first()
    if restaurant:
        return restaurant
        
    # Fallback to the first restaurant in database
    restaurant = db.query(models.Restaurant).first()
    if not restaurant:
        # Create a default restaurant if none exists
        restaurant = models.Restaurant(
            id=1,
            name="Toscana Pizzeria",
            cuisine="Italian • Pizza",
            rating=4.9,
            delivery_time="20-25 mins",
            offer="Free Delivery"
        )
        db.add(restaurant)
        db.commit()
        db.refresh(restaurant)
    return restaurant

# --- API ROUTES ---

@app.post("/api/register", status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(models.User).filter(models.User.email == user_data.email.strip().lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )
    
    # Create new user
    hashed_password = auth.get_password_hash(user_data.password)
    new_user = models.User(
        full_name=user_data.fullName,
        email=user_data.email.strip().lower(),
        hashed_password=hashed_password,
        role=user_data.role
    )
    
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create account: {str(e)}"
        )
    
    return {"message": "Registration successful"}

@app.post("/api/login", response_model=LoginResponse)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email.strip().lower()).first()
    if not user or not auth.verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email address or password"
        )
    
    # Create access token
    access_token = auth.create_access_token(data={"email": user.email, "role": user.role})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "fullName": user.full_name,
            "email": user.email,
            "role": user.role
        }
    }

@app.get("/api/restaurants", response_model=List[RestaurantResponse])
def get_restaurants(db: Session = Depends(get_db)):
    return db.query(models.Restaurant).all()

@app.get("/api/restaurants/{id}", response_model=RestaurantResponse)
def get_restaurant(id: int, db: Session = Depends(get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )
    return restaurant

@app.get("/api/restaurants/{id}/menu", response_model=List[MenuItemResponse])
def get_restaurant_menu(id: int, db: Session = Depends(get_db)):
    return db.query(models.MenuItem).filter(models.MenuItem.restaurant_id == id).all()

@app.post("/api/orders", status_code=status.HTTP_201_CREATED)
def place_order(order_data: OrderCreate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customer accounts can place orders"
        )
    
    new_order = models.Order(
        restaurant_name=order_data.restaurant_name,
        total_amount=order_data.total_amount,
        status="Pending",
        user_id=current_user.id
    )
    
    try:
        db.add(new_order)
        db.flush() # flush to generate new_order.id
        
        for item in order_data.items:
            order_item = models.OrderItem(
                order_id=new_order.id,
                name=item.name,
                price=item.price,
                quantity=item.quantity
            )
            db.add(order_item)
            
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to place order: {str(e)}"
        )
        
    return {"message": "Order placed successfully", "order_id": new_order.id}

@app.get("/api/orders/latest", response_model=OrderResponse)
def get_latest_order(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customer accounts have order tracking"
        )
    
    order = db.query(models.Order).filter(models.Order.user_id == current_user.id).order_by(models.Order.created_at.desc()).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No orders found for this user"
        )
    
    # Format created_at to string
    created_at_str = order.created_at.strftime("%I:%M %p")
    
    # Map model relationship items
    items_list = []
    for item in order.items:
        items_list.append(OrderItemResponse(name=item.name, price=item.price, quantity=item.quantity))
        
    return {
        "id": order.id,
        "restaurant_name": order.restaurant_name,
        "total_amount": order.total_amount,
        "status": order.status,
        "created_at": created_at_str,
        "items": items_list
    }

@app.get("/api/restaurant/orders", response_model=List[OrderResponse])
def get_restaurant_orders(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can access merchant console orders"
        )
    
    restaurant = get_user_restaurant(current_user, db)
    orders = db.query(models.Order).filter(models.Order.restaurant_name == restaurant.name).order_by(models.Order.created_at.desc()).all()
    
    formatted_orders = []
    for order in orders:
        created_at_str = order.created_at.strftime("%I:%M %p")
        items_list = [OrderItemResponse(name=item.name, price=item.price, quantity=item.quantity) for item in order.items]
        formatted_orders.append({
            "id": order.id,
            "restaurant_name": order.restaurant_name,
            "total_amount": order.total_amount,
            "status": order.status,
            "created_at": created_at_str,
            "items": items_list
        })
    return formatted_orders

@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id: int, status_update: dict, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can update order status"
        )
    
    new_status = status_update.get("status")
    if not new_status or new_status not in ["Pending", "Preparing", "Ready for Courier", "Delivered", "Rejected"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order status value"
        )
        
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
        
    order.status = new_status
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update status: {str(e)}"
        )
        
    return {"message": "Status updated successfully", "status": new_status}

# --- MENU CRUD OPERATIONS (RESTAURANT OWNER) ---

@app.post("/api/restaurants/{restaurant_id}/menu", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(restaurant_id: int, item_data: MenuItemCreateUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can manage menu items"
        )
    
    restaurant = get_user_restaurant(current_user, db)
    if restaurant.id != restaurant_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are unauthorized to modify this restaurant's menu"
        )
        
    # Generate unique menu item string ID
    last_item = db.query(models.MenuItem).filter(models.MenuItem.id.like(f"m{restaurant_id}_%")).order_by(models.MenuItem.id.desc()).first()
    if last_item:
        try:
            suffix = int(last_item.id.split("_")[1]) + 1
        except Exception:
            suffix = 99
    else:
        suffix = 1
    new_id = f"m{restaurant_id}_{suffix}"
    
    new_item = models.MenuItem(
        id=new_id,
        restaurant_id=restaurant_id,
        name=item_data.name,
        price=item_data.price,
        category=item_data.category or "Dishes",
        description=item_data.description or "",
        image=item_data.image or "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=200"
    )
    
    try:
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create menu item: {str(e)}"
        )
        
    return new_item

@app.put("/api/menu/{menu_item_id}", response_model=MenuItemResponse)
def update_menu_item(menu_item_id: str, item_data: MenuItemCreateUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can manage menu items"
        )
        
    menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == menu_item_id).first()
    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
        
    restaurant = get_user_restaurant(current_user, db)
    if menu_item.restaurant_id != restaurant.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are unauthorized to modify this restaurant's menu"
        )
        
    menu_item.name = item_data.name
    menu_item.price = item_data.price
    menu_item.category = item_data.category
    menu_item.description = item_data.description
    if item_data.image:
        menu_item.image = item_data.image
        
    try:
        db.commit()
        db.refresh(menu_item)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update menu item: {str(e)}"
        )
        
    return menu_item

@app.delete("/api/menu/{menu_item_id}")
def delete_menu_item(menu_item_id: str, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role.lower() != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can manage menu items"
        )
        
    menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == menu_item_id).first()
    if not menu_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
        
    restaurant = get_user_restaurant(current_user, db)
    if menu_item.restaurant_id != restaurant.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are unauthorized to modify this restaurant's menu"
        )
        
    try:
        db.delete(menu_item)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete menu item: {str(e)}"
        )
        
    return {"message": "Menu item deleted successfully", "id": menu_item_id}
