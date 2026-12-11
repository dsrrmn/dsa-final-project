package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.service.GeoJsonSupport.Bounds;
import com.barangay.drrm.hazardmap.service.GeoJsonSupport.Polygon;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Ellipse2D;
import java.awt.geom.Line2D;
import java.awt.geom.Path2D;
import java.awt.geom.RoundRectangle2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.zip.Deflater;
import java.util.zip.DeflaterOutputStream;

/**
 * Draws a static hazard map snapshot (zones, evacuation centers, legend, scale bar, north arrow)
 * with Java2D. It needs no map tiles and no internet, which is the point of the offline download.
 *
 * <p>The map is drawn on a plain background (no street/satellite basemap). Needs a font
 * configuration on the server; see the README for the headless-Linux packages.
 */
public final class HazardMapRenderer {

    static {
        System.setProperty("java.awt.headless", "true");
    }

    private static final double METERS_PER_DEGREE_LAT = 111_195.0;
    private static final int[] SCALE_CANDIDATES_M =
            {10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000};

    private static final Color HEADER_BG = new Color(15, 23, 42);
    private static final Color HEADER_SUB = new Color(203, 213, 225);
    private static final Color MAP_BG = new Color(238, 242, 247);
    private static final Color MAP_BORDER = new Color(148, 163, 184);
    private static final Color TEXT_DARK = new Color(15, 23, 42);
    private static final Color TEXT_MUTED = new Color(71, 85, 105);
    private static final Color MARKER = new Color(37, 99, 235);

    private HazardMapRenderer() {
    }

    public record Zone(String name, ZoneType type, RiskLevel risk, List<Polygon> polygons) {
    }

    public record Marker(String label, double lng, double lat) {
    }

    public record Spec(String title, String subtitle, String footnote, Bounds viewport,
                       int width, List<Zone> zones, List<Marker> markers) {
    }

    public static BufferedImage render(Spec spec) {
        final int w = spec.width();
        final double f = w / 1600.0;
        final int margin = (int) Math.round(20 * f);
        final int headerH = (int) Math.round(80 * f);
        final int footerH = (int) Math.round(100 * f);

        final Bounds v = spec.viewport();
        final double cosLat = Math.max(0.01, Math.cos(Math.toRadians((v.minLat() + v.maxLat()) / 2)));
        final double dx = v.width() * cosLat;
        final double dy = v.height();

        final int mapW = w - 2 * margin;
        final int mapH = (int) Math.round(Math.min(Math.max(mapW * dy / dx, mapW * 0.35), mapW * 1.4));
        final int mapX = margin;
        final int mapY = headerH + margin;
        final int footerY = mapY + mapH + margin;
        final int h = footerY + footerH;

        // pixels per degree of latitude; longitude is scaled by cos(lat)
        final double scale = Math.min(mapW / dx, mapH / dy);
        final double offX = mapX + (mapW - dx * scale) / 2;
        final double offY = mapY + (mapH - dy * scale) / 2;

        BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
            g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);

            g.setColor(Color.WHITE);
            g.fillRect(0, 0, w, h);

            // header
            g.setColor(HEADER_BG);
            g.fillRect(0, 0, w, headerH);
            g.setColor(Color.WHITE);
            drawFitted(g, spec.title(), margin, (int) Math.round(headerH * 0.48), w - 2 * margin,
                    font(Font.BOLD, 30 * f));
            g.setColor(HEADER_SUB);
            drawFitted(g, spec.subtitle(), margin, (int) Math.round(headerH * 0.82), w - 2 * margin,
                    font(Font.PLAIN, 16 * f));

            // map background
            g.setColor(MAP_BG);
            g.fillRect(mapX, mapY, mapW, mapH);

            Projection p = new Projection(v, cosLat, scale, offX, offY);

            g.setClip(mapX, mapY, mapW, mapH);

            List<Zone> ordered = new ArrayList<>(spec.zones());
            // safe zones first so danger zones are drawn on top
            ordered.sort(Comparator.comparingInt(z -> z.type() == ZoneType.SAFE ? 0 : 1));
            for (Zone zone : ordered) {
                drawZone(g, zone, p, f);
            }
            g.setFont(font(Font.BOLD, 14 * f));
            for (Zone zone : ordered) {
                drawZoneLabel(g, zone, p, mapX, mapY, mapW, mapH);
            }
            g.setFont(font(Font.PLAIN, 13 * f));
            for (Marker m : spec.markers()) {
                drawMarker(g, m, p, f, mapX, mapY, mapW, mapH);
            }

            drawNorthArrow(g, mapX + mapW - (int) Math.round(40 * f), mapY + (int) Math.round(52 * f), f);
            drawScaleBar(g, mapX + (int) Math.round(20 * f), mapY + mapH - (int) Math.round(24 * f),
                    METERS_PER_DEGREE_LAT / scale, mapW, f);

            g.setClip(null);
            g.setColor(MAP_BORDER);
            g.setStroke(new BasicStroke((float) Math.max(1.5, 2 * f)));
            g.drawRect(mapX, mapY, mapW, mapH);

            drawLegend(g, margin, footerY, w - 2 * margin, f, spec.footnote());
        } finally {
            g.dispose();
        }
        return img;
    }

    // ------------------------------------------------------------------ drawing

    private static void drawZone(Graphics2D g, Zone zone, Projection p, double f) {
        Path2D.Double path = new Path2D.Double(Path2D.WIND_EVEN_ODD);
        for (Polygon polygon : zone.polygons()) {
            for (double[][] ring : polygon.rings()) {
                for (int i = 0; i < ring.length; i++) {
                    double x = p.x(ring[i][0]);
                    double y = p.y(ring[i][1]);
                    if (i == 0) {
                        path.moveTo(x, y);
                    } else {
                        path.lineTo(x, y);
                    }
                }
                path.closePath();
            }
        }
        Color base = Color.decode(zone.type().getColor());
        int alpha = (int) Math.round(255 * zone.type().fillOpacity(zone.risk()));
        g.setColor(new Color(base.getRed(), base.getGreen(), base.getBlue(), alpha));
        g.fill(path);
        g.setColor(base);
        g.setStroke(new BasicStroke((float) Math.max(1.5, 2.2 * f), BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.draw(path);
    }

    private static void drawZoneLabel(Graphics2D g, Zone zone, Projection p,
                                      int mapX, int mapY, int mapW, int mapH) {
        if (zone.name() == null || zone.name().isBlank() || zone.polygons().isEmpty()) {
            return;
        }
        // label the largest member polygon
        Polygon largest = zone.polygons().get(0);
        double largestArea = -1;
        for (Polygon polygon : zone.polygons()) {
            Bounds b = polygon.bounds();
            double area = b.width() * b.height();
            if (area > largestArea) {
                largestArea = area;
                largest = polygon;
            }
        }
        double[] c = largest.centroid();
        double x = p.x(c[0]);
        double y = p.y(c[1]);
        if (x < mapX || x > mapX + mapW || y < mapY || y > mapY + mapH) {
            return;
        }
        FontMetrics fm = g.getFontMetrics();
        int tx = (int) Math.round(x - fm.stringWidth(zone.name()) / 2.0);
        int ty = (int) Math.round(y + fm.getAscent() / 2.0 - 2);
        drawHalo(g, zone.name(), tx, ty, TEXT_DARK);
    }

    private static void drawMarker(Graphics2D g, Marker m, Projection p, double f,
                                   int mapX, int mapY, int mapW, int mapH) {
        double x = p.x(m.lng());
        double y = p.y(m.lat());
        if (x < mapX || x > mapX + mapW || y < mapY || y > mapY + mapH) {
            return;
        }
        double r = Math.max(6, 9 * f);
        g.setColor(Color.WHITE);
        g.fill(new Ellipse2D.Double(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4));
        g.setColor(MARKER);
        g.fill(new Ellipse2D.Double(x - r, y - r, 2 * r, 2 * r));
        g.setColor(Color.WHITE);
        g.setStroke(new BasicStroke((float) Math.max(2, 2.5 * f)));
        g.draw(new Line2D.Double(x - r * 0.5, y, x + r * 0.5, y));
        g.draw(new Line2D.Double(x, y - r * 0.5, x, y + r * 0.5));
        if (m.label() != null && !m.label().isBlank()) {
            FontMetrics fm = g.getFontMetrics();
            int tx = (int) Math.round(x + r + 6);
            int ty = (int) Math.round(y + fm.getAscent() / 2.0 - 2);
            drawHalo(g, m.label(), tx, ty, MARKER.darker());
        }
    }

    private static void drawNorthArrow(Graphics2D g, int cx, int top, double f) {
        double s = Math.max(0.8, f);
        Path2D.Double arrow = new Path2D.Double();
        arrow.moveTo(cx, top);
        arrow.lineTo(cx - 10 * s, top + 30 * s);
        arrow.lineTo(cx, top + 23 * s);
        arrow.lineTo(cx + 10 * s, top + 30 * s);
        arrow.closePath();
        g.setColor(TEXT_DARK);
        g.fill(arrow);
        g.setFont(font(Font.BOLD, 16 * f));
        FontMetrics fm = g.getFontMetrics();
        drawHalo(g, "N", cx - fm.stringWidth("N") / 2, top - 6, TEXT_DARK);
    }

    private static void drawScaleBar(Graphics2D g, int x, int y, double metersPerPixel, int mapW, double f) {
        int chosen = SCALE_CANDIDATES_M[0];
        for (int candidate : SCALE_CANDIDATES_M) {
            if (candidate / metersPerPixel <= mapW * 0.25) {
                chosen = candidate;
            }
        }
        int barPx = (int) Math.round(chosen / metersPerPixel);
        String label = chosen >= 1000 ? (chosen / 1000) + " km" : chosen + " m";

        g.setFont(font(Font.BOLD, 13 * f));
        FontMetrics fm = g.getFontMetrics();
        int pad = (int) Math.round(8 * f);
        int boxW = Math.max(barPx, fm.stringWidth(label)) + 2 * pad;
        int boxH = fm.getHeight() + (int) Math.round(18 * f);
        g.setColor(new Color(255, 255, 255, 215));
        g.fill(new RoundRectangle2D.Double(x - pad, y - boxH + pad, boxW, boxH, 8, 8));

        g.setColor(TEXT_DARK);
        g.setStroke(new BasicStroke((float) Math.max(2, 2.5 * f)));
        int tick = (int) Math.round(6 * f);
        g.drawLine(x, y, x + barPx, y);
        g.drawLine(x, y - tick, x, y + tick);
        g.drawLine(x + barPx, y - tick, x + barPx, y + tick);
        g.drawString(label, x, y - tick - 3);
    }

    private static void drawLegend(Graphics2D g, int x0, int y0, int maxW, double f, String footnote) {
        int swatch = (int) Math.round(22 * f);
        int gap = (int) Math.round(10 * f);
        int itemGap = (int) Math.round(34 * f);
        int rowY = y0 + (int) Math.round(10 * f);
        g.setFont(font(Font.PLAIN, 15 * f));
        FontMetrics fm = g.getFontMetrics();
        int textBase = rowY + (swatch + fm.getAscent() - fm.getDescent()) / 2;
        int x = x0;

        // safe
        x = swatchBox(g, x, rowY, swatch, Color.decode(ZoneType.SAFE.getColor()), ZoneType.SAFE.fillOpacity(null));
        g.setColor(TEXT_DARK);
        g.drawString("Safe zone", x + gap, textBase);
        x += gap + fm.stringWidth("Safe zone") + itemGap;

        // danger, one swatch per risk level
        Color danger = Color.decode(ZoneType.DANGER.getColor());
        int small = (int) Math.round(16 * f);
        for (RiskLevel level : RiskLevel.values()) {
            x = swatchBox(g, x, rowY + (swatch - small) / 2, small, danger, ZoneType.DANGER.fillOpacity(level));
            x += (int) Math.round(3 * f);
        }
        g.setColor(TEXT_DARK);
        String dangerText = "Danger zone (low to very high risk)";
        g.drawString(dangerText, x + gap, textBase);
        x += gap + fm.stringWidth(dangerText) + itemGap;

        // evacuation center
        double r = swatch / 2.0;
        double cx = x + r;
        double cy = rowY + r;
        g.setColor(MARKER);
        g.fill(new Ellipse2D.Double(cx - r, cy - r, 2 * r, 2 * r));
        g.setColor(Color.WHITE);
        g.setStroke(new BasicStroke((float) Math.max(2, 2.5 * f)));
        g.draw(new Line2D.Double(cx - r * 0.5, cy, cx + r * 0.5, cy));
        g.draw(new Line2D.Double(cx, cy - r * 0.5, cx, cy + r * 0.5));
        g.setColor(TEXT_DARK);
        g.drawString("Evacuation center", (int) Math.round(cx + r + gap), textBase);

        if (footnote != null && !footnote.isBlank()) {
            g.setColor(TEXT_MUTED);
            drawFitted(g, footnote, x0, y0 + (int) Math.round(76 * f), maxW, font(Font.PLAIN, 13 * f));
        }
    }

    private static int swatchBox(Graphics2D g, int x, int y, int size, Color base, double opacity) {
        g.setColor(Color.WHITE);
        g.fillRect(x, y, size, size);
        g.setColor(new Color(base.getRed(), base.getGreen(), base.getBlue(), (int) Math.round(255 * opacity)));
        g.fillRect(x, y, size, size);
        g.setColor(base);
        g.setStroke(new BasicStroke(1.5f));
        g.drawRect(x, y, size, size);
        return x + size;
    }

    // ------------------------------------------------------------------ text helpers

    private static Font font(int style, double size) {
        return new Font(Font.SANS_SERIF, style, 1).deriveFont(style, (float) Math.max(10.0, size));
    }

    /** Draws text, shrinking the font (down to 9 pt) and finally truncating so it fits maxWidth. */
    private static void drawFitted(Graphics2D g, String text, int x, int baseline, int maxWidth, Font font) {
        String t = text == null ? "" : text;
        Font fnt = font;
        FontMetrics fm = g.getFontMetrics(fnt);
        while (fm.stringWidth(t) > maxWidth && fnt.getSize2D() > 9f) {
            fnt = fnt.deriveFont(fnt.getSize2D() - 1f);
            fm = g.getFontMetrics(fnt);
        }
        while (fm.stringWidth(t) > maxWidth && t.length() > 4) {
            t = t.substring(0, t.length() - 4) + "...";
        }
        g.setFont(fnt);
        g.drawString(t, x, baseline);
    }

    /** Text with a white outline so it stays readable over coloured zones. */
    private static void drawHalo(Graphics2D g, String text, int x, int y, Color fg) {
        g.setColor(Color.WHITE);
        for (int ox = -2; ox <= 2; ox += 2) {
            for (int oy = -2; oy <= 2; oy += 2) {
                if (ox != 0 || oy != 0) {
                    g.drawString(text, x + ox, y + oy);
                }
            }
        }
        g.setColor(fg);
        g.drawString(text, x, y);
    }

    // ------------------------------------------------------------------ projection

    private record Projection(Bounds v, double cosLat, double scale, double offX, double offY) {
        double x(double lng) {
            return offX + (lng - v.minLng()) * cosLat * scale;
        }

        double y(double lat) {
            return offY + (v.maxLat() - lat) * scale;
        }
    }

    // ------------------------------------------------------------------ PDF output

    /**
     * Minimal one-page PDF writer: places a lossless (Flate-compressed RGB) image on an A4 page with a
     * small footer line. Written by hand so the module needs no PDF library.
     */
    public static final class SimplePdfWriter {

        private static final double A4_LONG = 842;
        private static final double A4_SHORT = 595;
        private static final double MARGIN = 20;
        private static final double FOOTER = 18;

        private SimplePdfWriter() {
        }

        /**
         * @param footer plain text; characters outside printable ASCII are replaced with '?'
         */
        public static byte[] fromImage(BufferedImage image, String footer) {
            try {
                return build(image, footer);
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        }

        private static byte[] build(BufferedImage image, String footer) throws IOException {
            final int iw = image.getWidth();
            final int ih = image.getHeight();

            final boolean landscape = iw >= ih;
            final double pw = landscape ? A4_LONG : A4_SHORT;
            final double ph = landscape ? A4_SHORT : A4_LONG;

            final double availW = pw - 2 * MARGIN;
            final double availH = ph - 2 * MARGIN - FOOTER;
            final double sc = Math.min(availW / iw, availH / ih);
            final double drawW = iw * sc;
            final double drawH = ih * sc;
            final double x = (pw - drawW) / 2;
            final double y = MARGIN + FOOTER + (availH - drawH) / 2;

            byte[] imageData = deflateRgb(image);

            String content = String.format(Locale.ROOT,
                    "q %.2f 0 0 %.2f %.2f %.2f cm /Im0 Do Q\n"
                            + "BT /F1 8 Tf %.2f %.2f Td (%s) Tj ET\n",
                    drawW, drawH, x, y, MARGIN, MARGIN, escape(footer));
            byte[] contentBytes = content.getBytes(StandardCharsets.ISO_8859_1);

            ByteArrayOutputStream out = new ByteArrayOutputStream(imageData.length + 2048);
            List<Integer> offsets = new ArrayList<>();

            out.write("%PDF-1.4\n".getBytes(StandardCharsets.ISO_8859_1));
            out.write(new byte[]{'%', (byte) 0xE2, (byte) 0xE3, (byte) 0xCF, (byte) 0xD3, '\n'});

            startObject(out, offsets);
            write(out, "<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

            startObject(out, offsets);
            write(out, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

            startObject(out, offsets);
            write(out, String.format(Locale.ROOT,
                    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.0f %.0f] "
                            + "/Resources << /XObject << /Im0 5 0 R >> /Font << /F1 6 0 R >> >> "
                            + "/Contents 4 0 R >>\nendobj\n", pw, ph));

            startObject(out, offsets);
            write(out, "<< /Length " + contentBytes.length + " >>\nstream\n");
            out.write(contentBytes);
            write(out, "endstream\nendobj\n");

            startObject(out, offsets);
            write(out, "<< /Type /XObject /Subtype /Image /Width " + iw + " /Height " + ih
                    + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length "
                    + imageData.length + " >>\nstream\n");
            out.write(imageData);
            write(out, "\nendstream\nendobj\n");

            startObject(out, offsets);
            write(out, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n");

            final int xrefOffset = out.size();
            final int objectCount = offsets.size() + 1;
            write(out, "xref\n0 " + objectCount + "\n");
            write(out, "0000000000 65535 f \n");
            for (int offset : offsets) {
                write(out, String.format(Locale.ROOT, "%010d 00000 n \n", offset));
            }
            write(out, "trailer\n<< /Size " + objectCount + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n");

            return out.toByteArray();
        }

        private static void startObject(ByteArrayOutputStream out, List<Integer> offsets) throws IOException {
            offsets.add(out.size());
            write(out, (offsets.size()) + " 0 obj\n");
        }

        private static void write(ByteArrayOutputStream out, String s) throws IOException {
            out.write(s.getBytes(StandardCharsets.ISO_8859_1));
        }

        /** Raw RGB rows, Flate-compressed, written row by row to keep memory use low. */
        private static byte[] deflateRgb(BufferedImage image) throws IOException {
            int w = image.getWidth();
            int h = image.getHeight();
            ByteArrayOutputStream compressed = new ByteArrayOutputStream(Math.max(1024, w * h / 4));
            // Deflater is only AutoCloseable from Java 25, so release its native memory with end().
            Deflater deflater = new Deflater(Deflater.BEST_SPEED);
            try {
                try (DeflaterOutputStream dos = new DeflaterOutputStream(compressed, deflater)) {
                    int[] row = new int[w];
                    byte[] bytes = new byte[w * 3];
                    for (int yy = 0; yy < h; yy++) {
                        image.getRGB(0, yy, w, 1, row, 0, w);
                        for (int xx = 0; xx < w; xx++) {
                            int argb = row[xx];
                            bytes[xx * 3] = (byte) (argb >> 16);
                            bytes[xx * 3 + 1] = (byte) (argb >> 8);
                            bytes[xx * 3 + 2] = (byte) argb;
                        }
                        dos.write(bytes);
                    }
                }
            } finally {
                deflater.end();
            }
            return compressed.toByteArray();
        }

        /** Escapes a PDF literal string and limits it to printable ASCII. */
        static String escape(String text) {
            if (text == null) {
                return "";
            }
            StringBuilder sb = new StringBuilder(text.length());
            for (int i = 0; i < text.length(); i++) {
                char c = text.charAt(i);
                if (c == '\\' || c == '(' || c == ')') {
                    sb.append('\\').append(c);
                } else if (c >= 32 && c <= 126) {
                    sb.append(c);
                } else {
                    sb.append('?');
                }
            }
            return sb.toString();
        }
    }
}
