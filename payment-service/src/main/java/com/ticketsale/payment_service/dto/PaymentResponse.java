package com.ticketsale.payment_service.dto;

import com.ticketsale.payment_service.model.PaymentStatus;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class PaymentResponse {
    Long transactionId;
    Long orderId;
    Long userId;
    BigDecimal amount;
    String currency;
    PaymentStatus status;
    String gatewayTransactionId;
    String message;
}

