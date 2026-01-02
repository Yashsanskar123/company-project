from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from app.db.session import get_connection
from decimal import Decimal
router = APIRouter(
    prefix="/invoice",
    tags=["Invoice"]
)

@router.get("/order/{order_id}")
def generate_invoice(order_id: int):
    conn = get_connection()
    cur = conn.cursor()

    # Fetch order
    cur.execute("""
        SELECT order_id, total_amount, created_at
        FROM orders
        WHERE order_id = %s
    """, (order_id,))
    order = cur.fetchone()

    if not order:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")

    # Fetch items
    cur.execute("""
        SELECT product_name, quantity, price
        FROM order_items
        WHERE order_id = %s
    """, (order_id,))
    items = cur.fetchall()

    cur.close()
    conn.close()

    # ---------- PDF ----------
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    x_margin = 40
    y = height - 40

    # ---------- COMPANY HEADER ----------
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(x_margin, y, "SmartCart Pvt Ltd")
    y -= 18

    pdf.setFont("Helvetica", 10)
    pdf.drawString(x_margin, y, "123 Tech Park, Bangalore, India")
    y -= 14
    pdf.drawString(x_margin, y, "GSTIN: 29ABCDE1234F1Z5")
    y -= 20

    # ---------- INVOICE META ----------
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawRightString(width - x_margin, height - 40, "TAX INVOICE")

    pdf.setFont("Helvetica", 10)
    pdf.drawRightString(
        width - x_margin,
        height - 60,
        f"Invoice No: INV-{order_id}-{datetime.now().year}"
    )
    pdf.drawRightString(
        width - x_margin,
        height - 75,
        f"Invoice Date: {datetime.now().strftime('%d %b %Y')}"
    )

    # Divider
    y -= 10
    pdf.line(x_margin, y, width - x_margin, y)
    y -= 25

    # ---------- ORDER DETAILS ----------
    pdf.setFont("Helvetica-Bold", 11)
    pdf.drawString(x_margin, y, "Order Details")
    y -= 15

    pdf.setFont("Helvetica", 10)
    pdf.drawString(x_margin, y, f"Order ID: {order[0]}")
    y -= 14
    pdf.drawString(
        x_margin,
        y,
        f"Order Date: {order[2].strftime('%d %b %Y')}"
    )
    y -= 20

    # ---------- ITEMS TABLE ----------
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(x_margin, y, "Product")
    pdf.drawString(300, y, "Qty")
    pdf.drawString(350, y, "Price")
    pdf.drawString(420, y, "Total")
    y -= 10

    pdf.line(x_margin, y, width - x_margin, y)
    y -= 15

    pdf.setFont("Helvetica", 10)

    subtotal = 0

    for name, qty, price in items:
        line_total = qty * price
        subtotal += line_total

        pdf.drawString(x_margin, y, name[:40])
        pdf.drawString(300, y, str(qty))
        pdf.drawString(350, y, f"₹{price}")
        pdf.drawString(420, y, f"₹{line_total}")
        y -= 14

    y -= 10
    pdf.line(x_margin, y, width - x_margin, y)
    y -= 20

    # ---------- PRICE BREAKDOWN ----------
    gst_rate = Decimal("0.18")
    gst = (subtotal * gst_rate).quantize(Decimal("0.01"))
    grand_total = (subtotal + gst).quantize(Decimal("0.01"))


    pdf.setFont("Helvetica-Bold", 11)
    pdf.drawRightString(420, y, "Subtotal:")
    pdf.drawString(450, y, f"₹{subtotal}")
    y -= 14

    pdf.setFont("Helvetica", 10)
    pdf.drawRightString(420, y, "GST (18%):")
    pdf.drawString(450, y, f"₹{gst}")
    y -= 14

    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawRightString(420, y, "Total:")
    pdf.drawString(450, y, f"₹{grand_total}")

    # ---------- FOOTER ----------
    y -= 40
    pdf.setFont("Helvetica", 9)
    pdf.drawCentredString(
        width / 2,
        y,
        "Thank you for shopping with SmartCart!"
    )
    y -= 12
    pdf.drawCentredString(
        width / 2,
        y,
        "This is a system generated invoice."
    )

    pdf.showPage()
    pdf.save()

    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=invoice_{order_id}.pdf"
        }
    )
