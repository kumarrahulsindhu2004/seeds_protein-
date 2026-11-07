package com.ecommerce.ecommerce.account;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.account.dto.AddressRequest;
import com.ecommerce.ecommerce.account.dto.AddressResponse;
import com.ecommerce.ecommerce.exception.NotFoundException;
import com.ecommerce.ecommerce.user.User;

@Service
public class AddressService {

	private final AddressRepository addressRepository;
	private final CurrentUserService currentUserService;

	public AddressService(AddressRepository addressRepository, CurrentUserService currentUserService) {
		this.addressRepository = addressRepository;
		this.currentUserService = currentUserService;
	}

	@Transactional(readOnly = true)
	public List<AddressResponse> list() {
		User user = currentUserService.requireCurrentUser();
		return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(user.getId()).stream()
				.map(this::toResponse)
				.toList();
	}

	@Transactional(readOnly = true)
	public AddressResponse get(Long id) {
		return toResponse(requireOwnedAddress(id));
	}

	@Transactional
	public AddressResponse create(AddressRequest request) {
		User user = currentUserService.requireCurrentUser();
		boolean makeDefault = Boolean.TRUE.equals(request.isDefault())
				|| addressRepository.countByUserId(user.getId()) == 0;
		if (makeDefault) {
			addressRepository.clearDefaultForUser(user.getId());
		}
		Address address = new Address(
				user,
				request.fullName().trim(),
				request.phone().trim(),
				request.addressLine1().trim(),
				blankToNull(request.addressLine2()),
				request.city().trim(),
				request.state().trim(),
				request.pincode().trim(),
				blankToNull(request.landmark()),
				makeDefault);
		return toResponse(addressRepository.save(address));
	}

	@Transactional
	public AddressResponse update(Long id, AddressRequest request) {
		Address address = requireOwnedAddress(id);
		boolean makeDefault = Boolean.TRUE.equals(request.isDefault());
		if (makeDefault) {
			addressRepository.clearDefaultForUser(address.getUser().getId());
		}
		address.setFullName(request.fullName().trim());
		address.setPhone(request.phone().trim());
		address.setAddressLine1(request.addressLine1().trim());
		address.setAddressLine2(blankToNull(request.addressLine2()));
		address.setCity(request.city().trim());
		address.setState(request.state().trim());
		address.setPincode(request.pincode().trim());
		address.setLandmark(blankToNull(request.landmark()));
		if (makeDefault) {
			address.setDefault(true);
		}
		else if (Boolean.FALSE.equals(request.isDefault())) {
			address.setDefault(false);
		}
		return toResponse(addressRepository.save(address));
	}

	@Transactional
	public void delete(Long id) {
		Address address = requireOwnedAddress(id);
		boolean wasDefault = address.isDefault();
		Long userId = address.getUser().getId();
		addressRepository.delete(address);
		if (wasDefault) {
			List<Address> remaining = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
			if (!remaining.isEmpty()) {
				Address next = remaining.get(0);
				next.setDefault(true);
				addressRepository.save(next);
			}
		}
	}

	private Address requireOwnedAddress(Long id) {
		User user = currentUserService.requireCurrentUser();
		return addressRepository.findByIdAndUserId(id, user.getId())
				.orElseThrow(() -> new NotFoundException("Address not found"));
	}

	private AddressResponse toResponse(Address address) {
		return new AddressResponse(
				address.getId(),
				address.getFullName(),
				address.getPhone(),
				address.getAddressLine1(),
				address.getAddressLine2(),
				address.getCity(),
				address.getState(),
				address.getPincode(),
				address.getLandmark(),
				address.isDefault());
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
