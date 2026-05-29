package com.ticketsale.payment_service.service.gateway.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public record PaymentGatewayChargeResponse(
        boolean success,
        @JsonProperty("transaction_id") String transactionId,
        String message
) { }

