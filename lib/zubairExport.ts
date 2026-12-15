export type ExportProductRow = {
  name: string
  sku: string
  series: string
  categories: string
  price: string
  url: string
  imageUrl?: string
}

function escapeCsv(value: string) {
  const v = value.replace(/"/g, '""')
  return /[",\n\r]/.test(v) ? `"${v}"` : v
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Excel-friendly CSV (UTF-8 BOM) */
export function downloadProductsExcel(rows: ExportProductRow[], filenameBase: string) {
  const header = ['Product', 'SKU', 'Series', 'Categories', 'Price', 'Product URL', 'Image URL']
  const lines = [
    header.map(escapeCsv).join(','),
    ...rows.map(r =>
      [r.name, r.sku, r.series, r.categories, r.price, r.url, r.imageUrl || '']
        .map(escapeCsv)
        .join(','),
    ),
  ]
  const csv = `\uFEFF${lines.join('\r\n')}`
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${filenameBase}.csv`)
}

function waitForImages(doc: Document, timeoutMs = 8000): Promise<void> {
  const images = Array.from(doc.images)
  if (!images.length) return Promise.resolve()

  return new Promise(resolve => {
    let left = images.length
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      resolve()
    }
    const tick = () => {
      left -= 1
      if (left <= 0) done()
    }
    const timer = window.setTimeout(done, timeoutMs)
    for (const img of images) {
      if (img.complete && img.naturalWidth > 0) {
        tick()
        continue
      }
      img.addEventListener('load', tick, { once: true })
      img.addEventListener('error', tick, { once: true })
    }
    if (left <= 0) {
      window.clearTimeout(timer)
      done()
    }
  })
}

/** Print via hidden iframe (no popup) — images included; choose “Save as PDF” */
export async function downloadProductsPdf(rows: ExportProductRow[], title: string) {
  const tableRows = rows
    .map(r => {
      const img = r.imageUrl
        ? `<img src="${escapeHtml(r.imageUrl)}" alt="" width="64" height="64" />`
        : `<span class="no-img">—</span>`
      return `
      <tr>
        <td class="img-cell">${img}</td>
        <td>
          <strong>${escapeHtml(r.name)}</strong>
          ${r.sku ? `<div class="sku">SKU: ${escapeHtml(r.sku)}</div>` : ''}
        </td>
        <td>${escapeHtml(r.series)}</td>
        <td>${escapeHtml(r.categories)}</td>
        <td>${escapeHtml(r.price)}</td>
        <td class="url">${escapeHtml(r.url)}</td>
      </tr>`
    })
    .join('')

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 24px; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    p.meta { margin: 0 0 16px; color: #555; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: middle; }
    th { background: #f3f3f3; text-transform: uppercase; letter-spacing: 0.04em; font-size: 10px; }
    .img-cell { width: 72px; }
    .img-cell img {
      width: 64px;
      height: 64px;
      object-fit: cover;
      border-radius: 4px;
      display: block;
      background: #f5f5f5;
    }
    .no-img { color: #999; }
    .sku { margin-top: 4px; color: #666; font-size: 10px; font-weight: normal; }
    .url { word-break: break-all; max-width: 220px; font-size: 10px; color: #333; }
    @media print {
      body { margin: 12px; }
      .img-cell img { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p class="meta">Combaxx Fitness · ${rows.length} product${rows.length === 1 ? '' : 's'} · ${new Date().toLocaleDateString()}</p>
  <table>
    <thead>
      <tr>
        <th>Image</th>
        <th>Product</th>
        <th>Series</th>
        <th>Categories</th>
        <th>Price</th>
        <th>Product URL</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>
</body>
</html>`

  const iframe = document.createElement('iframe')
  iframe.setAttribute('title', 'PDF export')
  // Off-screen but non-zero size helps some browsers render images for print
  iframe.style.cssText =
    'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0;opacity:0;pointer-events:none;'
  document.body.appendChild(iframe)

  const frameWindow = iframe.contentWindow
  const frameDoc = frameWindow?.document
  if (!frameWindow || !frameDoc) {
    iframe.remove()
    throw new Error('Could not prepare PDF print view')
  }

  frameDoc.open()
  frameDoc.write(html)
  frameDoc.close()

  await waitForImages(frameDoc)

  try {
    frameWindow.focus()
    frameWindow.print()
  } finally {
    const remove = () => {
      if (iframe.parentNode) iframe.remove()
    }
    frameWindow.addEventListener?.('afterprint', remove)
    setTimeout(remove, 60_000)
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
