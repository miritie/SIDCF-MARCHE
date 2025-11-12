// Composant table générique avec tri/filtre simples
import { el, $ } from '../lib/dom.js';

/**
 * Render table avec tri et filtre
 * @param {HTMLElement} container
 * @param {Object} options - {columns, rows, onRowAction, sortable, filterable}
 */
export function render(container, { columns, rows, onRowAction, sortable = true, filterable = true }) {
  const state = {
    data: [...rows],
    sortKey: null,
    sortDir: 'asc',
    filter: '',
  };

  function renderTable() {
    container.innerHTML = '';

    // Filtre global
    if (filterable && rows.length > 0) {
      const filterBox = el('div', { class: 'flex gap-sm', style: { marginBottom: '12px' } },
        el('input', {
          type: 'text',
          class: 'form-input',
          placeholder: 'Rechercher...',
          value: state.filter,
          style: { maxWidth: '300px' },
          onInput: (e) => {
            state.filter = e.target.value.toLowerCase();
            renderTable();
          }
        })
      );
      container.appendChild(filterBox);
    }

    // Filtrer les données
    let filtered = state.data;
    if (state.filter) {
      filtered = state.data.filter(row => {
        return columns.some(col => {
          const value = col.render ? col.render(row) : row[col.key];
          return String(value).toLowerCase().includes(state.filter);
        });
      });
    }

    // Trier les données
    if (state.sortKey) {
      filtered.sort((a, b) => {
        const aVal = a[state.sortKey];
        const bVal = b[state.sortKey];
        const compare = aVal > bVal ? 1 : (aVal < bVal ? -1 : 0);
        return state.sortDir === 'asc' ? compare : -compare;
      });
    }

    // Table
    const table = el('table', { class: 'table table-zebra' },
      el('thead',
        el('tr', {},
          columns.map(col => {
            const isSorted = state.sortKey === col.key;
            const arrow = isSorted ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : '';

            return el('th', {
              style: sortable && col.key ? { cursor: 'pointer', userSelect: 'none' } : {},
              onClick: sortable && col.key ? () => {
                if (state.sortKey === col.key) {
                  state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
                } else {
                  state.sortKey = col.key;
                  state.sortDir = 'asc';
                }
                renderTable();
              } : undefined
            }, col.label + arrow);
          })
        )
      ),
      el('tbody', {},
        filtered.length === 0
          ? [el('tr', {},
              el('td', { colspan: columns.length, style: { textAlign: 'center', padding: '2rem', color: 'var(--gray-500)' } },
                state.filter ? 'Aucun résultat pour cette recherche' : 'Aucune donnée'
              )
            )]
          : filtered.map(row =>
              el('tr', {
                style: onRowAction ? { cursor: 'pointer' } : {},
                onClick: onRowAction ? () => onRowAction(row) : undefined
              },
                columns.map(col => {
                  const content = col.render ? col.render(row) : (row[col.key] || '-');
                  // Si content est une string HTML, utiliser innerHTML
                  if (typeof content === 'string' && content.includes('<')) {
                    const td = el('td', {});
                    td.innerHTML = content;
                    return td;
                  }
                  return el('td', {}, content);
                })
              )
            )
      )
    );

    container.appendChild(table);
  }

  renderTable();
}

// Export pour compatibilité avec ancien code
export function createTable(columns, data, options = {}) {
  const { onRowClick, emptyMessage = 'Aucune donnée' } = options;

  const table = el('table', { className: 'table' },
    el('thead',
      el('tr', {},
        columns.map(col => el('th', {}, col.label))
      )
    ),
    el('tbody', {},
      data.length === 0
        ? [el('tr', {},
            el('td', { colspan: columns.length, style: 'text-align: center; padding: 2rem;' }, emptyMessage)
          )]
        : data.map(row =>
            el('tr', {
              style: onRowClick ? 'cursor: pointer;' : '',
              onClick: onRowClick ? () => onRowClick(row) : undefined,
            },
              columns.map(col => {
                const content = col.render ? col.render(row) : (row[col.key] || '-');
                if (typeof content === 'string' && content.includes('<')) {
                  const td = el('td', {});
                  td.innerHTML = content;
                  return td;
                }
                return el('td', {}, content);
              })
            )
          )
    )
  );

  return table;
}
