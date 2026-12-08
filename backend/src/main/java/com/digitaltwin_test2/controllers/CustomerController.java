package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.entities.Customer;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CustomerController {

    @PersistenceContext
    private EntityManager entityManager;

    @PostMapping("/customer/add")
    @Transactional
    public Customer addCustomer() {
        Customer c = new Customer();
        c.setMessage("Hoi dit is een test");
        entityManager.persist(c);
        return c;
    }
}