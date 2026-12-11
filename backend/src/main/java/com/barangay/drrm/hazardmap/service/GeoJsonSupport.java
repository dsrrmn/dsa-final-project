package com.barangay.drrm.hazardmap.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.util.ArrayList;
import java.util.List;

/**
 * GeoJSON validation and geometry maths for zone boundaries. Pure Java (plus Jackson), no Spring.
 *
 * <p>Supports Polygon and MultiPolygon, coordinates as [longitude, latitude] per RFC 7946.
 * Anything else is rejected with an {@link IllegalArgumentException} whose message is safe to
 * show to the user. Unclosed rings are closed automatically; altitude values are dropped.
 *
 * <p>Not checked: self-intersecting rings or overlapping zones.
 */
public final class GeoJsonSupport {

    public static final int MAX_VERTICES = 50_000;

    private static final double MIN_RING_AREA_DEG2 = 1e-14;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private GeoJsonSupport() {
    }

    // ------------------------------------------------------------------ model

    public record Bounds(double minLng, double minLat, double maxLng, double maxLat) {

        public double width() {
            return maxLng - minLng;
        }

        public double height() {
            return maxLat - minLat;
        }

        public Bounds union(Bounds o) {
            return new Bounds(Math.min(minLng, o.minLng), Math.min(minLat, o.minLat),
                    Math.max(maxLng, o.maxLng), Math.max(maxLat, o.maxLat));
        }

        /** Grows the box by {@code fraction} of its width/height on every side. */
        public Bounds pad(double fraction) {
            double px = width() * fraction;
            double py = height() * fraction;
            return new Bounds(minLng - px, minLat - py, maxLng + px, maxLat + py);
        }

        public boolean contains(double lng, double lat) {
            return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat;
        }
    }

    /** First ring is the outer boundary, any further rings are holes. Every ring is closed. */
    public record Polygon(List<double[][]> rings) {

        public double[][] outer() {
            return rings.get(0);
        }

        public Bounds bounds() {
            double minLng = Double.POSITIVE_INFINITY;
            double minLat = Double.POSITIVE_INFINITY;
            double maxLng = Double.NEGATIVE_INFINITY;
            double maxLat = Double.NEGATIVE_INFINITY;
            for (double[] p : outer()) {
                minLng = Math.min(minLng, p[0]);
                maxLng = Math.max(maxLng, p[0]);
                minLat = Math.min(minLat, p[1]);
                maxLat = Math.max(maxLat, p[1]);
            }
            return new Bounds(minLng, minLat, maxLng, maxLat);
        }

        /** True when the point is inside the outer ring and not inside a hole. */
        public boolean contains(double lng, double lat) {
            if (!inRing(outer(), lng, lat)) {
                return false;
            }
            for (int i = 1; i < rings.size(); i++) {
                if (inRing(rings.get(i), lng, lat)) {
                    return false;
                }
            }
            return true;
        }

        /** Area centroid of the outer ring (good enough for placing a label). */
        public double[] centroid() {
            double[][] r = outer();
            double ox = r[0][0];
            double oy = r[0][1];
            double a = 0;
            double cx = 0;
            double cy = 0;
            for (int i = 0; i < r.length - 1; i++) {
                double x0 = r[i][0] - ox;
                double y0 = r[i][1] - oy;
                double x1 = r[i + 1][0] - ox;
                double y1 = r[i + 1][1] - oy;
                double cross = x0 * y1 - x1 * y0;
                a += cross;
                cx += (x0 + x1) * cross;
                cy += (y0 + y1) * cross;
            }
            a *= 0.5;
            if (Math.abs(a) < MIN_RING_AREA_DEG2) {
                Bounds b = bounds();
                return new double[]{(b.minLng() + b.maxLng()) / 2, (b.minLat() + b.maxLat()) / 2};
            }
            return new double[]{ox + cx / (6 * a), oy + cy / (6 * a)};
        }
    }

    // ---------------------------------------------------------------- parsing

    /**
     * Validates a GeoJSON Polygon, MultiPolygon or Feature wrapping one, and returns it parsed.
     *
     * @throws IllegalArgumentException if it is not valid
     */
    public static List<Polygon> parse(JsonNode node) {
        JsonNode geometry = unwrap(node);
        JsonNode typeNode = geometry.get("type");
        if (typeNode == null || !typeNode.isTextual()) {
            throw new IllegalArgumentException("geometry.type is required (Polygon or MultiPolygon)");
        }
        JsonNode coords = geometry.get("coordinates");
        if (coords == null || !coords.isArray() || coords.isEmpty()) {
            throw new IllegalArgumentException("geometry.coordinates must be a non-empty array");
        }
        int[] counter = {0};
        List<Polygon> polygons = new ArrayList<>();
        switch (typeNode.asText()) {
            case "Polygon" -> polygons.add(parsePolygon(coords, counter));
            case "MultiPolygon" -> {
                for (JsonNode polyCoords : coords) {
                    if (!polyCoords.isArray() || polyCoords.isEmpty()) {
                        throw new IllegalArgumentException("each MultiPolygon member must be a non-empty array of rings");
                    }
                    polygons.add(parsePolygon(polyCoords, counter));
                }
            }
            default -> throw new IllegalArgumentException(
                    "unsupported geometry type '" + typeNode.asText() + "'; only Polygon and MultiPolygon are accepted");
        }
        return polygons;
    }

    /** Validates and returns the normalized geometry as a JSON string, ready to store. */
    public static String normalizeToString(JsonNode node) {
        List<Polygon> polygons = parse(node);
        try {
            return MAPPER.writeValueAsString(toGeometry(polygons));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not serialize geometry", e);
        }
    }

    /** Parses a geometry string previously produced by {@link #normalizeToString}. */
    public static JsonNode readStored(String json) {
        try {
            return MAPPER.readTree(json);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Stored geometry is not valid JSON", e);
        }
    }

    public static List<Polygon> parseStored(String json) {
        return parse(readStored(json));
    }

    public static Bounds boundsOf(List<Polygon> polygons) {
        Bounds result = null;
        for (Polygon p : polygons) {
            Bounds b = p.bounds();
            result = result == null ? b : result.union(b);
        }
        if (result == null) {
            throw new IllegalArgumentException("no polygons");
        }
        return result;
    }

    // ---------------------------------------------------------------- internals

    private static JsonNode unwrap(JsonNode node) {
        if (node == null || node.isNull() || !node.isObject()) {
            throw new IllegalArgumentException("geometry must be a GeoJSON object");
        }
        JsonNode type = node.get("type");
        if (type != null && type.isTextual()) {
            if ("Feature".equals(type.asText())) {
                JsonNode inner = node.get("geometry");
                if (inner == null || inner.isNull() || !inner.isObject()) {
                    throw new IllegalArgumentException("the Feature has no geometry");
                }
                return inner;
            }
            if ("FeatureCollection".equals(type.asText())) {
                throw new IllegalArgumentException(
                        "send one Feature or one geometry per zone, not a FeatureCollection");
            }
        }
        return node;
    }

    private static Polygon parsePolygon(JsonNode ringsNode, int[] counter) {
        List<double[][]> rings = new ArrayList<>();
        for (JsonNode ringNode : ringsNode) {
            rings.add(parseRing(ringNode, counter));
        }
        return new Polygon(List.copyOf(rings));
    }

    private static double[][] parseRing(JsonNode ringNode, int[] counter) {
        if (!ringNode.isArray()) {
            throw new IllegalArgumentException("a polygon ring must be an array of [longitude, latitude] positions");
        }
        List<double[]> pts = new ArrayList<>(ringNode.size() + 1);
        for (JsonNode pos : ringNode) {
            if (!pos.isArray() || pos.size() < 2 || !pos.get(0).isNumber() || !pos.get(1).isNumber()) {
                throw new IllegalArgumentException("every position must be numeric [longitude, latitude]");
            }
            double lng = pos.get(0).doubleValue();
            double lat = pos.get(1).doubleValue();
            if (!Double.isFinite(lng) || !Double.isFinite(lat)) {
                throw new IllegalArgumentException("coordinates must be finite numbers");
            }
            if (lng < -180 || lng > 180) {
                throw new IllegalArgumentException("longitude " + lng + " is outside -180..180 (positions are [longitude, latitude])");
            }
            if (lat < -90 || lat > 90) {
                throw new IllegalArgumentException("latitude " + lat + " is outside -90..90 (positions are [longitude, latitude], check they are not swapped)");
            }
            counter[0]++;
            if (counter[0] > MAX_VERTICES) {
                throw new IllegalArgumentException("geometry has too many vertices (maximum " + MAX_VERTICES + ")");
            }
            pts.add(new double[]{lng, lat});
        }
        if (pts.size() < 3) {
            throw new IllegalArgumentException("a polygon ring needs at least 3 positions");
        }
        double[] first = pts.get(0);
        double[] last = pts.get(pts.size() - 1);
        if (first[0] != last[0] || first[1] != last[1]) {
            pts.add(new double[]{first[0], first[1]});
        }
        if (pts.size() < 4) {
            throw new IllegalArgumentException("a polygon ring needs at least 3 distinct positions");
        }
        if (Math.abs(signedArea(pts)) < MIN_RING_AREA_DEG2) {
            throw new IllegalArgumentException("a polygon ring has (almost) zero area");
        }
        return pts.toArray(new double[0][]);
    }

    private static double signedArea(List<double[]> ring) {
        double ox = ring.get(0)[0];
        double oy = ring.get(0)[1];
        double a = 0;
        for (int i = 0; i < ring.size() - 1; i++) {
            double x0 = ring.get(i)[0] - ox;
            double y0 = ring.get(i)[1] - oy;
            double x1 = ring.get(i + 1)[0] - ox;
            double y1 = ring.get(i + 1)[1] - oy;
            a += x0 * y1 - x1 * y0;
        }
        return a / 2;
    }

    private static boolean inRing(double[][] ring, double lng, double lat) {
        boolean inside = false;
        for (int i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            double xi = ring[i][0];
            double yi = ring[i][1];
            double xj = ring[j][0];
            double yj = ring[j][1];
            if ((yi > lat) != (yj > lat)
                    && lng < (xj - xi) * (lat - yi) / (yj - yi) + xi) {
                inside = !inside;
            }
        }
        return inside;
    }

    private static ObjectNode toGeometry(List<Polygon> polygons) {
        ObjectNode geometry = MAPPER.createObjectNode();
        if (polygons.size() == 1) {
            geometry.put("type", "Polygon");
            geometry.set("coordinates", polygonCoordinates(polygons.get(0)));
        } else {
            geometry.put("type", "MultiPolygon");
            ArrayNode all = geometry.putArray("coordinates");
            for (Polygon p : polygons) {
                all.add(polygonCoordinates(p));
            }
        }
        return geometry;
    }

    private static ArrayNode polygonCoordinates(Polygon polygon) {
        ArrayNode rings = MAPPER.createArrayNode();
        for (double[][] ring : polygon.rings()) {
            ArrayNode ringNode = rings.addArray();
            for (double[] p : ring) {
                ringNode.addArray().add(p[0]).add(p[1]);
            }
        }
        return rings;
    }
}
