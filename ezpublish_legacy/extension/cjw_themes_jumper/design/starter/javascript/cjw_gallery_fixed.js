/*
 * The fixed grid galleries of JAC (gallery block, view types grid_gallery_fixed_height and grid_gallery_fixed_width):
 * es6/cjwsite/gallery-columns.js, gallery-fixed-height.js and gallery-fixed-width.js in one file, without the
 * webpack import (getGalleryColumnCount is shared). Loaded in the page head by pagelayout/head/script.tpl; each
 * part waits for DOMContentLoaded itself.
 */
(function () {
function getCssNumber(element, name, fallback) {
  const value = window.getComputedStyle(element).getPropertyValue(name).trim();
  const parsed = parseInt(value, 10);

  return Number.isNaN(parsed) ? fallback : parsed;
}

function getGalleryColumnCount(gallery) {
  const bpXs = getCssNumber(gallery, '--gallery-breakpoint-xs', 480);
  const bpMd = getCssNumber(gallery, '--gallery-breakpoint-md', 768);
  const bpXl = getCssNumber(gallery, '--gallery-breakpoint-xl', 1200);
  const colXs = getCssNumber(gallery, '--gallery-cols-xs', 1);
  const colMd = getCssNumber(gallery, '--gallery-cols-md', 2);
  const colXl = getCssNumber(gallery, '--gallery-cols-xl', 3);
  const configured = parseInt(gallery.dataset.thumbnailsPerRow, 10) || colXl;
  const vw = window.innerWidth;

  if (vw <= bpXs) return colXs; // ≤ 480px → 1 Spalte
  if (vw < bpMd) return Math.min(colMd, configured); // 481–767px → max. 2 Spalten
  if (vw < bpXl) return Math.min(colXl, configured); // 768–1199px → max. 3 Spalten

  return configured; // ≥ 1200px → CMS-Wert
}


(function () {
  // Gap aus CSS-Variable lesen
  function getGapPx(gallery) {
    const style = getComputedStyle(gallery);
    const gapRem = parseFloat(style.getPropertyValue('--gallery-gap').trim()) || 0.25;
    const remInPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return gapRem * remInPx;
  }

  function initGallery(gallery) {
    // Alte Break-divs entfernen (bei Resize)
    Array.from(gallery.querySelectorAll('[data-gallery-break]')).forEach((br) => {
      br.remove();
    });

    // Inline-Styles auf Items zurücksetzen (bei Resize)
    Array.from(gallery.querySelectorAll('.gallery-fixed-height__item')).forEach((item) => {
      item.style.flex = '';
      item.style.maxWidth = '';
      item.style.marginRight = '';
    });

    const thumbnailsPerRow = getGalleryColumnCount(gallery);
    const items = Array.from(gallery.querySelectorAll('.gallery-fixed-height__item'));
    const gapPx = getGapPx(gallery);
    const containerWidth = gallery.offsetWidth;

    // Sonderfall: 1 Bild pro Zeile
    if (thumbnailsPerRow === 1) {
      items.forEach((item) => {
        item.style.flex = '0 0 100%';
        item.style.maxWidth = '100%';
        item.style.marginRight = '0';
      });
      return;
    }

    // Gruppen bilden
    const groups = [];
    for (let i = 0; i < items.length; i += thumbnailsPerRow) {
      groups.push(items.slice(i, i + thumbnailsPerRow));
    }

    groups.forEach((groupItems, groupIndex) => {
      const isLastGroup = groupIndex === groups.length - 1;
      let loaded = 0;
      const ratios = new Array(groupItems.length).fill(1);

      function applyGroup() {
        const totalRatio = ratios.reduce((a, b) => a + b, 0);
        const gapsInGroup = groupItems.length - 1;
        const groupAvailableWidth = containerWidth - (gapPx * gapsInGroup);
        const isIncompleteLastGroup = isLastGroup && groupItems.length < thumbnailsPerRow;

        groupItems.forEach((item, idx) => {
          const isLastItem = idx === groupItems.length - 1;
          const widthPx = (ratios[idx] / totalRatio) * groupAvailableWidth;
          const pct = (widthPx / containerWidth * 100).toFixed(4);

          item.style.flex = `1 1 ${pct}%`;
          item.style.maxWidth = isIncompleteLastGroup
            ? (isLastItem ? '100%' : `${pct}%`)
            : `${pct}%`;
          item.style.marginRight = isLastItem ? '0' : '';
        });

        // Break-div nach jeder Gruppe
        const lastItem = groupItems[groupItems.length - 1];
        const br = document.createElement('div');
        br.dataset.galleryBreak = 'true';
        br.style.width = '100%';
        br.style.height = '0';
        br.style.flexShrink = '0';
        br.style.margin = '0';
        br.style.padding = '0';
        lastItem.after(br);
      }

      groupItems.forEach((item, idx) => {
        const img = item.querySelector('img.ezimage-field');
        if (!img) {
          loaded++;
          if (loaded === groupItems.length) applyGroup();
          return;
        }

        function onLoad() {
          const w = img.naturalWidth || 1;
          const h = img.naturalHeight || 1;
          ratios[idx] = w / h;
          loaded++;
          if (loaded === groupItems.length) applyGroup();
        }

        if (img.complete && img.naturalWidth > 0) {
          onLoad();
        } else {
          img.addEventListener('load', onLoad);
          img.addEventListener('error', onLoad);
        }
      });
    });
  }

  function initAll() {
    document.querySelectorAll('.gallery-fixed-height').forEach((gallery) => {
      initGallery(gallery);
    });
  }

  // Resize mit Debounce
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initAll, 150);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
}());


(function () {
  function getGap(gallery) {
    const styles = window.getComputedStyle(gallery);
    const gap = parseFloat(styles.getPropertyValue('gap'));

    return Number.isNaN(gap) ? 0 : gap;
  }

  function waitForImages(gallery) {
    const images = Array.from(gallery.querySelectorAll('img'));

    return Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth && img.naturalHeight) {
          return Promise.resolve();
        }

        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      })
    );
  }

  function getItems(gallery) {
    if (!gallery.fixedWidthItems) {
      gallery.fixedWidthItems = Array.from(
        gallery.querySelectorAll('.gallery-fixed-width__item')
      );
    }

    return gallery.fixedWidthItems;
  }

  function resetItem(item) {
    item.style.removeProperty('height');
  }

  function getImageRatio(item) {
    const img = item.querySelector('img');

    if (!img || !img.naturalWidth || !img.naturalHeight) {
      return 1;
    }

    return img.naturalHeight / img.naturalWidth;
  }

  function createColumn() {
    const column = document.createElement('div');

    column.className = 'gallery-fixed-width__column';

    return {
      element: column,
      plannedHeight: 0,
      items: [],
    };
  }

  function createColumns(count) {
    return Array.from({ length: count }, createColumn);
  }

  function getShortestColumn(columns) {
    return columns.reduce(
      (shortest, column) => (column.plannedHeight < shortest.plannedHeight ? column : shortest),
      columns[0]
    );
  }

  function distributeItems(items, columns, columnWidth, gap) {
    items.forEach((item) => {
      const ratio = getImageRatio(item);
      const height = Math.round(columnWidth * ratio);
      const targetColumn = getShortestColumn(columns);

      item.style.height = `${height}px`;

      targetColumn.element.appendChild(item);
      targetColumn.items.push(item);

      targetColumn.plannedHeight += height;

      if (targetColumn.items.length > 1) {
        targetColumn.plannedHeight += gap;
      }
    });
  }

  function balanceColumnBottoms(columns) {
    const maxHeight = Math.max(...columns.map(column => column.plannedHeight));

    columns.forEach((column) => {
      const deficit = maxHeight - column.plannedHeight;

      if (deficit <= 1 || !column.items.length) {
        return;
      }

      const lastItem = column.items[column.items.length - 1];
      const currentHeight = parseFloat(lastItem.style.height)
        || lastItem.getBoundingClientRect().height;

      lastItem.style.height = `${Math.round(currentHeight + deficit)}px`;
      column.plannedHeight += deficit;
    });
  }

  function updateColumnHeights(columns, columnWidth, gap) {
    columns.forEach((column) => {
      column.plannedHeight = 0;

      column.items.forEach((item, idx) => {
        const ratio = getImageRatio(item);
        const height = Math.round(columnWidth * ratio);

        item.style.height = `${height}px`;
        column.plannedHeight += height + (idx > 0 ? gap : 0);
      });
    });

    balanceColumnBottoms(columns);
  }

  function rebuildColumns(gallery, items, columnCount, columnWidth, gap) {
    items.forEach(resetItem);

    const columns = createColumns(columnCount);

    distributeItems(items, columns, columnWidth, gap);
    balanceColumnBottoms(columns);

    gallery.replaceChildren();

    columns.forEach((column) => {
      gallery.appendChild(column.element);
    });

    gallery.fixedWidthColumns = columns;
    gallery.fixedWidthColumnCount = columnCount;
  }

  function initGallery(gallery) {
    waitForImages(gallery).then(() => {
      const items = getItems(gallery);

      if (!items.length) {
        return;
      }

      const columnCount = Math.max(1, getGalleryColumnCount(gallery));
      const gap = getGap(gallery);
      const galleryWidth = gallery.getBoundingClientRect().width;
      const columnWidth = (galleryWidth - gap * (columnCount - 1)) / columnCount;

      if (!columnWidth || columnWidth <= 0) {
        return;
      }

      // Spaltenanzahl unverändert (z.B. reiner Breiten-Resize ohne Breakpoint-Wechsel):
      // Zuordnung der Items zu Spalten bleibt erhalten, nur Höhen neu berechnen —
      // spart das teure Neuaufbauen des kompletten Spalten-DOM bei jedem Resize.
      if (gallery.fixedWidthColumns && gallery.fixedWidthColumnCount === columnCount) {
        updateColumnHeights(gallery.fixedWidthColumns, columnWidth, gap);
        return;
      }

      rebuildColumns(gallery, items, columnCount, columnWidth, gap);
    });
  }

  function initAll() {
    document.querySelectorAll('.gallery-fixed-width').forEach((gallery) => {
      initGallery(gallery);
    });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initAll, 150);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
}());
}());
