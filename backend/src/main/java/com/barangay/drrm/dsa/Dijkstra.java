package com.barangay.drrm.dsa;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Dijkstra's algorithm with a binary min-heap: O((V + E) log V). */
public final class Dijkstra {

    private Dijkstra() {}

    public static class Result {
        private final String source;
        private final Map<String, Double> distKm;
        private final Map<String, String> previous;

        Result(String source, Map<String, Double> distKm, Map<String, String> previous) {
            this.source = source;
            this.distKm = distKm;
            this.previous = previous;
        }

        public double distanceTo(String target) {
            return distKm.getOrDefault(target, Double.POSITIVE_INFINITY);
        }

        /** Node ids from the source to the target, in order. Empty if unreachable. */
        public List<String> pathTo(String target) {
            if (Double.isInfinite(distanceTo(target))) return List.of();
            List<String> path = new ArrayList<>();
            String current = target;
            path.add(current);
            while (!current.equals(source)) {
                current = previous.get(current);
                if (current == null) return List.of();
                path.add(current);
            }
            Collections.reverse(path);
            return path;
        }
    }

    public static Result run(RoadGraph graph, String source) {
        Map<String, Double> dist = new HashMap<>();
        Map<String, String> previous = new HashMap<>();
        for (String id : graph.nodeIds()) dist.put(id, Double.POSITIVE_INFINITY);
        dist.put(source, 0.0);

        MinHeap<String> queue = new MinHeap<>();
        queue.push(source, 0);

        while (!queue.isEmpty()) {
            MinHeap.Entry<String> entry = queue.pop();
            String node = entry.value();
            double d = entry.priority();
            if (d > dist.get(node)) continue;     // stale entry: a shorter route was found later

            for (RoadGraph.Edge edge : graph.neighbors(node)) {
                double candidate = d + edge.weightKm();
                if (candidate < dist.get(edge.to())) {
                    dist.put(edge.to(), candidate);
                    previous.put(edge.to(), node);
                    queue.push(edge.to(), candidate);
                }
            }
        }
        return new Result(source, dist, previous);
    }
}