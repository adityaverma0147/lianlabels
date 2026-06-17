package com.clothingbrand.ecommerce.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Arrays;

@Service
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String uploadImage(MultipartFile file, String folder) throws IOException {
        validateFile(file);

        Map params = ObjectUtils.asMap(
                "folder", "lian-labels/" + folder,
                "fetch_format", "auto",
                "quality", "auto",
                "resource_type", "image"
        );

        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), params);
        return uploadResult.get("secure_url").toString();
    }
    
    public List<String> uploadImages(MultipartFile[] files, String folder) throws IOException {
        List<String> urls = new ArrayList<>();
        if (files == null || files.length == 0) return urls;
        for (MultipartFile file : files) {
            urls.add(uploadImage(file, folder));
        }
        return urls;
    }

    public void deleteImageByUrl(String url) throws IOException {
        if (url == null || !url.contains("res.cloudinary.com")) return;
        try {
            // Extract publicId from URL. Example URL: 
            // https://res.cloudinary.com/cloudname/image/upload/v12345/lian-labels/folder/filename.jpg
            int uploadIndex = url.indexOf("/upload/");
            if (uploadIndex == -1) return;
            String pathAfterUpload = url.substring(uploadIndex + 8);
            int versionEndIndex = pathAfterUpload.indexOf("/");
            if (pathAfterUpload.startsWith("v") && Character.isDigit(pathAfterUpload.charAt(1))) {
                pathAfterUpload = pathAfterUpload.substring(versionEndIndex + 1);
            }
            int extensionIndex = pathAfterUpload.lastIndexOf(".");
            String publicId = extensionIndex != -1 ? pathAfterUpload.substring(0, extensionIndex) : pathAfterUpload;

            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (Exception e) {
            System.err.println("Failed to delete image: " + e.getMessage());
        }
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file.");
        }
        // Max 5MB
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must not exceed 5MB.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !(contentType.equals("image/jpeg") || contentType.equals("image/png") || contentType.equals("image/webp"))) {
            throw new IllegalArgumentException("Only JPEG, PNG, and WebP images are supported.");
        }
    }
}
