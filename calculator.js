/* Interior BOQ Calculator — MIT licensed; no network or storage. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BOQ = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const units = ['sq ft', 'sq m', 'running ft', 'running m', 'nos', 'lot'];
  function nonnegative(value, label, max = 1e7) {
    if (value === '' || value === null || value === undefined ||
        (typeof value === 'string' && !value.trim())) throw new Error(label + ' is required.');
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0 || n > max) throw new Error(label + ' must be between 0 and ' + max + '.');
    return n;
  }
  // Round positive amounts to paise; all subsequent financial sums use integer paise.
  function paise(n) {
    const p = Math.round((n + Number.EPSILON * Math.max(1, n)) * 100);
    if (!Number.isSafeInteger(p)) throw new Error('Amount exceeds supported range.');
    return p;
  }
  function calculate(lines, options = {}) {
    if (!Array.isArray(lines) || lines.length === 0 || lines.length > 200)
      throw new Error('Add between 1 and 200 items.');
    const discount = nonnegative(options.discount ?? 0, 'Discount %', 100);
    const gst = nonnegative(options.gst ?? 0, 'GST %', 100);
    const items = lines.map((line, index) => {
      const label = 'Item ' + (index + 1);
      const name = String(line.name ?? '').trim();
      if (!name || name.length > 120) throw new Error(label + ': enter a description (1–120 characters).');
      if (!units.includes(line.unit)) throw new Error(label + ': choose a valid unit.');
      const mode = line.mode ?? 'manual';
      if (!['manual', 'area', 'length'].includes(mode)) throw new Error(label + ': invalid quantity method.');
      let quantity;
      if (mode === 'manual') quantity = nonnegative(line.qty, label + ' quantity', 1e6);
      else {
        const length = nonnegative(line.length, label + ' length', 1e4);
        const count = nonnegative(line.count, label + ' count', 10000);
        if (!Number.isInteger(count)) throw new Error(label + ': count must be a whole number.');
        if (mode === 'area') {
          if (!['sq ft', 'sq m'].includes(line.unit)) throw new Error(label + ': area requires a square unit.');
          quantity = length * nonnegative(line.width, label + ' width', 1e4) * count;
        } else {
          if (!['running ft', 'running m'].includes(line.unit)) throw new Error(label + ': length requires a running unit.');
          quantity = length * count;
        }
      }
      if (quantity > 1e6) throw new Error(label + ': quantity exceeds 1,000,000.');
      const waste = nonnegative(line.waste ?? 0, label + ' waste %', 100);
      const materialRate = nonnegative(line.materialRate, label + ' material rate');
      const labourRate = nonnegative(line.labourRate, label + ' labour rate');
      // Wastage increases material purchased, not the installed labour quantity.
      const materialQty = quantity * (1 + waste / 100);
      const material = paise(materialQty * materialRate);
      const labour = paise(quantity * labourRate);
      const total = material + labour;
      if (!Number.isSafeInteger(total)) throw new Error(label + ': total exceeds supported range.');
      return { name, unit: line.unit, quantity, materialQty, material, labour, total, materialRate, labourRate, waste };
    });
    const sum = field => items.reduce((acc, row) => acc + row[field], 0);
    const material = sum('material'), labour = sum('labour'), subtotal = material + labour;
    if (![material, labour, subtotal].every(Number.isSafeInteger) || subtotal > 1e14)
      throw new Error('Estimate exceeds supported range.');
    const discountAmount = Math.round(subtotal * discount / 100);
    const taxable = subtotal - discountAmount;
    const tax = Math.round(taxable * gst / 100);
    const total = taxable + tax;
    if (!Number.isSafeInteger(total)) throw new Error('Estimate exceeds supported range.');
    return { items, material, labour, subtotal, discountAmount, taxable, tax, total, discount, gst };
  }
  function csvCell(value) {
    let s = String(value);
    // Protect spreadsheets against formula execution, including leading whitespace.
    if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function csv(result) {
    const rows = [
      ['Description', 'Unit', 'Installed quantity', 'Material quantity incl. waste', 'Material rate INR', 'Labour rate INR', 'Waste %', 'Material INR', 'Labour INR', 'Line total INR'],
      ...result.items.map(r => [r.name, r.unit, r.quantity.toFixed(4), r.materialQty.toFixed(4), r.materialRate.toFixed(2), r.labourRate.toFixed(2), r.waste, (r.material/100).toFixed(2), (r.labour/100).toFixed(2), (r.total/100).toFixed(2)]),
      [], ['Subtotal INR', (result.subtotal/100).toFixed(2)],
      ['Discount INR', (result.discountAmount/100).toFixed(2)],
      ['Taxable INR', (result.taxable/100).toFixed(2)],
      ['GST INR', (result.tax/100).toFixed(2)],
      ['Grand total INR', (result.total/100).toFixed(2)]
    ];
    return rows.map(r => r.map(csvCell).join(',')).join('\r\n');
  }
  return { calculate, csv, units };
});
