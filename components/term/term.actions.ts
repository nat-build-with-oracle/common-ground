import { setOffice, useOffice } from "../store";

/** Opening a terminal never grants input: it always opens read only, and moving to another one gives the keyboard back. */
export function openTerminal(id: string, { select = true } = {}) {
  const state = useOffice.getState();
  const live = state.bots.some(bot => bot.id === id && bot.status !== "offline");
  if (state.preview || !live) return false;
  setOffice({
    terminalFull: id,
    terminalInput: null,
    ...(select ? { selected: id, pickedResidentIds: new Set(state.pickedResidentIds).add(id) } : {}),
  });
  return true;
}

/** Upgrade the currently visible read-only terminal after the named button is pressed. */
export function enableTerminalInput(id: string) {
  const state = useOffice.getState();
  if (state.preview || state.terminalFull !== id || !state.bots.some(bot => bot.id === id && bot.status !== "offline")) return false;
  setOffice({ terminalInput: id });
  return true;
}

export function closeTerminal() {
  setOffice({ terminalFull: null, terminalInput: null });
}
