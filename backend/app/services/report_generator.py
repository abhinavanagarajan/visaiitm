from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
import io
from datetime import datetime

class ReportGenerator:
    def generate_audit_report(self, events):
        """
        Generates a PDF audit report in memory.
        """
        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter
        
        # Header
        c.setFont("Helvetica-Bold", 24)
        c.setFillColor(colors.darkblue)
        c.drawString(50, height - 50, "ComplianceAI Audit Report")
        
        c.setFont("Helvetica", 12)
        c.setFillColor(colors.black)
        c.drawString(50, height - 70, f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
        c.drawString(50, height - 90, "CONFIDENTIAL - AUDITOR EYES ONLY")
        
        # Divider
        c.line(50, height - 100, width - 50, height - 100)
        
        # Content
        y = height - 130
        c.setFont("Helvetica-Bold", 14)
        c.drawString(50, y, "Recent Compliance Incidents")
        y -= 30
        
        c.setFont("Helvetica", 10)
        for event in events:
            if y < 50: # New page if needed
                c.showPage()
                y = height - 50
            
            cleaned_text = (event['text'][:80] + '...') if len(event['text']) > 80 else event['text']
            line = f"[{event['timestamp']}] {event['type'].upper()} - Risk Score: {event['score']}"
            c.drawString(60, y, line)
            y -= 15
            c.setFillColor(colors.gray)
            c.drawString(80, y, f"Context: {cleaned_text}")
            c.setFillColor(colors.black)
            y -= 25
            
        # Summary Section
        y -= 20
        c.setFont("Helvetica-Bold", 14)
        c.drawString(50, y, "AI Risk Analysis")
        y -= 30
        c.setFont("Helvetica", 10)
        c.drawString(50, y, "The system has detected multiple attempts to egress PII. Automated agents")
        y -= 15
        c.drawString(50, y, "have intervened and masked data in real-time. GitHub remediation was triggered.")
        
        c.save()
        buffer.seek(0)
        return buffer
