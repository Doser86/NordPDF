package no.nordpdf.SPDF.model.api.misc;

import lombok.Data;
import lombok.EqualsAndHashCode;

import no.nordpdf.common.model.api.PDFFile;

@Data
@EqualsAndHashCode(callSuper = true)
public class ExtractAttachmentsRequest extends PDFFile {}
