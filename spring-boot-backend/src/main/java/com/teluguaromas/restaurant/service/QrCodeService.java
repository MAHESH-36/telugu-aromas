package com.teluguaromas.restaurant.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Map;

@Service
public class QrCodeService {
    private final String baseUrl;

    public QrCodeService(@Value("${app.base-url:http://localhost:8080}") String baseUrl) {
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }

    public String buildTableMenuUrl(int tableNumber) {
        return baseUrl + "/menu?table=" + tableNumber;
    }

    public byte[] generateTableQrPng(int tableNumber, int width, int height) {
        String url = buildTableMenuUrl(tableNumber);
        QRCodeWriter writer = new QRCodeWriter();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            BitMatrix matrix = writer.encode(
                    url,
                    BarcodeFormat.QR_CODE,
                    width,
                    height,
                    Map.of(EncodeHintType.MARGIN, 2)
            );
            MatrixToImageWriter.writeToStream(matrix, "PNG", out);
            return out.toByteArray();
        } catch (WriterException | IOException ex) {
            throw new IllegalStateException("Failed to generate QR code for table " + tableNumber, ex);
        }
    }
}
