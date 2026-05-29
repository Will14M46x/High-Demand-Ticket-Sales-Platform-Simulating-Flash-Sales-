package com.ticketsale.payment_service.repository;

import com.ticketsale.payment_service.model.PaymentStatus;
import com.ticketsale.payment_service.model.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {

    Optional<PaymentTransaction> findByOrderId(Long orderId);

    List<PaymentTransaction> findByStatus(PaymentStatus status);
}

