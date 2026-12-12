package com.barangay.drrm.service;

import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.model.ReliefBatch;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.BundleRepository;
import com.barangay.drrm.repository.ReliefBundleStockRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import org.junit.jupiter.api.Test;

import java.time.OffsetDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ReliefBundleServiceTest {

    @Test
    void anArchivedBundleCannotBeChosenOrGivenOut() {
        BundleRepository bundles = mock(BundleRepository.class);
        Bundle archived = new Bundle("BND-0001", "Family Food Pack", null);
        archived.setArchivedAt(OffsetDateTime.now());
        when(bundles.findById(1L)).thenReturn(Optional.of(archived));
        ReliefBundleService service = new ReliefBundleService(bundles, mock(ReliefBundleStockRepository.class),
                mock(StockTransactionRepository.class), mock(InventoryService.class));
        ReliefBatch batch = mock(ReliefBatch.class);
        when(batch.getBundleId()).thenReturn(1L);

        assertThat(service.find(1L)).isNull();
        assertThatThrownBy(() -> service.releaseOne(new ReliefRequest(), batch, batch))
                .isInstanceOf(ReliefBundleService.ClaimBlockedException.class)
                .hasMessageContaining("archived in Inventory");
    }
}
