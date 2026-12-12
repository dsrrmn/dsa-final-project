package com.barangay.drrm.dsa;

import java.util.List;

public final class Geo {
    private static final double EARTH_RADIUS_KM = 6371;
    private static final double WALKING_KMH = 4.8;

    private Geo() {}

    /** Straight-line distance between two lat/lng points, in km (haversine). */
    public static double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double h = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(dLng / 2), 2);
        return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
    }

    /** Length of a path through the points in order. Each point is {lat, lng}. */
    public static double pathLengthKm(List<double[]> points) {
        double total = 0;
        for (int i = 1; i < points.size(); i++) {
            double[] a = points.get(i - 1);
            double[] b = points.get(i);
            total += haversineKm(a[0], a[1], b[0], b[1]);
        }
        return total;
    }

    public static int walkMinutes(double km) {
        return Math.max(1, (int) Math.round(km / WALKING_KMH * 60));
    }
}