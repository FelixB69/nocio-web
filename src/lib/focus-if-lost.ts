export function focusIfLost(...ids: string[]): void {
  setTimeout(() => {
    if (document.activeElement !== document.body) return;
    ids
      .map((id) => document.getElementById(id))
      .find((element) => element !== null)
      ?.focus();
  }, 50);
}
