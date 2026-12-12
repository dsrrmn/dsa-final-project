package com.barangay.drrm.service;

import com.barangay.drrm.dsa.Dijkstra;
import com.barangay.drrm.dsa.Geo;
import com.barangay.drrm.dsa.RoadGraph;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class EvacuationService {

    public record Site(String id, String name, String address, double lat, double lng,
                       List<String> amenities, String roadNode, String via) {}

    public record RoutedCenter(String id, String name, String address, double[] position,
                               List<String> amenities, String via,
                               double distanceKm, int walkMinutes, List<double[]> path) {}

    private final RoadGraph graph = new RoadGraph();

    private final List<Site> sites = List.of(
        new Site("barangay-hall", "Barangay Hall", "Brgy. Poblacion, Bacacay",
                13.2967, 123.79408, List.of("water", "medical", "restroom", "bed"), "hall_center", "Barangay Road"),
        new Site("basketball-court", "Brgy. 1 Covered Basketball Court", "Pier Rd, Bacacay",
                13.29665, 123.79499, List.of("water", "medical", "restroom", "bed"), "court_center", "Barangay Road"),
        new Site("east-central-school", "Bacacay East Central School", "Barrameda St, Bacacay",
                13.28987, 123.7923, List.of("water", "medical", "restroom", "bed"), "school_center", "Municipal Road")
    );

    public EvacuationService() {
        graph.addNode("user_default", 13.29648, 123.79367);
        graph.addNode("hall_center", 13.2967, 123.79408);
        graph.addNode("court_center", 13.29665, 123.79499);
        graph.addNode("junction_1", 13.29581, 123.79401);
        graph.addNode("junction_2", 13.29414, 123.79276);
        graph.addNode("junction_3", 13.29113, 123.79203);
        graph.addNode("school_center", 13.28987, 123.7923);

        graph.addRoad("user_default", "hall_center");
        graph.addRoad("hall_center", "court_center");
        graph.addRoad("user_default", "junction_1");
        graph.addRoad("hall_center", "junction_1");
        graph.addRoad("junction_1", "junction_2");
        graph.addRoad("junction_2", "junction_3");
        graph.addRoad("junction_3", "school_center");
    }

    /** Every center with its road distance from (lat, lng), nearest first. One Dijkstra run covers all of them. */
    public List<RoutedCenter> routeCenters(double lat, double lng) {
        String start = graph.nearestNode(lat, lng);
        Dijkstra.Result paths = Dijkstra.run(graph, start);

        List<RoutedCenter> result = new ArrayList<>();
        for (Site site : sites) {
            List<double[]> path = new ArrayList<>();
            path.add(new double[]{lat, lng});
            for (String nodeId : paths.pathTo(site.roadNode())) {
                path.add(graph.position(nodeId));
            }
            path.add(new double[]{site.lat(), site.lng()});

            double km = Geo.pathLengthKm(path);
            result.add(new RoutedCenter(site.id(), site.name(), site.address(),
                    new double[]{site.lat(), site.lng()}, site.amenities(), site.via(),
                    km, Geo.walkMinutes(km), path));
        }
        result.sort(Comparator.comparingDouble(RoutedCenter::distanceKm));
        return result;
    }
}