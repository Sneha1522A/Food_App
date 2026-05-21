from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(50), nullable=False) # "Customer" or "Restaurant"

class Restaurant(Base):
    __tablename__ = 'restaurants'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    cuisine = Column(String(100), nullable=False)
    image = Column(String(500))
    rating = Column(Float, default=4.5)
    delivery_time = Column(String(50))
    offer = Column(String(100))

class MenuItem(Base):
    __tablename__ = 'menu_items'
    id = Column(String(50), primary_key=True, index=True) # string IDs matching frontend fallback data
    restaurant_id = Column(Integer, ForeignKey('restaurants.id'))
    name = Column(String(100), nullable=False)
    description = Column(String(300))
    price = Column(Float, nullable=False)
    image = Column(String(500))
    category = Column(String(100), nullable=True)

class Order(Base):
    __tablename__ = 'orders'
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    restaurant_name = Column(String(100), nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String(50), default="Pending") # "Pending", "Preparing", "Ready for Courier", "Delivered", "Rejected"
    created_at = Column(DateTime, default=datetime.utcnow)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=True) # Optional linking to a user

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = 'order_items'
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey('orders.id'))
    name = Column(String(100), nullable=False)
    price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")
