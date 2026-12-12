package com.barangay.drrm.service;

import com.barangay.drrm.model.FamilyMember;
import com.barangay.drrm.model.UserProfile;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ReliefEnrolmentServiceTest {

    @Test
    void oneHouseholdPerStreetAddressOrFamilyList() {
        UserProfile mother = account("Ana", "Cruz", "12 Rizal St, Purok 1");
        UserProfile sameHouse = account("Ben", "Reyes", "12 rizal st., purok 1");
        UserProfile listedChild = account("Carla", "Cruz", "5 Mabini St, Purok 2");
        FamilyMember carla = new FamilyMember();
        carla.setFirstName("Carla");
        carla.setLastName("Cruz");
        mother.addFamilyMember(carla);
        // Only a purok is not a house: these two stay separate.
        UserProfile neighbour = account("Dan", "Santos", "Purok 3");
        UserProfile otherNeighbour = account("Eva", "Lim", "Purok 3");

        List<List<UserProfile>> homes = ReliefEnrolmentService.households(
                List.of(mother, sameHouse, listedChild, neighbour, otherNeighbour));

        assertThat(homes).hasSize(3);
        assertThat(homes.get(0)).containsExactlyInAnyOrder(mother, sameHouse, listedChild);
    }

    private static UserProfile account(String first, String last, String address) {
        UserProfile user = new UserProfile();
        user.setFirstName(first);
        user.setLastName(last);
        user.setFullName(first + " " + last);
        user.setAddress(address);
        return user;
    }
}
