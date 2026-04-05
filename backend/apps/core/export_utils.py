"""
Shared export utilities for CSV and PDF generation.
"""

import csv
import io
from datetime import datetime
from django.http import HttpResponse
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, cm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle,
    Paragraph, Spacer, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

BRAND_COLOR = colors.HexColor('#6366F1')    # indigo
HEADER_COLOR = colors.HexColor('#F8FAFC')
BORDER_COLOR = colors.HexColor('#E2E8F0')


def build_csv_response(rows, headers, filename):
    """Build a CSV HTTP response with the given data."""
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    writer = csv.writer(response)
    writer.writerow(headers)
    for row in rows:
        writer.writerow(row)
    return response


def build_pdf_response(elements, filename, title, subtitle=''):
    """Build a PDF HTTP response with the given elements."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=1.5*cm,
        leftMargin=1.5*cm,
        topMargin=2*cm,
        bottomMargin=2*cm
    )
    styles = getSampleStyleSheet()

    # Title style
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Title'],
        fontSize=20,
        textColor=BRAND_COLOR,
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.grey,
        spaceAfter=20
    )

    story = []
    story.append(Paragraph(title, title_style))
    if subtitle:
        story.append(Paragraph(subtitle, subtitle_style))
    story.append(HRFlowable(
        width='100%', thickness=1,
        color=BRAND_COLOR, spaceAfter=20
    ))
    story.extend(elements)

    doc.build(story)
    buffer.seek(0)
    response = HttpResponse(
        buffer.read(),
        content_type='application/pdf'
    )
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


def format_datetime(dt):
    """Format a datetime object as YYYY-MM-DD HH:MM."""
    if not dt:
        return ''
    return dt.strftime('%Y-%m-%d %H:%M') if dt else ''


def format_date(d):
    """Format a date object as YYYY-MM-DD."""
    if not d:
        return ''
    return d.strftime('%Y-%m-%d') if d else ''
