import { getEvents, PAGE_SIZE } from './api.js';
import { demoEvents } from './demo.js';
import { renderEvents } from './render.js';
import { renderPages } from './pagination.js';
import { openEvent, setupModal } from './modal.js';
import { state, setFilters } from './storage.js';

const list = document.querySelector('#events');
const status = document.querySelector('#status');
const search = document.querySelector('#search');
const country = document.querySelector('#country');
const filters = document.querySelector('#filters');
let controller;
let debounce;

const countries = 'AR AU AT BE BR BG CA CL CO CR CZ DK EC EE FI FR DE GH GB GR HK HU IS IN ID IE IL IT JP KR LV LT LU MY MT MX NL NZ NO PE PL PT RO SA SG SK SI ZA ES SE CH TW TH TR UA AE US UY'.split(' ');
const names = new Intl.DisplayNames(['en'], { type: 'region' });
countries.sort((a, b) => names.of(a).localeCompare(names.of(b)))
  .forEach(code => country.add(new Option(names.of(code), code)));

function sampleResults() {
  const query = state.keyword.toLowerCase();
  const results = demoEvents.filter(event => {
    const artist = event._embedded.attractions[0];
    return (!query || `${event.name} ${artist.name}`.toLowerCase().includes(query)) &&
      (!state.country || state.country === 'UA') &&
      (!state.attractionId || state.attractionId === artist.id);
  });
  return {
    events: results.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE),
    total: Math.ceil(results.length / PAGE_SIZE),
  };
}

async function loadEvents() {
  controller?.abort();
  const request = new AbortController();
  controller = request;
  list.setAttribute('aria-busy', 'true');
  status.textContent = 'Loading events…';
  let result;
  let demo = false;
  try {
    if (state.attractionId.startsWith('demo-') || new URLSearchParams(location.search).has('demo')) throw new Error('Demo mode');
    const data = await getEvents(state, request.signal);
    result = {
      events: data._embedded?.events || [],
      total: Math.min(data.page?.totalPages || 0, Math.floor(1000 / PAGE_SIZE)),
    };
  } catch (error) {
    if (request.signal.aborted) return;
    demo = true;
    result = sampleResults();
  }
  if (request.signal.aborted) return;
  state.total = result.total;
  if (state.page >= state.total && state.page > 0) {
    state.page = 0;
    return loadEvents();
  }
  renderEvents(result.events, openEvent);
  renderPages(state.total, state.page, page => {
    if (page === state.page) return;
    state.page = page;
    loadEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  list.setAttribute('aria-busy', 'false');
  status.textContent = demo
    ? (result.events.length ? 'Demo mode — sample events, not live tickets.' : 'Demo mode — no matching sample events.')
    : (result.events.length ? '' : 'No events found. Try another search.');
}

function updateFilters() {
  setFilters(search.value.trim(), country.value);
  loadEvents();
}

search.addEventListener('input', () => {
  clearTimeout(debounce);
  controller?.abort();
  debounce = setTimeout(updateFilters, 350);
});
country.addEventListener('change', () => { clearTimeout(debounce); updateFilters(); });
filters.addEventListener('submit', event => {
  event.preventDefault();
  clearTimeout(debounce);
  updateFilters();
});

setupModal((artist, event) => {
  clearTimeout(debounce);
  search.value = artist?.name || event.name;
  country.value = '';
  setFilters(artist?.id ? '' : search.value, '', artist?.id || '');
  loadEvents();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

loadEvents();
