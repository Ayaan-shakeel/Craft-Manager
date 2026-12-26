from fastapi import FastAPI
from database import engine,Base
# from model.supplier_model import Supplier
# from model.stock_movement_model import StockMovement

from routers.customer_router import router as customer_router
from routers.dashboard_router import router as dashboard_router
from routers.order_router import router as order_router
from routers.user_router import router as user_router
from routers.inventory_router import router as inventory_router
from routers.notification_router import router as notification_router
from routers.supplier_router import router as supplier_router
from routers.purchase_router import router as purchase_router
from routers.purchase_return_router import router as purchase_return_router

from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="Craft Order Manager API",
    description="Backend API for managing customers and craft orders.",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:7000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],

)
Base.metadata.create_all(engine)
app.include_router(user_router)
app.include_router(customer_router)
app.include_router(dashboard_router)
app.include_router(order_router)
app.include_router(inventory_router)
app.include_router(notification_router)
app.include_router(supplier_router)
app.include_router(purchase_router)
app.include_router(purchase_return_router)
@app.get('/')
def home():
    return{"status":1,"message":"Hello World"}