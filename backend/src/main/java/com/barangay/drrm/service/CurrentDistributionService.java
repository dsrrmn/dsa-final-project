package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefDistribution;
import com.barangay.drrm.repository.ReliefDistributionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * The distribution new requests join and the admin page shows:
 * the next one from today, or if all are in the past, the latest one.
 */
@Service
public class CurrentDistributionService {

    private final ReliefDistributionRepository reliefDistributionRepository;

    public CurrentDistributionService(ReliefDistributionRepository reliefDistributionRepository) {
        this.reliefDistributionRepository = reliefDistributionRepository;
    }

    public Optional<ReliefDistribution> current() {
        List<ReliefDistribution> all = reliefDistributionRepository.findAll();
        LocalDate today = LocalDate.now();
        Comparator<ReliefDistribution> byDate = Comparator.comparing(ReliefDistribution::getDistributionDate);
        return all.stream()
                .filter(d -> d.getDistributionDate() != null && !d.getDistributionDate().isBefore(today))
                .min(byDate)
                .or(() -> all.stream().filter(d -> d.getDistributionDate() != null).max(byDate))
                .or(() -> all.stream().findFirst());
    }
}
