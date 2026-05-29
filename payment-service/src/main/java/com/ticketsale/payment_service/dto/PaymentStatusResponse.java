package com.ticketsale.payment_service.dto;

import com.ticketsale.payment_service.model.PaymentStatus;
import lombok.Builder;
import lombok.Value;

import java.time.OffsetDateTime;

@Value
@Builder
public class PaymentStatusResponse {
    Long transactionId;
    Long orderId;
    PaymentStatus status;
    String gatewayTransactionId;
    String gatewayMessage;
    OffsetDateTime updatedAt;
}

