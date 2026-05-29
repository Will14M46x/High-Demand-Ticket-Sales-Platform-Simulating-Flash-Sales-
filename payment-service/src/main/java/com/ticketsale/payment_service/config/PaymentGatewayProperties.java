package com.ticketsale.payment_service.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "payment.gateway")
public class PaymentGatewayProperties {

    /**
     * Mode selection: embedded (default) or external.
     */
    private String mode = "embedded";

    /**
     * Base URL of the external gateway (used when mode=external).
     */
    private String baseUrl = "http://localhost:9090";

    /**
     * Relative path for token endpoint.
     */
    private String tokenPath = "/oauth/token";

    /**
     * Relative path for charge endpoint.
     */
    private String chargePath = "/api/payments/charge";

    private OAuth oauth = new OAuth();

    @Data
    public static class OAuth {
        private String clientId = "flash-sales-client";
        private String clientSecret = "flash-sales-secret";
        private long timeoutMillis = 2000;
    }
}

