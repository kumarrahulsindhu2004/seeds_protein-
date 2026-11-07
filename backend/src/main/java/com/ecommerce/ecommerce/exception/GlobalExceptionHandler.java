package com.ecommerce.ecommerce.exception;

import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import io.jsonwebtoken.JwtException;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(BadRequestException.class)
	public ResponseEntity<ErrorResponse> badRequest(BadRequestException ex) {
		return error(HttpStatus.BAD_REQUEST, ex.getMessage());
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ErrorResponse> fileTooLarge(MaxUploadSizeExceededException ex) {
		return error(HttpStatus.BAD_REQUEST, "File must be 8MB or smaller");
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponse> validation(MethodArgumentNotValidException ex) {
		String message = ex.getBindingResult().getFieldErrors().stream()
				.map(error -> error.getField() + ": " + error.getDefaultMessage())
				.collect(Collectors.joining("; "));
		if (message.isBlank()) {
			message = "Validation failed";
		}
		return error(HttpStatus.BAD_REQUEST, message);
	}

	@ExceptionHandler({UnauthorizedException.class, AuthenticationException.class, JwtException.class})
	public ResponseEntity<ErrorResponse> unauthorized(RuntimeException ex) {
		String message = ex.getMessage() == null || ex.getMessage().isBlank()
				? "Unauthorized"
				: ex.getMessage();
		return error(HttpStatus.UNAUTHORIZED, message);
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ErrorResponse> forbidden(AccessDeniedException ex) {
		return error(HttpStatus.FORBIDDEN, "Access denied");
	}

	@ExceptionHandler({NoResourceFoundException.class, NotFoundException.class})
	public ResponseEntity<ErrorResponse> notFound(Exception ex) {
		String message = ex instanceof NotFoundException ? ex.getMessage() : "Not found";
		return error(HttpStatus.NOT_FOUND, message);
	}

	@ExceptionHandler({EmailAlreadyExistsException.class, ConflictException.class})
	public ResponseEntity<ErrorResponse> conflict(RuntimeException ex) {
		return error(HttpStatus.CONFLICT, ex.getMessage());
	}

	private ResponseEntity<ErrorResponse> error(HttpStatus status, String message) {
		return ResponseEntity.status(status).body(new ErrorResponse(message, status.value()));
	}
}
