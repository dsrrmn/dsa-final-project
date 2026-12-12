package com.barangay.drrm.service;

import com.barangay.drrm.dto.RegistrationCountRequest;
import com.barangay.drrm.dto.RegistrationCountRequest.Person;
import com.barangay.drrm.dto.RegistrationCountResponse;
import com.barangay.drrm.model.BarangayDemographic;
import com.barangay.drrm.repository.BarangayDemographicRepository;
import com.barangay.drrm.repository.ResidentRegistrationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Runs against a real (in-memory) database, so the one-statement "add to the counts" update is exercised. */
@DataJpaTest
@Import(ResidentRegistrationService.class)
class ResidentRegistrationServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 11);

    @Autowired
    private ResidentRegistrationService service;
    @Autowired
    private BarangayDemographicRepository demographics;
    @Autowired
    private ResidentRegistrationRepository registrations;

    private BarangayDemographic seedTotal(int total, int seniors, int pwd, int minors) {
        return demographics.saveAndFlush(
                new BarangayDemographic("Barangay total", total, seniors, pwd, minors, OffsetDateTime.now()));
    }

    private static Person person(String birthday, String... sectors) {
        return new Person(LocalDate.parse(birthday), List.of(sectors));
    }

    private static RegistrationCountRequest request(String email, Person... people) {
        return new RegistrationCountRequest(email, List.of(people));
    }

    private BarangayDemographic reload(Long id) {
        return demographics.findById(id).orElseThrow();
    }

    @Test
    void addsTheHolderAndEveryMemberToTheRightGroups() {
        BarangayDemographic record = seedTotal(100, 10, 5, 20);
        var response = service.register(request("a@x.ph",
                person("1990-05-01"),                         // adult, no ticks: total only
                person("2015-01-01"),                         // 11 years old: minor by age
                person("1950-01-01"),                         // 76: senior by age
                person("1985-03-03", "pwd", "pregnant")),     // ticks only
                TODAY);

        assertThat(response).isEqualTo(new RegistrationCountResponse(4, 1, 1, 1, 1));
        BarangayDemographic after = reload(record.getId());
        assertThat(after.getTotalPopulation()).isEqualTo(104);
        assertThat(after.getSeniorCitizens()).isEqualTo(11);
        assertThat(after.getPwdCount()).isEqualTo(6);
        assertThat(after.getInfantsToddlers()).isEqualTo(21);
        assertThat(after.getPregnantWomen()).isEqualTo(1);
    }

    @Test
    void aPersonIsCountedOncePerGroupWhenAgeAndTickAgree() {
        BarangayDemographic record = seedTotal(10, 0, 0, 0);
        service.register(request("b@x.ph",
                person("1955-01-01", "senior"),    // 71 and ticked senior: one senior
                person("2020-06-01", "child")),    // 6 and ticked child: one minor
                TODAY);
        BarangayDemographic after = reload(record.getId());
        assertThat(after.getSeniorCitizens()).isEqualTo(1);
        assertThat(after.getInfantsToddlers()).isEqualTo(1);
        assertThat(after.getTotalPopulation()).isEqualTo(12);
    }

    @Test
    void ticksCountEvenWhenTheAgeAloneWouldNot() {
        BarangayDemographic record = seedTotal(0, 0, 0, 0);
        service.register(request("c@x.ph", person("2000-01-01", "senior", "child")), TODAY);
        BarangayDemographic after = reload(record.getId());
        assertThat(after.getSeniorCitizens()).isEqualTo(1);
        assertThat(after.getInfantsToddlers()).isEqualTo(1);
    }

    @Test
    void theSameEmailIsOnlyCountedOnceEvenWithDifferentCase() {
        BarangayDemographic record = seedTotal(10, 0, 0, 0);
        service.register(request("Same@X.ph", person("1990-01-01")), TODAY);

        assertThatThrownBy(() -> service.register(request("  same@x.PH ", person("1990-01-01")), TODAY))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        assertThat(reload(record.getId()).getTotalPopulation()).isEqualTo(11);
        assertThat(registrations.count()).isEqualTo(1);
    }

    @Test
    void theLogKeepsAHashNotTheEmail() {
        seedTotal(0, 0, 0, 0);
        service.register(request("private@x.ph", person("1990-01-01")), TODAY);
        var saved = registrations.findAll().get(0);
        assertThat(saved.getEmailHash()).hasSize(64).doesNotContain("private").doesNotContain("@");
        assertThat(saved.getEmailHash()).isEqualTo(ResidentRegistrationService.hashEmail("PRIVATE@x.ph "));
    }

    @Test
    void createsTheBarangayTotalRecordWhenThereAreNone() {
        service.register(request("d@x.ph", person("1990-01-01")), TODAY);
        var all = demographics.findAll();
        assertThat(all).hasSize(1);
        assertThat(all.get(0).getPurokName()).isEqualTo("Barangay total");
        assertThat(all.get(0).getTotalPopulation()).isEqualTo(1);
    }

    @Test
    void addsToTheFirstRecordWhenThereIsNoBarangayTotal() {
        var purok = demographics.saveAndFlush(new BarangayDemographic("Purok 1", 5, 0, 0, 0, OffsetDateTime.now()));
        service.register(request("e@x.ph", person("1990-01-01")), TODAY);
        assertThat(demographics.findAll()).hasSize(1);
        assertThat(reload(purok.getId()).getTotalPopulation()).isEqualTo(6);
    }

    @Test
    void rejectsBadRequestsAndChangesNothing() {
        BarangayDemographic record = seedTotal(10, 0, 0, 0);
        List<RegistrationCountRequest> bad = List.of(
                request("", person("1990-01-01")),
                request("no-at-sign", person("1990-01-01")),
                new RegistrationCountRequest("f@x.ph", List.of()),
                request("f@x.ph", person("2027-01-01")),                  // born in the future
                request("f@x.ph", person("1990-01-01", "alien")),         // unknown sector
                new RegistrationCountRequest("f@x.ph", List.of(new Person(null, List.of()))));
        for (var request : bad) {
            assertThatThrownBy(() -> service.register(request, TODAY))
                    .isInstanceOfSatisfying(ResponseStatusException.class,
                            e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        }
        assertThat(reload(record.getId()).getTotalPopulation()).isEqualTo(10);
        assertThat(registrations.count()).isZero();
    }
}
