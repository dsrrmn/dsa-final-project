package com.barangay.drrm.dsa;

import com.barangay.drrm.model.StockTransaction;
import java.util.ArrayList;
import java.util.List;

/**
 * Custom Circular Queue / Ring Buffer.
 * Maintains an in-memory sliding window of the latest N transactions in O(1) time
 * to support instant telemetry polling on the DRRM dashboard without constant DB load.
 */
public class AuditCircularQueue {

    private final StockTransaction[] buffer;
    private final int capacity;
    private int head = 0;
    private int tail = 0;
    private int count = 0;

    public AuditCircularQueue(int capacity) {
        this.capacity = capacity > 0 ? capacity : 50;
        this.buffer = new StockTransaction[this.capacity];
    }

    public synchronized void enqueue(StockTransaction transaction) {
        if (transaction == null) return;

        buffer[tail] = transaction;
        tail = (tail + 1) % capacity;

        if (count < capacity) {
            count++;
        } else {
            // Overwriting the oldest entry, move head forward
            head = (head + 1) % capacity;
        }
    }

    public synchronized List<StockTransaction> getRecentTransactions() {
        List<StockTransaction> list = new ArrayList<>(count);
        // Return in reverse chronological order (newest first)
        for (int i = 0; i < count; i++) {
            int index = (tail - 1 - i + capacity) % capacity;
            list.add(buffer[index]);
        }
        return list;
    }

    public synchronized int size() {
        return count;
    }

    public synchronized void clear() {
        head = 0;
        tail = 0;
        count = 0;
    }
}
