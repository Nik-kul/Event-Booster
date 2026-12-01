import { getEvent } from './api.js';
import { image, node, venue } from './render.js';

const modal = document.querySelector('#modal');
const details = document.querySelector('#details');
const closeButton = modal.querySelector('.close');
let controller;
let previousFocus;
let moreEvents;

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function section(info, title, text) {
  info.append(node('h2', '', title), node('p', '', text || 'Not available'));
}

function ticketLink(url, label) {
  const link = node('a', 'buy', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function renderDetails(event) {
  const title = node('h2', 'visually-hidden', event.name);
  title.id = 'modal-title';
  details.replaceChildren(title);
  const grid = node('div', 'detail-grid');
  const info = node('div', 'info');
  const v = venue(event);
  const start = event.dates?.start || {};
  const artist = event._embedded?.attractions?.[0];
  section(info, 'INFO', event.info || event.pleaseNote || event.name);
  section(info, 'WHEN', [start.localDate, [start.localTime?.slice(0, 5), event.dates?.timezone && `(${event.dates.timezone})`].filter(Boolean).join(' ')].filter(Boolean).join('\n'));
  section(info, 'WHERE', [[v.city?.name, v.country?.name].filter(Boolean).join(', '), v.name].filter(Boolean).join('\n'));
  section(info, 'WHO', event._embedded?.attractions?.map(item => item.name).join(', ') || event.name);
  info.append(node('h2', '', 'PRICES'));
  const url = safeUrl(event.url);
  const ranges = event.priceRanges || [];
  if (!ranges.length) info.append(node('p', 'muted', 'Prices are not available.'));
  ranges.forEach(price => {
    const label = node('p', 'price');
    label.append(node('span', 'ticket-icon', '▥'), document.createTextNode(`${price.type || 'Ticket'} ${price.min ?? '—'}–${price.max ?? '—'} ${price.currency || ''}`));
    info.append(label);
    if (url && !event.demo) info.append(ticketLink(url, 'BUY TICKETS'));
    if (event.demo) {
      const button = node('button', 'buy', 'BUY TICKETS');
      button.disabled = true;
      button.title = 'Past sample event — tickets are unavailable';
      info.append(button);
    }
  });
  if (!ranges.length && url && !event.demo) info.append(ticketLink(url, 'BUY TICKETS'));
  if (event.demo) info.append(node('p', 'muted demo-note', 'Sample event — tickets are unavailable.'));
  else if (!url) info.append(node('p', 'muted', 'Ticket link is not available.'));
  grid.append(image(event, 'poster', true), info);
  details.append(image(event, 'avatar', true), grid);
  const more = node('button', 'more', 'MORE FROM THIS AUTHOR');
  more.type = 'button';
  more.addEventListener('click', () => { modal.close(); moreEvents(artist, event); });
  details.append(more);
}

export async function openEvent(event, card) {
  controller?.abort();
  const request = new AbortController();
  controller = request;
  previousFocus = card;
  renderDetails(event);
  if (!modal.open) modal.showModal();
  closeButton.focus();
  if (event.demo) return;
  const loading = node('p', 'modal-status', 'Loading event details…');
  details.append(loading);
  try {
    const full = await getEvent(event.id, request.signal);
    if (!request.signal.aborted && modal.open) renderDetails({ ...event, ...full });
  } catch {
    if (!request.signal.aborted && modal.open) loading.textContent = 'Live details unavailable — showing search results.';
  }
}

export function setupModal(callback) {
  moreEvents = callback;
  closeButton.addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
  modal.addEventListener('close', () => {
    controller?.abort();
    previousFocus?.focus({ preventScroll: true });
  });
}
