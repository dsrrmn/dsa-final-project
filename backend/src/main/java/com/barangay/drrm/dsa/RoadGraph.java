package com.barangay.drrm.dsa;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Undirected weighted graph stored as an adjacency list. */
public class RoadGraph {

    public record Edge(String to, double weightKm) {}

    private final Map<String, double[]> positions = new HashMap<>();
    private final Map<String, List<Edge>> adjacency = new HashMap<>();

    public void addNode(String id, double lat, double lng) {
        positions.put(id, new double[]{lat, lng});
        adjacency.put(id, new ArrayList<>());
    }

    /** Adds a two-way road. Its weight is the straight-line length between the two nodes. */
    public void addRoad(String a, String b) {
        double[] pa = positions.get(a);
        double[] pb = positions.get(b);
        double km = Geo.haversineKm(pa[0], pa[1], pb[0], pb[1]);
        adjacency.get(a).add(new Edge(b, km));
        adjacency.get(b).add(new Edge(a, km));
    }

    public List<Edge> neighbors(String id) { return adjacency.getOrDefault(id, List.of()); }
    public Iterable<String> nodeIds() { return positions.keySet(); }
    public double[] position(String id) { return positions.get(id); }

    /** The road node closest to a point (linear scan, O(V)). */
    public String nearestNode(double lat, double lng) {
        String best = null;
        double bestKm = Double.MAX_VALUE;
        for (String id : positions.keySet()) {
            double[] p = positions.get(id);
            double km = Geo.haversineKm(lat, lng, p[0], p[1]);
            if (km < bestKm) { bestKm = km; best = id; }
        }
        return best;
    }
}