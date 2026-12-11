package com.barangay.drrm.service;

import com.barangay.drrm.model.InventoryAlert;

/**
 * Delivers an inventory alert to the mayor. The default {@link LoggingAlertNotifier} only writes it to the
 * server log; an SMS or email sender can implement this interface (as a @Component marked @Primary) without
 * changing how alerts are raised.
 */
public interface AlertNotifier {

    /**
     * Sends the alert. Return true when it was delivered, false to leave it unsent so the next check retries.
     * Throwing is treated as not delivered.
     */
    boolean send(InventoryAlert alert);
}
