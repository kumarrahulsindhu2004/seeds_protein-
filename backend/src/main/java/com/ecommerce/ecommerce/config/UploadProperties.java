package com.ecommerce.ecommerce.config;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.upload")
public class UploadProperties {

	/**
	 * Directory relative to the process working directory (backend/).
	 * Images are saved here and served publicly at /uploads/**.
	 */
	private String dir = "public/uploads";

	public String getDir() {
		return dir;
	}

	public void setDir(String dir) {
		this.dir = dir;
	}

	public Path resolvedDirectory() {
		return Path.of(dir).toAbsolutePath().normalize();
	}
}
