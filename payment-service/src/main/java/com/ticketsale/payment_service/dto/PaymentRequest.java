package com.ticketsale.payment_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentRequest {

    @NotNull
    private Long orderId;

    @NotNull
    private Long userId;

    @NotNull
    @DecimalMin(value = "0.50", message = "Amount must be at least 0.50")
    private BigDecimal amount;

    @NotBlank
    @Size(min = 3, max = 3)
    private String currency = "USD";

    @NotBlank
    private String paymentMethod = "CARD";

    /**
     * Tokenized payment instrument coming from the frontend/PCI-compliant vault.
     * For the mock gateway we just pass a placeholder value.
     */
    @NotBlank
    private String paymentToken;
}

