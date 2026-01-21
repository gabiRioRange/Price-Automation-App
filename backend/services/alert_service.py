from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models.product import Product
from models.alert import Alert, AlertType, AlertChannel
from models.price_history import PriceHistory
from notifications.telegram import send_telegram_alert
from notifications.email import send_email_alert
from datetime import datetime, timedelta


class AlertService:
    """Serviço de alertas"""

    async def check_and_create_alerts(
            self,
            product: Product,
            new_price: float,
            old_price: float,
            db: AsyncSession
    ):
        """Verificar condições e criar alertas"""
        alerts_to_create = []

        # 1. Queda de preço significativa (> 5%)
        if old_price and new_price < old_price * 0.95:
            alerts_to_create.append({
                'type': AlertType.PRICE_DROP,
                'message': f"💰 {product.name} caiu de R$ {old_price:.2f} para R$ {new_price:.2f}"
            })

        # 2. Preço alvo atingido
        if product.target_price and new_price <= product.target_price:
            alerts_to_create.append({
                'type': AlertType.TARGET_REACHED,
                'message': f"🎯 {product.name} atingiu seu preço alvo de R$ {product.target_price:.2f}!"
            })

        # 3. Produto voltou ao estoque
        if not product.in_stock and new_price:
            alerts_to_create.append({
                'type': AlertType.BACK_IN_STOCK,
                'message': f"✅ {product.name} voltou ao estoque por R$ {new_price:.2f}"
            })

        # Anti-spam: verificar se já enviou alerta recente
        recent_cutoff = datetime.utcnow() - timedelta(hours=24)
        result = await db.execute(
            select(Alert).where(
                Alert.product_id == product.id,
                Alert.sent == True,
                Alert.sent_at >= recent_cutoff
            )
        )
        recent_alerts = result.scalars().all()

        if recent_alerts:
            return  # Não enviar se já enviou nas últimas 24h

        # Criar alertas
        for alert_data in alerts_to_create:
            alert = Alert(
                product_id=product.id,
                alert_type=alert_data['type'],
                channel=AlertChannel.TELEGRAM,
                recipient="",  # Configurar conforme necessário
                message=alert_data['message']
            )
            db.add(alert)

        await db.commit()