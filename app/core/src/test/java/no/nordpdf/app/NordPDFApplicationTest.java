package no.nordpdf.app;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.env.Environment;

import no.nordpdf.common.configuration.AppConfig;
import no.nordpdf.common.model.ApplicationProperties;

@ExtendWith(MockitoExtension.class)
public class NordPDFApplicationTest {

    @Mock private Environment env;

    @Mock private ApplicationProperties applicationProperties;

    @InjectMocks private NordPDFApplication nordPDFApplication;

    @Mock private AppConfig appConfig;

    @BeforeEach
    public void setUp() {
        NordPDFApplication.setServerPortStatic("8080");
    }

    @Test
    public void testSetServerPortStatic() {
        NordPDFApplication.setServerPortStatic("9090");
        assertEquals("9090", NordPDFApplication.getStaticPort());
    }

    @Test
    public void testGetStaticPort() {
        assertEquals("8080", NordPDFApplication.getStaticPort());
    }

    @Test
    public void testSetServerPortStaticAuto() {
        NordPDFApplication.setServerPortStatic("auto");
        assertEquals("0", NordPDFApplication.getStaticPort());
    }

    @Test
    public void testInit() {
        when(appConfig.getBackendUrl()).thenReturn("http://localhost");
        when(appConfig.getContextPath()).thenReturn("/app");
        when(appConfig.getServerPort()).thenReturn("8080");

        nordPDFApplication.init();

        assertEquals("http://localhost:8080", NordPDFApplication.getStaticBaseUrl());
        assertEquals("/app", NordPDFApplication.getStaticContextPath());
        assertEquals("8080", NordPDFApplication.getStaticPort());
    }

    // Tests for getActiveProfile removed - method is now private
}
