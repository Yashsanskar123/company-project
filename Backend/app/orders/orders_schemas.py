from pydantic import BaseModel
from typing import List
from datetime import datetime
from typing import List

class OrderItemCreate(BaseModel):
    product_id: str
    product_name: str
    price: float
    quantity: int


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]


class OrderResponse(BaseModel):
    order_id: int
    total_items: int
    total_amount: float

class OrderItemOut(BaseModel):
    product_name: str
    price: float
    quantity: int


class OrderOut(BaseModel):
    order_id: int
    created_at: datetime
    total_items: int
    total_amount: float
    items: List[OrderItemOut]