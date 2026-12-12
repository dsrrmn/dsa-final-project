contpackage com.barangay.drrm.repository;

import com.barangay.drrm.model.BarangayDemographic;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BarangayDemographicRepository extends JpaRepository<BarangayDemographic, Long> {

    List<BarangayDemographic> findAllByOrderByPurokNameAsc();

    boolean existsByPurokNameIgnoreCaseAndIdNot(String purokName, Long id);
}
