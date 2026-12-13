import { useState } from "react";
import type { LengthUnit } from "@editor/utils/measurementUnits";

export type MeasurementTool = "length" | "polyline" | "rectangle" | "polygon";

/** Measurement-specific UI selections; ViddePDF still owns the PDF viewer. */
export function useMeasurementControls() {
  const [measurementUnit, setMeasurementUnit] = useState<LengthUnit>("m");
  const [measurementTool, setMeasurementTool] = useState<MeasurementTool>("length");
  return { measurementUnit, setMeasurementUnit, measurementTool, setMeasurementTool };
}
