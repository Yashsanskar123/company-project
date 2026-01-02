from fastapi import FastAPI
from app.routers import search
from fastapi.middleware.cors import CORSMiddleware
from app.auth.auth_routes import router as auth_router
from app.orders.orders_routes import router as orders_router
from app.routers import ml
from app.routers.contact import router as contact_router
from app.routers.return_requests import router as return_router
from app.routers.invoice import router as invoice_router
from app.search.semantic_search import router as semantic_search_router
from app.search.autocomplete import router as autocomplete_router
from app.compare.compare_routes import router as compare_router
from app.routers import search_history
from app.routers import search_history_read

from app.routers import (
    health,
    categories,
    analytics,
    products,
    reviews,
    cart,
    orders
)

app = FastAPI(
    title="Smart Shopping Cart API",
    description="Backend APIs for Smart Shopping Cart (Amazon/Blinkit style)",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# ROUTER REGISTRATION
# --------------------------------------------------
app.include_router(health.router)
app.include_router(categories.router)
app.include_router(analytics.router)
app.include_router(products.router)
app.include_router(reviews.router)
app.include_router(cart.router)
app.include_router(orders_router)

app.include_router(orders.router)
app.include_router(search.router)
app.include_router(auth_router)
app.include_router(ml.router)
app.include_router(contact_router)

app.include_router(return_router)

app.include_router(invoice_router)
app.include_router(semantic_search_router)
app.include_router(autocomplete_router)
app.include_router(compare_router)
app.include_router(search_history.router)
app.include_router(search_history_read.router)
