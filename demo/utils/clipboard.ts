const selectCopyTarget = (target: HTMLElement): string | undefined => {
  target.focus({ preventScroll: true });

  if (
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && target.selectionStart !== null)
  ) {
    target.select();
    target.setSelectionRange(0, target.value.length);
    return target.value;
  }

  const selection = target.ownerDocument.getSelection();
  if (!selection) return;

  const activeElement = target.ownerDocument.activeElement;
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    activeElement.blur();
  }

  const range = target.ownerDocument.createRange();
  range.selectNodeContents(target);
  selection.removeAllRanges();
  selection.addRange(range);
  return selection.toString();
};

export const copyText = async (value: string, copyTarget?: HTMLElement | null) => {
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      copied = true;
    }
  } catch {}

  if (!copied && copyTarget) {
    try {
      if (selectCopyTarget(copyTarget) === value) {
        copied = copyTarget.ownerDocument.execCommand('copy');
      }
    } catch {}
  }

  return copied;
};
