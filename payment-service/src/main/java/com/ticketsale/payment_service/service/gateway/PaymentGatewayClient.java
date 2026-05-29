package com.ticketsale.payment_service.service.gateway;

import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.model.PaymentTransaction;

public interface PaymentGatewayClient {

    GatewayChargeResult charge(PaymentTransaction transaction, PaymentRequest request);
}

