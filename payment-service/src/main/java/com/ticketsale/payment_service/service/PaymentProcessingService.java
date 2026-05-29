package com.ticketsale.payment_service.service;

import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.dto.PaymentResponse;
import com.ticketsale.payment_service.dto.PaymentStatusResponse;
import com.ticketsale.payment_service.model.PaymentStatus;
import com.ticketsale.payment_service.model.PaymentTransaction;
import com.ticketsale.payment_service.repository.PaymentTransactionRepository;
import com.ticketsale.payment_service.service.gateway.GatewayChargeResult;
import com.ticketsale.payment_service.service.gateway.PaymentGatewayClient;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PaymentProcessingService {

    private final PaymentTransactionRepository repository;
    private final PaymentGatewayClient gatewayClient;

    @Transactional
    public PaymentResponse processPayment(PaymentRequest request) {
        PaymentTransaction transaction = PaymentTransaction.builder()
                .orderId(request.getOrderId())
                .userId(request.getUserId())
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .status(PaymentStatus.INITIATED)
                .build();

        transaction = repository.save(transaction);

        GatewayChargeResult result = gatewayClient.charge(transaction, request);

        transaction.setGatewayTransactionId(result.gatewayTransactionId());
        transaction.setGatewayMessage(result.message());
        transaction.setStatus(result.success() ? PaymentStatus.APPROVED : PaymentStatus.DECLINED);
        repository.save(transaction);

        return PaymentResponse.builder()
                .transactionId(transaction.getId())
                .orderId(transaction.getOrderId())
                .userId(transaction.getUserId())
                .amount(transaction.getAmount())
                .currency(transaction.getCurrency())
                .status(transaction.getStatus())
                .gatewayTransactionId(transaction.getGatewayTransactionId())
                .message(result.message())
                .build();
    }

    @Transactional(readOnly = true)
    public PaymentStatusResponse getStatusByOrderId(Long orderId) {
        PaymentTransaction transaction = repository.findByOrderId(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Payment not found for order " + orderId));

        return PaymentStatusResponse.builder()
                .transactionId(transaction.getId())
                .orderId(transaction.getOrderId())
                .status(transaction.getStatus())
                .gatewayTransactionId(transaction.getGatewayTransactionId())
                .gatewayMessage(transaction.getGatewayMessage())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }
}

