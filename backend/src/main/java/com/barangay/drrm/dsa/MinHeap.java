package com.barangay.drrm.dsa;

import java.util.ArrayList;
import java.util.List;

/** Binary min-heap: the smallest priority is always at index 0. push/pop are O(log n). */
public class MinHeap<T> {

    public record Entry<T>(T value, double priority) {}

    private final List<Entry<T>> items = new ArrayList<>();

    public boolean isEmpty() { return items.isEmpty(); }

    public void push(T value, double priority) {
        items.add(new Entry<>(value, priority));
        int child = items.size() - 1;
        while (child > 0) {                       // bubble up
            int parent = (child - 1) / 2;
            if (items.get(parent).priority() <= items.get(child).priority()) break;
            swap(parent, child);
            child = parent;
        }
    }

    /** Removes and returns the smallest entry, or null when empty. */
    public Entry<T> pop() {
        if (items.isEmpty()) return null;
        Entry<T> top = items.get(0);
        Entry<T> last = items.remove(items.size() - 1);
        if (items.isEmpty()) return top;
        items.set(0, last);
        int parent = 0;
        while (true) {                            // bubble down
            int left = parent * 2 + 1;
            int right = left + 1;
            int smallest = parent;
            if (left < items.size() && items.get(left).priority() < items.get(smallest).priority()) smallest = left;
            if (right < items.size() && items.get(right).priority() < items.get(smallest).priority()) smallest = right;
            if (smallest == parent) break;
            swap(parent, smallest);
            parent = smallest;
        }
        return top;
    }

    private void swap(int a, int b) {
        Entry<T> temp = items.get(a);
        items.set(a, items.get(b));
        items.set(b, temp);
    }
}