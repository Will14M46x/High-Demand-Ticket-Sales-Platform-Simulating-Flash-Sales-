package com.ticketsale.booking_service.client;

import com.ticketsale.booking_service.dto.PaymentChargeRequest;
import com.ticketsale.booking_service.dto.PaymentChargeResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentClient {

    private final RestTemplate restTemplate;

    @Value("${payment.service.url:http://localhost:8085/api/payments}")
    private String paymentServiceUrl;

    public PaymentChargeResponse charge(PaymentChargeRequest request) {
        try {
            ResponseEntity<PaymentChargeResponse> response = restTemplate.postForEntity(
                    paymentServiceUrl + "/charge",
                    request,
                    PaymentChargeResponse.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
            throw new RestClientException("Payment service returned non-success status");

        } catch (RestClientException ex) {
            log.error("Payment service call failed", ex);
            PaymentChargeResponse fallback = new PaymentChargeResponse();
            fallback.setStatus("DECLINED");
            fallback.setMessage("Payment service unavailable: " + ex.getMessage());
            return fallback;
        }
    }
}

