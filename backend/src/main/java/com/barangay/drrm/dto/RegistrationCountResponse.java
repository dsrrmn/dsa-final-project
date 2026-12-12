package com.barangay.drrm.dto;

/** What one registration added to the demographic counts. */
public record RegistrationCountResponse(int people, int seniorCitizens, int pwdCount, int infantsAndMinors,
                                        int pregnantWomen) {
}
