import Pagination from 'tui-pagination';
import { PAGE_SIZE } from './api.js';

const container = document.querySelector('#pages');
let pagination;
let updating = false;
let onChange;

export function renderPages(totalPages, currentPage, callback) {
  onChange = callback;
  container.hidden = totalPages <= 1;
  if (totalPages <= 1) return;
  updating = true;
  if (!pagination) {
    pagination = new Pagination(container, {
      totalItems: totalPages * PAGE_SIZE,
      itemsPerPage: PAGE_SIZE,
      visiblePages: 5,
      page: currentPage + 1,
      usageStatistics: false,
      template: {
        page: '<a href="#" class="tui-page-btn" aria-label="Page {{page}}">{{page}}</a>',
        currentPage: '<strong class="tui-page-btn tui-is-selected" aria-current="page">{{page}}</strong>',
        moveButton: '<a href="#" class="tui-page-btn tui-{{type}}" aria-label="{{type}} page"><span class="tui-ico-{{type}}">{{type}}</span></a>',
        disabledMoveButton: '<span class="tui-page-btn tui-is-disabled tui-{{type}}" aria-disabled="true"><span class="tui-ico-{{type}}">{{type}}</span></span>',
        moreButton: '<a href="#" class="tui-page-btn tui-{{type}}-is-ellip" aria-label="More pages"><span class="tui-ico-ellip">...</span></a>'
      }
    });
    pagination.on('afterMove', ({ page }) => {
      if (!updating) onChange(page - 1);
    });
  } else {
    pagination.setTotalItems(totalPages * PAGE_SIZE);
    pagination.movePageTo(currentPage + 1);
  }
  updating = false;
  const last = container.querySelector('.tui-last');
  if (last) last.firstElementChild.textContent = totalPages;
  const first = container.querySelector('.tui-first');
  if (first) first.firstElementChild.textContent = '1';
  container.classList.toggle('at-start', currentPage < 5);
  container.classList.toggle('at-end', currentPage >= Math.floor((totalPages - 1) / 5) * 5);
}
