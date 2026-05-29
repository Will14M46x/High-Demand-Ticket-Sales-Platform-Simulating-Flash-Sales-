package com.ticketsale.payment_service.service.gateway;

public record GatewayChargeResult(
        boolean success,
        String gatewayTransactionId,
        String message
) {
    public static GatewayChargeResult success(String gatewayTransactionId, String message) {
        return new GatewayChargeResult(true, gatewayTransactionId, message);
    }

    public static GatewayChargeResult failure(String message) {
        return new GatewayChargeResult(false, null, message);
    }
}

