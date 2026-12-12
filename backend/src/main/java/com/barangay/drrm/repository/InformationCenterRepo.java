
package com.barangay.drrm.repository;

import com.barangay.drrm.model.InformationCenter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InformationCenterRepo
        extends JpaRepository<InformationCenter, Long> {

    List<InformationCenter>
            findByIsActiveTrueOrderByDisplayOrderAsc();

    List<InformationCenter>
            findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
                    String disasterType
            );
}
