package com.barangay.drrm.repository;

import com.barangay.drrm.model.CategoryOption;
import com.barangay.drrm.model.ItemCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CategoryOptionRepository extends JpaRepository<CategoryOption, Long> {
    boolean existsByCategoryAndDepthAndParentValueIgnoreCaseAndValueIgnoreCase(ItemCategory category, Integer depth, String parentValue, String value);
    List<CategoryOption> findAllByOrderByCategoryAscDepthAscParentValueAscValueAsc();
    List<CategoryOption> findAllByCategory(ItemCategory category);
}
