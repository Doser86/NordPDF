package no.nordpdf.SPDF.controller.api;

import java.io.IOException;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageTree;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.multipart.MultipartFile;

import io.swagger.v3.oas.annotations.Operation;

import lombok.RequiredArgsConstructor;

import no.nordpdf.SPDF.config.swagger.StandardPdfResponse;
import no.nordpdf.SPDF.model.api.general.RotatePDFRequest;
import no.nordpdf.common.annotations.AutoJobPostMapping;
import no.nordpdf.common.annotations.api.GeneralApi;
import no.nordpdf.common.enumeration.ResourceWeight;
import no.nordpdf.common.model.tool.ToolFormat;
import no.nordpdf.common.model.tool.ToolIO;
import no.nordpdf.common.service.CustomPDFDocumentFactory;
import no.nordpdf.common.util.ExceptionUtils;
import no.nordpdf.common.util.GeneralUtils;
import no.nordpdf.common.util.TempFileManager;
import no.nordpdf.common.util.WebResponseUtils;

@GeneralApi
@RequiredArgsConstructor
public class RotationController {

    private final CustomPDFDocumentFactory pdfDocumentFactory;
    private final TempFileManager tempFileManager;

    @AutoJobPostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            value = "/rotate-pdf",
            resourceWeight = ResourceWeight.SMALL_WEIGHT)
    @StandardPdfResponse
    @ToolIO(produces = ToolFormat.PDF)
    @Operation(
            summary = "Rotate all pages clockwise by 0, 90, 180 or 270 degrees",
            description =
                    "Adds the angle (a multiple of 90) to every page's rotation. For"
                            + " per-page rotation in automated workflows, use auto-rotate-pdf with"
                            + " pageRotations.")
    public ResponseEntity<Resource> rotatePDF(@ModelAttribute RotatePDFRequest request)
            throws IOException {
        MultipartFile pdfFile = request.getFileInput();
        Integer angle = request.getAngle();

        // Validate the angle is a multiple of 90
        if (angle % 90 != 0) {
            throw ExceptionUtils.createIllegalArgumentException(
                    "error.angleNotMultipleOf90", "Angle must be a multiple of 90");
        }

        // Load the PDF document with proper resource management
        try (PDDocument document = pdfDocumentFactory.load(request)) {

            // Get the list of pages in the document
            PDPageTree pages = document.getPages();

            for (PDPage page : pages) {
                page.setRotation(page.getRotation() + angle);
            }

            // Return the rotated PDF as a response
            return WebResponseUtils.pdfDocToWebResponse(
                    document,
                    GeneralUtils.generateFilename(pdfFile.getOriginalFilename(), ".pdf"),
                    tempFileManager);
        }
    }
}
