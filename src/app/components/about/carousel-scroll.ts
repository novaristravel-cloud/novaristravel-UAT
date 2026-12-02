export function scrollCarousel(track: HTMLElement | undefined, direction: number): void {
  if (!track) {
    return;
  }

  const card = track.querySelector<HTMLElement>(':scope > *');
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = (card?.offsetWidth ?? track.clientWidth) + gap;
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  const atStart = track.scrollLeft <= 8;
  const atEnd = track.scrollLeft >= max - 8;

  if (direction > 0 && atEnd) {
    track.scrollTo({ left: 0, behavior: 'smooth' });
    return;
  }

  if (direction < 0 && atStart) {
    track.scrollTo({ left: max, behavior: 'smooth' });
    return;
  }

  track.scrollBy({ left: direction * step, behavior: 'smooth' });
}
