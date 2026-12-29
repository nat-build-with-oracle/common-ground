export type TerminalSnapshot = {
  botId: string; content: string; capturedAt: number;
  status: "live" | "unavailable"; error?: string;
  /** What it does, in one line, read from the whole screen; content is only its end. */ doing?: { what: string; since: string };
};
