package com.barangay.drrm.repository;

import com.barangay.drrm.model.StockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {

    List<StockTransaction> findByItemIdOrderByTimestampDesc(Long itemId);

    List<StockTransaction> findTop50ByOrderByTimestampDesc();

    List<StockTransaction> findAllByOrderByTimestampDesc();
}
