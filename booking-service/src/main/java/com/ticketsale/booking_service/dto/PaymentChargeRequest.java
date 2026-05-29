package com.ticketsale.booking_service.dto;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class PaymentChargeRequest {
    Long orderId;
    Long userId;
    BigDecimal amount;
    String currency;
    String paymentMethod;
    String paymentToken;
}

