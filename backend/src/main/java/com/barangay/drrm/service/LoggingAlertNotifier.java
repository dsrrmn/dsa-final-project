package com.barangay.drrm.service;

import com.barangay.drrm.model.InventoryAlert;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Default notifier: writes the alert to the server log. Replace with an SMS or email notifier later. */
@Component
public class LoggingAlertNotifier implements AlertNotifier {

    private static final Logger log = LoggerFactory.getLogger(LoggingAlertNotifier.class);

    @Override
    public boolean send(InventoryAlert alert) {
        log.warn("[Inventory alert to {}] {}: {}", alert.getRecipient(), alert.getAlertLabel(), alert.getMessage());
        return true;
    }
}
