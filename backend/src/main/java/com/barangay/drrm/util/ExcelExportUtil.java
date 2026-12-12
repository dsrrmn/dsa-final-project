package com.barangay.drrm.util;

import com.barangay.drrm.model.InventoryItem;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Lightweight pure-Java OOXML (.xlsx) generator for exporting inventory items to Excel
 * without external dependencies.
 */
public final class ExcelExportUtil {

    private ExcelExportUtil() {
    }

    public static byte[] exportInventoryToXlsx(List<InventoryItem> items) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos, StandardCharsets.UTF_8)) {

            writeEntry(zos, "[Content_Types].xml", contentTypesXml());
            writeEntry(zos, "_rels/.rels", rootRelsXml());
            writeEntry(zos, "xl/workbook.xml", workbookXml());
            writeEntry(zos, "xl/_rels/workbook.xml.rels", workbookRelsXml());
            writeEntry(zos, "xl/styles.xml", stylesXml());
            writeEntry(zos, "xl/worksheets/sheet1.xml", sheetXml(items));

            zos.finish();
            return baos.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Failed to generate Excel workbook", e);
        }
    }

    private static void writeEntry(ZipOutputStream zos, String name, String content) throws IOException {
        zos.putNextEntry(new ZipEntry(name));
        zos.write(content.getBytes(StandardCharsets.UTF_8));
        zos.closeEntry();
    }

    private static String contentTypesXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                  <Default Extension="xml" ContentType="application/xml"/>
                  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
                  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
                  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
                </Types>
                """;
    }

    private static String rootRelsXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
                </Relationships>
                """;
    }

    private static String workbookXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
                          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
                  <sheets>
                    <sheet name="Inventory" sheetId="1" r:id="rId1"/>
                  </sheets>
                </workbook>
                """;
    }

    private static String workbookRelsXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
                  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
                  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
                </Relationships>
                """;
    }

    private static String stylesXml() {
        return """
                <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
                <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
                  <fonts count="2">
                    <font><sz val="11"/><name val="Calibri"/></font>
                    <font><b/><sz val="11"/><name val="Calibri"/></font>
                  </fonts>
                  <fills count="2">
                    <fill><patternFill patternType="none"/></fill>
                    <fill><patternFill patternType="gray125"/></fill>
                  </fills>
                  <borders count="1">
                    <border><left/><right/><top/><bottom/><diagonal/></border>
                  </borders>
                  <cellStyleXfs count="1">
                    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
                  </cellStyleXfs>
                  <cellXfs count="2">
                    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
                    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
                  </cellXfs>
                </styleSheet>
                """;
    }

    private static String sheetXml(List<InventoryItem> items) {
        StringBuilder sb = new StringBuilder();
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>");
        sb.append("<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">");
        List<InventoryExportColumns.Column> columns = InventoryExportColumns.ALL;
        sb.append("<cols>");
        for (int c = 0; c < columns.size(); c++) {
            int width = Math.max(10, Math.min(30, columns.get(c).header().length() + 4));
            sb.append("<col min=\"").append(c + 1).append("\" max=\"").append(c + 1)
                    .append("\" width=\"").append(width).append("\" customWidth=\"1\"/>");
        }
        sb.append("</cols>");
        sb.append("<sheetData>");

        // Header row (row 1, bold style s="1")
        sb.append("<row r=\"1\">");
        for (int c = 0; c < columns.size(); c++) {
            sb.append(stringCell(colRef(c) + "1", columns.get(c).header(), true));
        }
        sb.append("</row>");

        int rowNum = 2;
        for (InventoryItem item : items) {
            sb.append("<row r=\"").append(rowNum).append("\">");
            for (int c = 0; c < columns.size(); c++) {
                InventoryExportColumns.Column column = columns.get(c);
                Object value = column.value().apply(item);
                String ref = colRef(c) + rowNum;
                if (column.numeric() && value instanceof Number number) {
                    sb.append(numberCell(ref, number instanceof java.math.BigDecimal decimal
                            ? decimal.stripTrailingZeros() : number));
                } else {
                    sb.append(stringCell(ref, value == null ? "" : value.toString(), false));
                }
            }
            sb.append("</row>");
            rowNum++;
        }

        sb.append("</sheetData></worksheet>");
        return sb.toString();
    }

    /** Spreadsheet column letters: 0 = A, 25 = Z, 26 = AA. */
    private static String colRef(int index) {
        StringBuilder ref = new StringBuilder();
        for (int n = index + 1; n > 0; n = (n - 1) / 26) {
            ref.insert(0, (char) ('A' + (n - 1) % 26));
        }
        return ref.toString();
    }

    private static String numberCell(String ref, Number value) {
        if (value == null) {
            return stringCell(ref, "", false);
        }
        return "<c r=\"" + ref + "\"><v>" + value + "</v></c>";
    }

    private static String stringCell(String ref, String value, boolean bold) {
        String safe = escapeXml(value != null ? value : "");
        String style = bold ? " s=\"1\"" : "";
        return "<c r=\"" + ref + "\" t=\"inlineStr\"" + style + "><is><t>" + safe + "</t></is></c>";
    }

    private static String escapeXml(String s) {
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
