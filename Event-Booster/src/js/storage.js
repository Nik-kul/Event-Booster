export const state = {
  keyword: '',
  country: '',
  attractionId: '',
  page: 0,
  total: 0,
};

export function setFilters(keyword, country, attractionId = '') {
  Object.assign(state, { keyword, country, attractionId, page: 0 });
}
