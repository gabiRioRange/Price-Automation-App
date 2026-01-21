import smtplib
import asyncio
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import settings


def _send_email_sync(recipient: str, subject: str, message: str) -> bool:
    """Enviar email de forma síncrona (executado em thread separada)"""
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = settings.EMAIL_FROM
        msg['To'] = recipient

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif;">
                <h2>🔔 Alerta de Preço</h2>
                <p>{message}</p>
                <hr>
                <small>Price Automation App</small>
            </body>
        </html>
        """

        msg.attach(MIMEText(html_content, 'html'))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)

        return True
    except Exception as e:
        print(f"Email error: {str(e)}")
        return False


async def send_email_alert(recipient: str, subject: str, message: str) -> bool:
    """Enviar alerta via email (assíncrono)"""
    if not all([settings.SMTP_HOST, settings.SMTP_USER, settings.SMTP_PASSWORD]):
        return False

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(
        None,
        _send_email_sync,
        recipient,
        subject,
        message
    )
