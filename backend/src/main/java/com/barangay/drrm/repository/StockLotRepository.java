package com.barangay.drrm.repository;

import com.barangay.drrm.model.StockLot;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StockLotRepository extends JpaRepository<StockLot, Long> {
    List<StockLot> findByItemIdOrderByExpirationDateAscReceivedAtAscIdAsc(Long itemId);
    List<StockLot> findByItemId(Long itemId);
}
