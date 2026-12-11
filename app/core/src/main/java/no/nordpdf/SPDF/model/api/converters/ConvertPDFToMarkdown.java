package no.nordpdf.SPDF.model.api.converters;

import java.nio.charset.StandardCharsets;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.multipart.MultipartFile;

import io.github.pixee.security.Filenames;
import io.swagger.v3.oas.annotations.Operation;

import lombok.RequiredArgsConstructor;

import no.nordpdf.SPDF.config.swagger.MarkdownConversionResponse;
import no.nordpdf.common.annotations.AutoJobPostMapping;
import no.nordpdf.common.annotations.api.ConvertApi;
import no.nordpdf.common.enumeration.ResourceWeight;
import no.nordpdf.common.model.api.PDFFile;
import no.nordpdf.common.model.tool.ToolFormat;
import no.nordpdf.common.model.tool.ToolIO;
import no.nordpdf.common.pdf.PdfMarkdownExtractor;
import no.nordpdf.common.util.TempFile;
import no.nordpdf.common.util.TempFileManager;
import no.nordpdf.common.util.WebResponseUtils;
import stirling.software.jpdfium.PdfDocument;

@ConvertApi
@RequiredArgsConstructor
public class ConvertPDFToMarkdown {

    private final TempFileManager tempFileManager;
    private final PdfMarkdownExtractor markdownExtractor;

    @AutoJobPostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            value = "/pdf/markdown",
            resourceWeight = ResourceWeight.MEDIUM_WEIGHT)
    @MarkdownConversionResponse
    @ToolIO(produces = ToolFormat.MARKDOWN)
    @Operation(
            summary = "Convert PDF to Markdown",
            description = "This endpoint converts a PDF file to Markdown format.")
    public ResponseEntity<byte[]> processPdfToMarkdown(@ModelAttribute PDFFile file)
            throws Exception {
        MultipartFile inputFile = file.getFileInput();

        String originalName = Filenames.toSimpleFileName(inputFile.getOriginalFilename());
        String baseName =
                originalName.contains(".")
                        ? originalName.substring(0, originalName.lastIndexOf('.'))
                        : originalName;

        String markdown;
        try (TempFile tempInput = new TempFile(tempFileManager, ".pdf")) {
            inputFile.transferTo(tempInput.getFile());
            try (PdfDocument doc = PdfDocument.open(tempInput.getPath())) {
                markdown = markdownExtractor.convert(doc);
            }
        }

        return WebResponseUtils.bytesToWebResponse(
                markdown.getBytes(StandardCharsets.UTF_8),
                baseName + ".md",
                MediaType.valueOf("text/markdown"));
    }
}
