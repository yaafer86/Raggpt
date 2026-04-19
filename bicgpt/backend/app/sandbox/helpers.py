"""Helper module staged into the code-interpreter sandbox on every invocation.

The file is uploaded as `helpers.py` via the client's `FileInput` list. Any
python_run code written by the LLM (and every composer invocation) imports it
as `import helpers`.

All functions write to the current working directory so the code-interpreter's
file-capture step returns them as emitted files.
"""

from __future__ import annotations

import io
import json
import os
from typing import Any


def savefig(fig: Any, name: str, dpi: int = 110) -> str:
    """Write a matplotlib figure to `name` (PNG). Caps dpi to keep files small."""
    fig.savefig(name, dpi=dpi, bbox_inches="tight")
    try:
        import matplotlib.pyplot as plt

        plt.close(fig)
    except Exception:
        pass
    return name


def save_table(rows: list[list], name: str) -> str:
    import csv

    with open(name, "w", newline="") as fh:
        csv.writer(fh).writerows(rows)
    return name


def _exec_chart(chart_code: str) -> bytes:
    """Run user-supplied chart_code, expect variable `fig` -> return PNG bytes."""
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    scope: dict[str, Any] = {"plt": plt}
    exec(chart_code, scope, scope)
    fig = scope.get("fig")
    if fig is None:
        raise ValueError("chart_code did not assign a `fig` variable")
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")
    plt.close(fig)
    return buf.getvalue()


def compose_docx(spec: dict, out_name: str = "dashboard.docx") -> str:
    from docx import Document
    from docx.shared import Inches

    doc = Document()
    doc.add_heading(spec["title"], level=0)
    if spec.get("subtitle"):
        doc.add_paragraph(spec["subtitle"]).italic = True

    for section in spec["sections"]:
        doc.add_heading(section["heading"], level=1)
        doc.add_paragraph(section.get("commentary", ""))

        png = _exec_chart(section["chart_code"])
        doc.add_picture(io.BytesIO(png), width=Inches(6.0))

        table = section.get("data_table")
        if table:
            t = doc.add_table(rows=len(table), cols=len(table[0]))
            t.style = "Light List Accent 1"
            for r, row in enumerate(table):
                for c, val in enumerate(row):
                    t.cell(r, c).text = str(val)

    doc.save(out_name)
    return out_name


def compose_pptx(spec: dict, out_name: str = "dashboard.pptx") -> str:
    from pptx import Presentation
    from pptx.util import Inches, Pt

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    title_slide = prs.slides.add_slide(prs.slide_layouts[0])
    title_slide.shapes.title.text = spec["title"]
    if spec.get("subtitle"):
        title_slide.placeholders[1].text = spec["subtitle"]

    for section in spec["sections"]:
        slide = prs.slides.add_slide(prs.slide_layouts[5])
        slide.shapes.title.text = section["heading"]

        png = _exec_chart(section["chart_code"])
        slide.shapes.add_picture(
            io.BytesIO(png),
            Inches(0.5),
            Inches(1.3),
            width=Inches(8.0),
            height=Inches(4.5),
        )

        tx = slide.shapes.add_textbox(
            Inches(8.8), Inches(1.3), Inches(4.2), Inches(5.5)
        ).text_frame
        tx.word_wrap = True
        p = tx.paragraphs[0]
        p.text = section.get("commentary", "")
        for r in p.runs:
            r.font.size = Pt(14)

    prs.save(out_name)
    return out_name


def compose_xlsx(spec: dict, out_name: str = "dashboard.xlsx") -> str:
    from openpyxl import Workbook
    from openpyxl.chart import BarChart, Reference

    wb = Workbook()
    wb.remove(wb.active)

    summary = wb.create_sheet("Summary")
    summary["A1"] = spec["title"]
    if spec.get("subtitle"):
        summary["A2"] = spec["subtitle"]
    for i, section in enumerate(spec["sections"], start=4):
        summary.cell(row=i, column=1, value=section["heading"])
        summary.cell(row=i, column=2, value=section.get("commentary", ""))

    for idx, section in enumerate(spec["sections"], start=1):
        ws = wb.create_sheet(f"Section {idx}")
        ws["A1"] = section["heading"]
        ws["A2"] = section.get("commentary", "")
        table = section.get("data_table")
        if not table:
            continue
        start_row = 4
        for r, row in enumerate(table):
            for c, val in enumerate(row):
                ws.cell(row=start_row + r, column=1 + c, value=val)

        if len(table) > 1 and len(table[0]) > 1:
            chart = BarChart()
            chart.title = section["heading"]
            data = Reference(
                ws,
                min_col=2,
                min_row=start_row,
                max_col=len(table[0]),
                max_row=start_row + len(table) - 1,
            )
            cats = Reference(
                ws,
                min_col=1,
                min_row=start_row + 1,
                max_row=start_row + len(table) - 1,
            )
            chart.add_data(data, titles_from_data=True)
            chart.set_categories(cats)
            ws.add_chart(chart, f"E{start_row}")

    wb.save(out_name)
    return out_name


def compose_pdf(spec: dict, out_name: str = "dashboard.pdf") -> str:
    """Render the spec as markdown with embedded PNGs and convert with pypandoc.

    Fallback: if pypandoc conversion fails (missing engine), synthesize the PDF
    via reportlab.
    """
    png_paths = []
    for i, section in enumerate(spec["sections"]):
        png = _exec_chart(section["chart_code"])
        path = f"_section_{i}.png"
        with open(path, "wb") as fh:
            fh.write(png)
        png_paths.append(path)

    lines = [f"# {spec['title']}", ""]
    if spec.get("subtitle"):
        lines += [f"*{spec['subtitle']}*", ""]
    for section, png_path in zip(spec["sections"], png_paths):
        lines.append(f"## {section['heading']}")
        lines.append("")
        lines.append(section.get("commentary", ""))
        lines.append("")
        lines.append(f"![]({png_path})")
        lines.append("")
        table = section.get("data_table")
        if table:
            header = "| " + " | ".join(str(v) for v in table[0]) + " |"
            sep = "| " + " | ".join("---" for _ in table[0]) + " |"
            lines.append(header)
            lines.append(sep)
            for row in table[1:]:
                lines.append("| " + " | ".join(str(v) for v in row) + " |")
            lines.append("")

    md = "\n".join(lines)

    try:
        import pypandoc

        pypandoc.convert_text(
            md,
            "pdf",
            format="md",
            outputfile=out_name,
            extra_args=["--pdf-engine=weasyprint"],
        )
        return out_name
    except Exception:
        return _compose_pdf_reportlab(spec, png_paths, out_name)
    finally:
        for p in png_paths:
            try:
                os.remove(p)
            except OSError:
                pass


def _compose_pdf_reportlab(spec: dict, png_paths: list[str], out_name: str) -> str:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import (
        Image,
        Paragraph,
        SimpleDocTemplate,
        Spacer,
        Table,
    )

    styles = getSampleStyleSheet()
    doc = SimpleDocTemplate(out_name, pagesize=A4)
    story: list = [Paragraph(spec["title"], styles["Title"])]
    if spec.get("subtitle"):
        story.append(Paragraph(spec["subtitle"], styles["Italic"]))
    story.append(Spacer(1, 12))

    for section, png_path in zip(spec["sections"], png_paths):
        story.append(Paragraph(section["heading"], styles["Heading1"]))
        story.append(Paragraph(section.get("commentary", ""), styles["BodyText"]))
        story.append(Spacer(1, 6))
        story.append(Image(png_path, width=420, height=236))
        table = section.get("data_table")
        if table:
            story.append(Spacer(1, 6))
            story.append(Table(table))
        story.append(Spacer(1, 12))

    doc.build(story)
    return out_name


def write_manifest(paths: list[str], name: str = "manifest.json") -> str:
    with open(name, "w") as fh:
        json.dump({"files": paths}, fh)
    return name
