package com.ticketsale.payment_service.service;

import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.dto.PaymentResponse;
import com.ticketsale.payment_service.model.PaymentTransaction;
import com.ticketsale.payment_service.repository.PaymentTransactionRepository;
import com.ticketsale.payment_service.service.gateway.GatewayChargeResult;
import com.ticketsale.payment_service.service.gateway.PaymentGatewayClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentProcessingServiceTest {

    @Mock
    private PaymentTransactionRepository repository;

    @Mock
    private PaymentGatewayClient gatewayClient;

    @InjectMocks
    private PaymentProcessingService paymentProcessingService;

    private final AtomicLong idSequence = new AtomicLong(1);

    @BeforeEach
    void setUp() {
        when(repository.save(any(PaymentTransaction.class)))
                .thenAnswer(invocation -> {
                    PaymentTransaction tx = invocation.getArgument(0);
                    if (tx.getId() == null) {
                        tx.setId(idSequence.getAndIncrement());
                    }
                    return tx;
                });
    }

    @Test
    void processPaymentReturnsApprovedResponseWhenGatewaySucceeds() {
        when(gatewayClient.charge(any(), any()))
                .thenReturn(GatewayChargeResult.success("gw-123", "approved"));

        PaymentRequest request = new PaymentRequest();
        request.setOrderId(10L);
        request.setUserId(5L);
        request.setAmount(BigDecimal.valueOf(150.00));
        request.setCurrency("USD");
        request.setPaymentMethod("CARD");
        request.setPaymentToken("tok_test");

        PaymentResponse response = paymentProcessingService.processPayment(request);

        assertThat(response.getStatus().name()).isEqualTo("APPROVED");
        assertThat(response.getGatewayTransactionId()).isEqualTo("gw-123");
        assertThat(response.getMessage()).isEqualTo("approved");
    }
}

