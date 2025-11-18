"""
Report Generation Routes
Handles PDF and CSV report downloads for air quality data
"""
from fastapi import APIRouter, Query
from fastapi.responses import FileResponse, StreamingResponse
from datetime import datetime, timedelta
import csv
import io
from typing import Literal
import os

# Try to import reportlab for PDF generation
try:
    from reportlab.lib.pagesizes import letter
    from reportlab.pdfgen import canvas
    from reportlab.lib.utils import ImageReader
    from reportlab.lib import colors
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False
    print("Warning: reportlab not installed. PDF generation will be unavailable.")

router = APIRouter(prefix="/download", tags=["reports"])

# Store for recent readings (populated by main app)
recent_readings = []

def get_health_message(aqi: float) -> str:
    """Get health advice based on AQI value"""
    if aqi <= 50:
        return "Air quality is good. Enjoy outdoor activities!"
    elif aqi <= 100:
        return "Air quality is acceptable. Sensitive groups should limit prolonged outdoor exertion."
    elif aqi <= 150:
        return "Unhealthy for sensitive groups. General public should reduce prolonged outdoor exertion."
    elif aqi <= 200:
        return "Unhealthy. Everyone should avoid prolonged outdoor exertion."
    elif aqi <= 300:
        return "Very unhealthy. Everyone should avoid all outdoor exertion."
    else:
        return "Hazardous. Remain indoors and keep activity levels low."

@router.get("/report")
async def download_report(
    type: Literal["pdf", "csv"] = Query(default="csv", description="Report format: pdf or csv")
):
    """
    Download air quality report in PDF or CSV format
    
    Args:
        type: Report format - 'pdf' or 'csv'
    
    Returns:
        FileResponse or StreamingResponse with the report
    """
    if type == "pdf":
        if not PDF_AVAILABLE:
            return {"error": "PDF generation unavailable. Install reportlab: pip install reportlab"}
        return await generate_pdf_report()
    else:
        return await generate_csv_report()

async def generate_csv_report():
    """
    Generate CSV report with today's AQI data
    """
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        "Timestamp", 
        "AQI", 
        "PM2.5 (µg/m³)", 
        "CO2 (ppm)", 
        "Temperature (°C)", 
        "Humidity (%)",
        "Category",
        "Health Advice"
    ])
    
    # Get today's date
    today = datetime.now().date()
    
    # Filter readings from today
    today_readings = [
        r for r in recent_readings 
        if datetime.fromisoformat(r.get('timestamp', '')).date() == today
    ] if recent_readings else []
    
    # If no real data, generate sample data
    if not today_readings:
        now = datetime.now()
        for i in range(24):  # 24 hours of sample data
            ts = now - timedelta(hours=23-i)
            aqi = 45 + i * 2  # Sample increasing AQI
            pm25 = aqi * 0.8
            category = "Good" if aqi <= 50 else "Moderate" if aqi <= 100 else "Unhealthy"
            
            writer.writerow([
                ts.isoformat(),
                round(aqi, 1),
                round(pm25, 1),
                420 + i * 5,
                25 + (i % 5),
                65 - (i % 10),
                category,
                get_health_message(aqi)
            ])
    else:
        # Write actual data
        for reading in today_readings:
            aqi = reading.get('aqi', 0)
            writer.writerow([
                reading.get('timestamp', ''),
                round(aqi, 1),
                round(reading.get('pm2_5', 0), 1),
                round(reading.get('co2', 0), 1),
                round(reading.get('temperature', 0), 1),
                round(reading.get('humidity', 0), 1),
                reading.get('aqi_category', 'Unknown'),
                reading.get('health_advice', get_health_message(aqi))
            ])
    
    # Get CSV content
    output.seek(0)
    
    # Create filename with current date
    filename = f"air_quality_report_{datetime.now().strftime('%Y%m%d')}.csv"
    
    # Return as streaming response
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

async def generate_pdf_report():
    """
    Generate PDF report with today's AQI data and charts
    """
    # Create PDF in memory
    buffer = io.BytesIO()
    
    # Create PDF canvas
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Title
    c.setFont("Helvetica-Bold", 24)
    c.drawString(50, height - 50, "Air Quality Report")
    
    # Date
    c.setFont("Helvetica", 12)
    report_date = datetime.now().strftime("%B %d, %Y")
    c.drawString(50, height - 75, f"Generated on: {report_date}")
    
    # Draw separator line
    c.setStrokeColor(colors.HexColor("#2D6A4F"))
    c.setLineWidth(2)
    c.line(50, height - 85, width - 50, height - 85)
    
    # Get today's average AQI
    today = datetime.now().date()
    today_readings = [
        r for r in recent_readings 
        if datetime.fromisoformat(r.get('timestamp', '')).date() == today
    ] if recent_readings else []
    
    if today_readings:
        avg_aqi = sum(r.get('aqi', 0) for r in today_readings) / len(today_readings)
        avg_pm25 = sum(r.get('pm2_5', 0) for r in today_readings) / len(today_readings)
    else:
        # Sample data if no readings
        avg_aqi = 65
        avg_pm25 = 52
    
    # Summary Section
    y_position = height - 120
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, y_position, "Today's Summary")
    
    y_position -= 30
    c.setFont("Helvetica", 12)
    c.drawString(70, y_position, f"Average AQI: {round(avg_aqi, 1)}")
    
    y_position -= 20
    c.drawString(70, y_position, f"Average PM2.5: {round(avg_pm25, 1)} µg/m³")
    
    y_position -= 20
    category = "Good" if avg_aqi <= 50 else "Moderate" if avg_aqi <= 100 else "Unhealthy for Sensitive Groups" if avg_aqi <= 150 else "Unhealthy"
    c.drawString(70, y_position, f"Category: {category}")
    
    # Health Advice Box
    y_position -= 40
    c.setFont("Helvetica-Bold", 14)
    c.setFillColor(colors.HexColor("#2D6A4F"))
    c.drawString(50, y_position, "Health Recommendations")
    
    y_position -= 25
    c.setFont("Helvetica", 11)
    c.setFillColor(colors.black)
    
    health_msg = get_health_message(avg_aqi)
    # Wrap text
    max_width = width - 120
    words = health_msg.split()
    lines = []
    current_line = []
    
    for word in words:
        current_line.append(word)
        if c.stringWidth(' '.join(current_line), "Helvetica", 11) > max_width:
            current_line.pop()
            lines.append(' '.join(current_line))
            current_line = [word]
    if current_line:
        lines.append(' '.join(current_line))
    
    for line in lines:
        c.drawString(70, y_position, line)
        y_position -= 15
    
    # Data Table
    y_position -= 30
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y_position, "Recent Readings")
    
    y_position -= 25
    c.setFont("Helvetica-Bold", 10)
    c.drawString(50, y_position, "Time")
    c.drawString(150, y_position, "AQI")
    c.drawString(220, y_position, "PM2.5")
    c.drawString(290, y_position, "CO2")
    c.drawString(360, y_position, "Temp")
    c.drawString(430, y_position, "Humidity")
    
    y_position -= 5
    c.setStrokeColor(colors.grey)
    c.setLineWidth(1)
    c.line(50, y_position, width - 50, y_position)
    
    # Show last 10 readings or sample data
    display_readings = today_readings[-10:] if today_readings else []
    
    if not display_readings:
        # Generate sample data
        now = datetime.now()
        for i in range(10):
            ts = now - timedelta(hours=9-i)
            aqi = 45 + i * 2
            pm25 = aqi * 0.8
            
            display_readings.append({
                'timestamp': ts.isoformat(),
                'aqi': aqi,
                'pm2_5': pm25,
                'co2': 420 + i * 5,
                'temperature': 25 + (i % 5),
                'humidity': 65 - (i % 10)
            })
    
    c.setFont("Helvetica", 9)
    for reading in display_readings:
        y_position -= 18
        if y_position < 100:  # New page if needed
            c.showPage()
            y_position = height - 50
        
        time_str = datetime.fromisoformat(reading['timestamp']).strftime("%H:%M")
        c.drawString(50, y_position, time_str)
        c.drawString(150, y_position, str(round(reading.get('aqi', 0), 1)))
        c.drawString(220, y_position, str(round(reading.get('pm2_5', 0), 1)))
        c.drawString(290, y_position, str(round(reading.get('co2', 0), 1)))
        c.drawString(360, y_position, str(round(reading.get('temperature', 0), 1)))
        c.drawString(430, y_position, str(round(reading.get('humidity', 0), 1)) + "%")
    
    # Footer
    c.setFont("Helvetica-Oblique", 8)
    c.setFillColor(colors.grey)
    c.drawString(50, 30, "Air Quality Monitoring System - Real-time environmental data tracking")
    c.drawString(width - 150, 30, f"Page 1")
    
    # Save PDF
    c.save()
    
    # Get PDF content
    buffer.seek(0)
    
    # Create filename
    filename = f"air_quality_report_{datetime.now().strftime('%Y%m%d')}.pdf"
    
    # Return as streaming response
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

def update_recent_readings(reading: dict):
    """
    Update the recent readings cache (called from main app)
    Keep last 100 readings
    """
    recent_readings.append(reading)
    if len(recent_readings) > 100:
        recent_readings.pop(0)
