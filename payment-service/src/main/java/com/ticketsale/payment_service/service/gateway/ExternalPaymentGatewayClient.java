package com.ticketsale.payment_service.service.gateway;

import com.ticketsale.payment_service.config.PaymentGatewayProperties;
import com.ticketsale.payment_service.dto.PaymentRequest;
import com.ticketsale.payment_service.model.PaymentTransaction;
import com.ticketsale.payment_service.service.gateway.model.PaymentGatewayChargeResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "payment.gateway.mode", havingValue = "external")
public class ExternalPaymentGatewayClient implements PaymentGatewayClient {

    private final RestTemplate restTemplate;
    private final PaymentGatewayProperties properties;
    private final OAuthTokenProvider tokenProvider;

    @Override
    public GatewayChargeResult charge(PaymentTransaction transaction, PaymentRequest request) {
        try {
            String token = tokenProvider.getAccessToken();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(token);

            Map<String, Object> body = new HashMap<>();
            body.put("orderId", request.getOrderId());
            body.put("userId", request.getUserId());
            body.put("amount", request.getAmount());
            body.put("currency", request.getCurrency());
            body.put("paymentToken", request.getPaymentToken());
            body.put("paymentMethod", request.getPaymentMethod());

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            URI chargeUri = URI.create(properties.getBaseUrl() + properties.getChargePath());

            PaymentGatewayChargeResponse response = restTemplate.postForObject(
                    chargeUri,
                    entity,
                    PaymentGatewayChargeResponse.class
            );

            if (response == null) {
                return GatewayChargeResult.failure("Empty response from payment gateway");
            }

            if (response.success()) {
                return GatewayChargeResult.success(
                        response.transactionId(),
                        response.message()
                );
            }

            return GatewayChargeResult.failure(response.message());

        } catch (RestClientException ex) {
            log.error("Gateway call failed", ex);
            return GatewayChargeResult.failure("Gateway error: " + ex.getMessage());
        }
    }
}

