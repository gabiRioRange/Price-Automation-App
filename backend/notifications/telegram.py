import httpx
from config import settings


async def send_telegram_alert(message: str, chat_id: str = None):
    """Enviar alerta via Telegram"""
    bot_token = settings.TELEGRAM_BOT_TOKEN
    chat_id = chat_id or settings.TELEGRAM_CHAT_ID

    if not bot_token or not chat_id:
        return False

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"https://api.telegram.org/bot{bot_token}/sendMessage",
                json={
                    "chat_id": chat_id,
                    "text": message,
                    "parse_mode": "Markdown",
                    "disable_web_page_preview": True
                },
                timeout=10
            )
            return response.status_code == 200
    except Exception as e:
        print(f"Telegram error: {str(e)}")
        return False