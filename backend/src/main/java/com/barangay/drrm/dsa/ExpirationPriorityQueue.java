package com.barangay.drrm.dsa;

import com.barangay.drrm.model.InventoryItem;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Custom Min-Heap Implementation for FEFO (First-Expired, First-Out).
 * Orders InventoryItems by earliest expiration date so goods nearest
 * to spoilage are dispatched first during DRRM relief operations.
 */
public class ExpirationPriorityQueue {

    private final List<InventoryItem> heap;

    public ExpirationPriorityQueue() {
        this.heap = new ArrayList<>();
    }

    public ExpirationPriorityQueue(List<InventoryItem> items) {
        this.heap = new ArrayList<>(items.size());
        for (InventoryItem item : items) {
            insert(item);
        }
    }

    public void insert(InventoryItem item) {
        if (item == null) return;
        heap.add(item);
        heapifyUp(heap.size() - 1);
    }

    public InventoryItem peekMin() {
        if (heap.isEmpty()) return null;
        return heap.get(0);
    }

    public InventoryItem extractMin() {
        if (heap.isEmpty()) return null;
        InventoryItem min = heap.get(0);
        InventoryItem last = heap.remove(heap.size() - 1);
        if (!heap.isEmpty()) {
            heap.set(0, last);
            heapifyDown(0);
        }
        return min;
    }

    public int size() {
        return heap.size();
    }

    public boolean isEmpty() {
        return heap.isEmpty();
    }

    public List<InventoryItem> toSortedList() {
        ExpirationPriorityQueue copy = new ExpirationPriorityQueue(this.heap);
        List<InventoryItem> sorted = new ArrayList<>(copy.size());
        while (!copy.isEmpty()) {
            sorted.add(copy.extractMin());
        }
        return sorted;
    }

    private void heapifyUp(int index) {
        while (index > 0) {
            int parentIndex = (index - 1) / 2;
            if (compare(heap.get(index), heap.get(parentIndex)) < 0) {
                swap(index, parentIndex);
                index = parentIndex;
            } else {
                break;
            }
        }
    }

    private void heapifyDown(int index) {
        int size = heap.size();
        while (index < size) {
            int leftChild = 2 * index + 1;
            int rightChild = 2 * index + 2;
            int smallest = index;

            if (leftChild < size && compare(heap.get(leftChild), heap.get(smallest)) < 0) {
                smallest = leftChild;
            }
            if (rightChild < size && compare(heap.get(rightChild), heap.get(smallest)) < 0) {
                smallest = rightChild;
            }

            if (smallest != index) {
                swap(index, smallest);
                index = smallest;
            } else {
                break;
            }
        }
    }

    /**
     * Compare by expiration date ASC (null expiration treated as furthest in the future).
     */
    private int compare(InventoryItem a, InventoryItem b) {
        LocalDate dateA = a.getExpirationDate();
        LocalDate dateB = b.getExpirationDate();

        if (dateA == null && dateB == null) return 0;
        if (dateA == null) return 1;
        if (dateB == null) return -1;
        return dateA.compareTo(dateB);
    }

    private void swap(int i, int j) {
        InventoryItem temp = heap.get(i);
        heap.set(i, heap.get(j));
        heap.set(j, temp);
    }
}
