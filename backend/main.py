from fastapi import FastAPI, WebSocket, Depends, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from scheduler.jobs import scheduled_scraping
from config import settings
import redis.asyncio as redis
import json
import asyncio

scheduler = AsyncIOScheduler()
active_connections: list[WebSocket] = []

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    from database import init_db
    await init_db()  # Criar tabelas se não existirem
    scheduler.add_job(scheduled_scraping, 'interval', hours=6)
    scheduler.start()
    app.state.redis = await redis.from_url(settings.REDIS_URL)
    yield
    # Shutdown
    scheduler.shutdown()
    await app.state.redis.close()

app = FastAPI(
    title="Price Automation API",
    version="1.0.0",
    description="Sistema de monitoramento de preços em e-commerces",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Price Automation API v1.0", "status": "online"}

# Incluir routers
from api.routes import products, prices, alerts
app.include_router(products.router, prefix="/api/products", tags=["products"])
app.include_router(prices.router, prefix="/api/prices", tags=["prices"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["alerts"])

# Endpoint de estatísticas global
@app.get("/api/stats")
async def get_global_stats(db = Depends(lambda: None)):
    """Alias para /api/products/stats/all"""
    from api.routes.products import get_stats
    from database import get_db

    # Obter sessão de banco manualmente
    async for db_session in get_db():
        return await get_stats(db_session)

# WebSocket para updates em tempo real
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            # Receber ping/pong do cliente
            data = await websocket.receive_text()
            message = json.loads(data)

            if message.get("type") == "ping":
                await websocket.send_json({"type": "pong", "timestamp": asyncio.get_event_loop().time()})

            elif message.get("type") == "subscribe_updates":
                # Enviar confirmação
                await websocket.send_json({
                    "type": "subscribed",
                    "message": "Conectado ao stream de atualizações"
                })

    except WebSocketDisconnect:
        active_connections.remove(websocket)
    except Exception as e:
        print(f"WebSocket error: {str(e)}")
        if websocket in active_connections:
            active_connections.remove(websocket)


async def broadcast_price_update(product_id: int, price: float, source: str):
    """Enviar atualização de preço para todos os clientes conectados"""
    message = {
        "type": "price_update",
        "product_id": product_id,
        "price": price,
        "source": source,
        "timestamp": asyncio.get_event_loop().time()
    }

    for connection in active_connections:
        try:
            await connection.send_json(message)
        except Exception as e:
            print(f"Error sending message: {str(e)}")


async def broadcast_alert(product_id: int, alert_message: str, alert_type: str):
    """Enviar alerta para todos os clientes conectados"""
    message = {
        "type": "alert",
        "product_id": product_id,
        "alert_type": alert_type,
        "message": alert_message,
        "timestamp": asyncio.get_event_loop().time()
    }

    for connection in active_connections:
        try:
            await connection.send_json(message)
        except Exception as e:
            print(f"Error sending alert: {str(e)}")
