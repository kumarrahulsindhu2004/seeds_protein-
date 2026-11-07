package com.ecommerce.ecommerce.catalog;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.ecommerce.ecommerce.catalog.dto.ImageUploadResponse;

@RestController
@RequestMapping("/api/admin/uploads")
public class AdminUploadController {

	private final UploadService uploadService;

	public AdminUploadController(UploadService uploadService) {
		this.uploadService = uploadService;
	}

	@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ImageUploadResponse> upload(@RequestParam("file") MultipartFile file) {
		return ResponseEntity.status(HttpStatus.CREATED).body(uploadService.store(file));
	}
}
