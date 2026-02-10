package com.example.orderservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "inventory-service")
public interface InventoryClient {
    @PutMapping("/api/inventory/{id}/reduce")
    Object reduceQuantity(@PathVariable("id") Long id, @RequestParam("amount") Integer amount);
}
