package com.ecommerce.ecommerce.catalog;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.ecommerce.ecommerce.catalog.dto.ImageUploadResponse;
import com.ecommerce.ecommerce.config.UploadProperties;
import com.ecommerce.ecommerce.exception.BadRequestException;

@Service
public class UploadService {

	private static final long MAX_BYTES = 8 * 1024 * 1024;
	private static final Map<String, String> TYPES = Map.of(
			"image/jpeg", "jpg",
			"image/jpg", "jpg",
			"image/pjpeg", "jpg",
			"image/png", "png",
			"image/x-png", "png",
			"image/webp", "webp");
	private static final Set<String> EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

	private final UploadProperties uploadProperties;

	public UploadService(UploadProperties uploadProperties) {
		this.uploadProperties = uploadProperties;
	}

	public ImageUploadResponse store(MultipartFile file) {
		if (file == null || file.isEmpty()) {
			throw new BadRequestException("File must not be empty");
		}
		if (file.getSize() > MAX_BYTES) {
			throw new BadRequestException("File must be 8MB or smaller");
		}
		String extension = extensionFor(file);
		Path directory = uploadDirectory();
		String filename = UUID.randomUUID() + "." + extension;
		Path target = directory.resolve(filename).normalize();
		if (!target.startsWith(directory)) {
			throw new BadRequestException("Invalid file name");
		}
		try (InputStream input = file.getInputStream()) {
			Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
		}
		catch (IOException ex) {
			throw new UncheckedIOException("Could not store the image", ex);
		}
		return new ImageUploadResponse("/uploads/" + filename);
	}

	private String extensionFor(MultipartFile file) {
		String actual = filenameExtension(file.getOriginalFilename());
		if (actual == null || !EXTENSIONS.contains(actual)) {
			throw new BadRequestException("Only jpg, png, and webp images are allowed");
		}
		String stored = actual.equals("jpeg") ? "jpg" : actual;
		String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
		if (contentType.isBlank() || contentType.equals("application/octet-stream")) {
			return stored;
		}
		String expected = TYPES.get(contentType);
		if (expected == null || !expected.equals(stored)) {
			throw new BadRequestException("Only jpg, png, and webp images are allowed");
		}
		return stored;
	}

	private String filenameExtension(String filename) {
		if (filename == null) {
			return null;
		}
		int dot = filename.lastIndexOf('.');
		if (dot < 0 || dot == filename.length() - 1) {
			return null;
		}
		String extension = filename.substring(dot + 1).toLowerCase(Locale.ROOT);
		if (extension.equals("jpeg")) {
			return "jpg";
		}
		return extension;
	}

	private Path uploadDirectory() {
		Path directory = uploadProperties.resolvedDirectory();
		try {
			Files.createDirectories(directory);
		}
		catch (IOException ex) {
			throw new UncheckedIOException("Could not create the upload directory", ex);
		}
		return directory;
	}
}
