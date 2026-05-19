export interface DetectionBox {
  ts: number;
  te: number;
  bbox: [number, number, number, number]; // [x, y, w, h]
  label?: string;
}

export interface DetectionBoxInput {
  boxes: DetectionBox[];
}
