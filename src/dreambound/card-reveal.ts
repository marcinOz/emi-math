/** Briefly reveal the played card before its magic travels to the board. */
export function revealPlayedCard(root: HTMLElement, source: HTMLElement | null, name: string, artStyle: string, spell: boolean) {
  if (!source || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return { finished: Promise.resolve(true), cancel() {} };
  }
  const rect = source.getBoundingClientRect();
  if (!rect.width || !rect.height) return { finished: Promise.resolve(true), cancel() {} };
  const card = document.createElement('div');
  card.className = 'db-play-reveal';
  card.dataset['testid'] = 'play-reveal';
  card.setAttribute('aria-hidden', 'true');
  const portrait = document.createElement('div');
  portrait.className = 'db-play-reveal__portrait';
  portrait.style.cssText = artStyle;
  const label = document.createElement('strong');
  label.textContent = name;
  const kind = document.createElement('span');
  kind.textContent = spell ? 'ZAKLĘCIE' : 'STWORZENIE';
  card.append(portrait, label, kind);
  root.append(card);
  const centerX = Math.max(75, Math.min(window.innerWidth - 75, window.innerWidth / 2));
  const centerY = Math.max(100, Math.min(window.innerHeight - 100, window.innerHeight * .42));
  card.style.left = `${centerX}px`;
  card.style.top = `${centerY}px`;
  const dx = rect.left + rect.width / 2 - centerX;
  const dy = rect.top + rect.height / 2 - centerY;
  const animation = card.animate([
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35) rotateY(80deg)`, opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(1) rotateY(0deg)', opacity: 1, offset: .36 },
    { transform: 'translate(-50%, -50%) scale(1) rotateY(0deg)', opacity: 1, offset: .8 },
    { transform: 'translate(-50%, -50%) scale(.92)', opacity: 0 },
  ], { duration: 720, easing: 'ease-out', fill: 'both' });
  let done = false;
  let resolve!: (completed: boolean) => void;
  const finished = new Promise<boolean>((complete) => { resolve = complete; });
  const settle = (completed: boolean) => {
    if (done) return;
    done = true;
    card.remove();
    animation.cancel();
    resolve(completed);
  };
  animation.onfinish = () => settle(true);
  animation.oncancel = () => settle(false);
  return { finished, cancel: () => settle(false) };
}
