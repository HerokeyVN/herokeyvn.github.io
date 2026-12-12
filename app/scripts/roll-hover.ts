// Header-style letter roll for button/link labels: wraps the first text
// node in a clip whose duplicate label rolls up on hover/focus.
export function mountRollHover() {
  document.querySelectorAll<HTMLElement>('.brand,.quiet-link,.index-name,.repo-list a,.hud-explore,.hud-top,.chapter-copy summary').forEach(el => {
    const textNode = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent?.trim());
    if (!textNode?.textContent) return;
    const label = textNode.textContent.trim();
    const clip = document.createElement('span');
    clip.className = 'roll-clip';
    const roll = document.createElement('span');
    roll.className = 'roll-text';
    roll.dataset.label = label;
    roll.textContent = label;
    clip.append(roll);
    textNode.replaceWith(clip);
    (el.closest('a,button,summary') ?? el).classList.add('roll-hover');
  });
}
