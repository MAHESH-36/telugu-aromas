package com.teluguaromas.restaurant.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class QrCodeServiceTest {

    @Test
    void buildsTableUrlAndGeneratesPngBytes() {
        QrCodeService qrService = new QrCodeService("https://teluguaromas.example.com/");
        assertEquals("https://teluguaromas.example.com/menu?table=5", qrService.buildTableMenuUrl(5));

        byte[] png = qrService.generateTableQrPng(5, 250, 250);
        assertNotNull(png);
        assertTrue(png.length > 100);
        // PNG magic bytes: 0x89 0x50 0x4E 0x47
        assertEquals((byte) 0x89, png[0]);
        assertEquals((byte) 0x50, png[1]);
        assertEquals((byte) 0x4E, png[2]);
        assertEquals((byte) 0x47, png[3]);
    }
}
