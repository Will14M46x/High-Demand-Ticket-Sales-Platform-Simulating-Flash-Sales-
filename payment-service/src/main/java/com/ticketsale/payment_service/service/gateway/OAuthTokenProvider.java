package com.ticketsale.payment_service.service.gateway;

import com.ticketsale.payment_service.config.PaymentGatewayProperties;
import com.ticketsale.payment_service.service.gateway.model.OAuthTokenResponse;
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
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "payment.gateway.mode", havingValue = "external")
public class OAuthTokenProvider {

    private final RestTemplate restTemplate;
    private final PaymentGatewayProperties properties;
    private final AtomicReference<CachedToken> cachedToken = new AtomicReference<>();

    public String getAccessToken() {
        CachedToken token = cachedToken.get();
        if (token != null && token.expiresAt.isAfter(Instant.now().plusSeconds(10))) {
            return token.value;
        }

        synchronized (this) {
            token = cachedToken.get();
            if (token != null && token.expiresAt.isAfter(Instant.now().plusSeconds(10))) {
                return token.value;
            }
            CachedToken refreshed = requestNewToken();
            cachedToken.set(refreshed);
            return refreshed.value;
        }
    }

    private CachedToken requestNewToken() {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            headers.setBasicAuth(
                    properties.getOauth().getClientId(),
                    properties.getOauth().getClientSecret()
            );

            Map<String, String> body = Map.of("grant_type", "client_credentials");

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

            URI uri = URI.create(properties.getBaseUrl() + properties.getTokenPath());

            OAuthTokenResponse response = restTemplate.postForObject(
                    uri,
                    entity,
                    OAuthTokenResponse.class
            );

            if (response == null || response.accessToken() == null) {
                throw new RestClientException("Token endpoint returned empty response");
            }

            Instant expiresAt = Instant.now().plusSeconds(response.expiresIn());
            log.info("Fetched new OAuth token valid until {}", expiresAt);
            return new CachedToken(response.accessToken(), expiresAt);

        } catch (RestClientException ex) {
            log.error("Failed to obtain OAuth token", ex);
            throw ex;
        }
    }

    private record CachedToken(String value, Instant expiresAt) { }
}

