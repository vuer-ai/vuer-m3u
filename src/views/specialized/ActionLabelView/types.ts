export interface ActionInterval {
  ts: number;
  te: number;
  label: string;
}

export interface ActionLabelInput {
  intervals: ActionInterval[];
}
