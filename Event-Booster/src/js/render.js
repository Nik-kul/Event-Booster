const placeholder = new URL('../images/placeholder.svg', import.meta.url).href;

export function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

export function venue(event) {
  return event._embedded?.venues?.[0] || {};
}

export function image(event, className, large = false) {
  const target = large ? 650 : 350;
  const images = (event.images || []).filter(item => item.url);
  images.sort((a, b) => Math.abs((a.width || 0) - target) - Math.abs((b.width || 0) - target));
  const img = node('img', className);
  img.src = images[0]?.url || placeholder;
  img.alt = event.name || 'Event';
  img.loading = large ? 'eager' : 'lazy';
  img.addEventListener('error', () => { img.src = placeholder; }, { once: true });
  return img;
}

export function renderEvents(events, openEvent) {
  const list = document.querySelector('#events');
  list.replaceChildren();
  events.forEach((event, index) => {
    const card = node('button', 'event');
    card.type = 'button';
    card.style.animationDelay = `${Math.min(index, 15) * 32}ms`;
    const location = node('small', 'venue');
    const pin = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    pin.setAttribute('viewBox', '0 0 16 16');
    pin.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M8 1a5 5 0 0 0-5 5c0 3 5 9 5 9s5-6 5-9a5 5 0 0 0-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z');
    pin.append(path);
    location.append(pin, document.createTextNode(venue(event).name || 'Venue TBA'));
    card.append(image(event), node('strong', '', event.name || 'Untitled event'),
      node('small', '', event.dates?.start?.localDate || 'Date TBA'), location);
    card.addEventListener('click', () => openEvent(event, card));
    list.append(card);
  });
}
