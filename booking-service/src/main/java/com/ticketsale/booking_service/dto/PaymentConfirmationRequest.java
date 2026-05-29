package com.ticketsale.booking_service.dto;

import lombok.Data;
import org.springframework.util.StringUtils;

@Data
public class PaymentConfirmationRequest {
    private String paymentToken;
    private String paymentMethod = "CARD";
    private String currency = "USD";

    public String resolveToken() {
        return StringUtils.hasText(paymentToken) ? paymentToken : "mock-token";
    }

    public String resolveMethod() {
        return StringUtils.hasText(paymentMethod) ? paymentMethod : "CARD";
    }

    public String resolveCurrency() {
        return StringUtils.hasText(currency) ? currency : "USD";
    }
}

