package com.ticketsale.payment_service.controller;

import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.dto.PaymentResponse;
import com.ticketsale.payment_service.dto.PaymentStatusResponse;
import com.ticketsale.payment_service.service.PaymentProcessingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentProcessingService paymentProcessingService;

    @PostMapping("/charge")
    public ResponseEntity<PaymentResponse> charge(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(paymentProcessingService.processPayment(request));
    }

    @GetMapping("/status/{orderId}")
    public ResponseEntity<PaymentStatusResponse> status(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentProcessingService.getStatusByOrderId(orderId));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("payment-service-up");
    }
}

