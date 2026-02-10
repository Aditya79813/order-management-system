package com.example.orderservice.controller;

import com.example.orderservice.client.InventoryClient;
import com.example.orderservice.client.UserClient;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.entity.Order;
import com.example.orderservice.repository.OrderRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private InventoryClient inventoryClient;

    @PostMapping
    @CircuitBreaker(name = "orderService", fallbackMethod = "placeOrderFallback")
    public Order placeOrder(@RequestBody OrderRequest request) {
        // 1. Check if user exists
        userClient.getUser(request.getUserId());

        // 2. Reduce inventory
        inventoryClient.reduceQuantity(request.getProductId(), request.getQuantity());

        // 3. Create order
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setProductId(request.getProductId());
        order.setQuantity(request.getQuantity());
        order.setStatus("PLACED");

        return orderRepository.save(order);
    }

    public Order placeOrderFallback(OrderRequest request, Exception e) {
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setProductId(request.getProductId());
        order.setQuantity(request.getQuantity());
        order.setStatus("FAILED (Fallback: " + e.getMessage() + ")");
        return order;
    }
}
