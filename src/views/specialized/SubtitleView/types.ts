export interface SubtitleCue {
  ts: number;
  te: number;
  text: string;
}

export interface SubtitleInput {
  cues: SubtitleCue[];
}
