package com.ticketsale.payment_service.service.gateway;

import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.model.PaymentTransaction;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
@ConditionalOnProperty(name = "payment.gateway.mode", havingValue = "embedded", matchIfMissing = true)
public class EmbeddedPaymentGatewayClient implements PaymentGatewayClient {

    @Override
    public GatewayChargeResult charge(PaymentTransaction transaction, PaymentRequest request) {
        // Simulate deterministic success for local development and unit tests.
        String gatewayId = UUID.randomUUID().toString();
        log.info("Embedded gateway approved order {} with token {}", request.getOrderId(), request.getPaymentToken());
        return GatewayChargeResult.success(gatewayId, "Embedded gateway approved payment");
    }
}

