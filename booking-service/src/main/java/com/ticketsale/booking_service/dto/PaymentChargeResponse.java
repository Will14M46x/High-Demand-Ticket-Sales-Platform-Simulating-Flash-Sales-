package com.ticketsale.booking_service.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentChargeResponse {
    private Long transactionId;
    private Long orderId;
    private Long userId;
    private BigDecimal amount;
    private String currency;
    private String status;
    private String gatewayTransactionId;
    private String message;

    public boolean isSuccessful() {
        return status != null && status.equalsIgnoreCase("APPROVED");
    }
}

