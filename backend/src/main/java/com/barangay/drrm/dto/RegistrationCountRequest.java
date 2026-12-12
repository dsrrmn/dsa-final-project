package com.barangay.drrm.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * What the Register form sends so the new household is added to the demographic counts: the email
 * (only used to stop the same account being counted twice) and each person's birthday and ticked sectors.
 * Sector ids: child, senior, pwd, pregnant.
 */
public record RegistrationCountRequest(String email, List<Person> people) {

    public record Person(LocalDate birthday, List<String> sectors) {
    }
}
