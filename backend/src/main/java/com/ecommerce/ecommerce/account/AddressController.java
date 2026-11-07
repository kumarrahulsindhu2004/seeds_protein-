package com.ecommerce.ecommerce.account;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.ecommerce.account.dto.AddressRequest;
import com.ecommerce.ecommerce.account.dto.AddressResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/account/addresses")
public class AddressController {

	private final AddressService addressService;

	public AddressController(AddressService addressService) {
		this.addressService = addressService;
	}

	@GetMapping
	public List<AddressResponse> list() {
		return addressService.list();
	}

	@GetMapping("/{id}")
	public AddressResponse get(@PathVariable Long id) {
		return addressService.get(id);
	}

	@PostMapping
	public ResponseEntity<AddressResponse> create(@Valid @RequestBody AddressRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(addressService.create(request));
	}

	@PutMapping("/{id}")
	public AddressResponse update(@PathVariable Long id, @Valid @RequestBody AddressRequest request) {
		return addressService.update(id, request);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		addressService.delete(id);
		return ResponseEntity.noContent().build();
	}
}
