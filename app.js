const INDIAN_STATES = [
  '', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry'
];

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
  'United Arab Emirates', 'Singapore', 'Germany', 'France', 'Japan',
  'New Zealand', 'Saudi Arabia', 'Other'
];

let taxMode = 'cgst';
let items = [{ desc: 'Consulting / Service', qty: 1, rate: 1000, gst: 18 }];
let deferredPrompt = null;

function populateDropdown(id, list, defaultVal, emptyLabel) {
  const sel = document.getElementById(id);
  if (!sel) return;
  sel.innerHTML = '';
  list.forEach(function (val) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val || emptyLabel || '-- Select --';
    if (val === defaultVal) opt.selected = true;
    sel.appendChild(opt);
  });
}

function applyPaymentTerms() {
  const termsEl = document.getElementById('payTerms');
  const invDateEl = document.getElementById('invDate');
  const dueDateEl = document.getElementById('dueDate');
  if (!termsEl || !invDateEl || !dueDateEl) return;
  if (termsEl.value === 'custom' || !invDateEl.value) return;

  const d = new Date(invDateEl.value + 'T00:00:00');
  d.setDate(d.getDate() + parseInt(termsEl.value, 10));
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  dueDateEl.value = yyyy + '-' + mm + '-' + dd;
}

function installApp() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(function () { deferredPrompt = null; });
  } else {
    alert(
      'To install on your Home Screen:\n' +
      '• On Android Chrome: Tap menu (⋮) → "Add to Home screen" or "Install app".\n' +
      '• On iPhone/iPad Safari: Tap Share → "Add to Home Screen".'
    );
  }
}

function setTaxMode(mode) {
  taxMode = mode;
  document.getElementById('btn-cgst').classList.toggle('active', mode === 'cgst');
  document.getElementById('btn-igst').classList.toggle('active', mode === 'igst');
  updatePreview();
}

function renderItemInputs() {
  const container = document.getElementById('items-container');
  if (!container) return;
  container.innerHTML = '';

  items.forEach(function (item, i) {
    const row = document.createElement('div');
    row.className = 'item-row';

    const descIn = document.createElement('input');
    descIn.placeholder = 'Item / Service';
    descIn.value = item.desc;
    descIn.addEventListener('input', function () { items[i].desc = this.value; updatePreview(); });

    const qtyIn = document.createElement('input');
    qtyIn.type = 'number';
    qtyIn.min = '1';
    qtyIn.placeholder = 'Qty';
    qtyIn.value = item.qty;
    qtyIn.addEventListener('input', function () { items[i].qty = parseFloat(this.value) || 0; updatePreview(); });

    const rateIn = document.createElement('input');
    rateIn.type = 'number';
    rateIn.min = '0';
    rateIn.step = '0.01';
    rateIn.placeholder = 'Rate ₹';
    rateIn.value = item.rate;
    rateIn.addEventListener('input', function () { items[i].rate = parseFloat(this.value) || 0; updatePreview(); });

    const gstIn = document.createElement('input');
    gstIn.type = 'number';
    gstIn.min = '0';
    gstIn.max = '28';
    gstIn.step = '0.1';
    gstIn.placeholder = 'GST%';
    gstIn.value = item.gst;
    gstIn.addEventListener('input', function () { items[i].gst = parseFloat(this.value) || 0; updatePreview(); });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-danger';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', function () { removeItem(i); });

    row.appendChild(descIn);
    row.appendChild(qtyIn);
    row.appendChild(rateIn);
    row.appendChild(gstIn);
    row.appendChild(delBtn);
    container.appendChild(row);
  });
}

function addItem() {
  items.push({ desc: '', qty: 1, rate: 0, gst: 18 });
  renderItemInputs();
  updatePreview();
}

function removeItem(index) {
  if (items.length <= 1) return;
  items.splice(index, 1);
  renderItemInputs();
  updatePreview();
}

function loadLogo(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = document.getElementById('preview-logo');
    img.src = e.target.result;
    img.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function formatINR(num) {
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function joinRegion(state, country) {
  return [state, country].filter(Boolean).join(', ');
}

function updatePreview() {
  const sName = document.getElementById('sellerName').value.trim() || 'Your Business Name';
  const sGST = document.getElementById('sellerGST').value.trim();
  const sAddr = document.getElementById('sellerAddr').value.trim();
  const sState = document.getElementById('sellerState').value;
  const sCountry = document.getElementById('sellerCountry').value;
  const sUPI = document.getElementById('sellerUPI').value.trim();

  document.getElementById('p-sellerName').textContent = sName;
  document.getElementById('p-sellerAddr').textContent = sAddr;
  document.getElementById('p-sellerRegion').textContent = joinRegion(sState, sCountry);
  document.getElementById('p-sellerGST').textContent = sGST ? ('GSTIN: ' + sGST) : '';

  document.getElementById('p-invNo').textContent = document.getElementById('invNo').value || 'INV-001';
  document.getElementById('p-invDate').textContent = document.getElementById('invDate').value || '';

  const paySelect = document.getElementById('payTerms');
  document.getElementById('p-payTerms').textContent = paySelect.options[paySelect.selectedIndex].text;
  document.getElementById('p-dueDate').textContent = document.getElementById('dueDate').value || '-';

  document.getElementById('p-buyerName').textContent = document.getElementById('buyerName').value.trim() || 'Customer Name';
  document.getElementById('p-buyerAddr').textContent = document.getElementById('buyerAddr').value.trim();
  const bState = document.getElementById('buyerState').value;
  const bCountry = document.getElementById('buyerCountry').value;
  document.getElementById('p-buyerRegion').textContent = joinRegion(bState, bCountry);
  const bGST = document.getElementById('buyerGST').value.trim();
  document.getElementById('p-buyerGST').textContent = bGST ? ('GSTIN: ' + bGST) : '';

  document.getElementById('p-taxMode').textContent = taxMode === 'cgst' ? 'CGST + SGST' : 'IGST';

  const tbody = document.getElementById('p-items');
  tbody.innerHTML = '';
  let subtotal = 0;
  let totalTax = 0;

  items.forEach(function (item) {
    const base = (item.qty || 0) * (item.rate || 0);
    const tax = base * ((item.gst || 0) / 100);
    subtotal += base;
    totalTax += tax;

    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + (item.desc || '-') + '</td>' +
      '<td class="num">' + (item.qty || 0) + '</td>' +
      '<td class="num">' + (item.rate || 0).toFixed(2) + '</td>' +
      '<td class="num">' + (item.gst || 0) + '%</td>' +
      '<td class="num">' + (base + tax).toFixed(2) + '</td>';
    tbody.appendChild(tr);
  });

  const grandTotal = subtotal + totalTax;
  document.getElementById('p-subtotal').textContent = formatINR(subtotal);
  if (taxMode === 'cgst') {
    document.getElementById('row-cgst').style.display = 'flex';
    document.getElementById('row-sgst').style.display = 'flex';
    document.getElementById('row-igst').style.display = 'none';
    document.getElementById('p-cgst').textContent = formatINR(totalTax / 2);
    document.getElementById('p-sgst').textContent = formatINR(totalTax / 2);
  } else {
    document.getElementById('row-cgst').style.display = 'none';
    document.getElementById('row-sgst').style.display = 'none';
    document.getElementById('row-igst').style.display = 'flex';
    document.getElementById('p-igst').textContent = formatINR(totalTax);
  }
  document.getElementById('p-grand').textContent = formatINR(grandTotal);

  const notes = document.getElementById('invNotes').value.trim();
  const notesEl = document.getElementById('p-notes');
  if (notes) {
    notesEl.textContent = notes;
    notesEl.style.display = 'block';
  } else {
    notesEl.style.display = 'none';
  }

  const customMsg = document.getElementById('customMsg').value.trim();
  document.getElementById('p-customMsg').textContent = customMsg || 'Thank you for your business!';

  // UPI QR Code
  const qrContainer = document.getElementById('qr-container');
  const qrDiv = document.getElementById('qrcode');
  if (sUPI && grandTotal > 0 && typeof QRCode !== 'undefined') {
    qrContainer.style.display = 'block';
    document.getElementById('p-upiId').textContent = sUPI;
    const upiLink = 'upi://pay?pa=' + encodeURIComponent(sUPI) +
      '&pn=' + encodeURIComponent(sName) +
      '&am=' + grandTotal.toFixed(2) + '&cu=INR';
    qrDiv.innerHTML = '';
    new QRCode(qrDiv, { text: upiLink, width: 112, height: 112 });
  } else {
    qrContainer.style.display = 'none';
  }
}

function downloadPDF() {
  const element = document.getElementById('invoice-preview');
  const invNo = (document.getElementById('invNo').value || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
  if (typeof html2pdf === 'undefined') {
    alert('PDF library is still loading. Please check your internet connection and try again.');
    return;
  }
  html2pdf().set({
    margin: 8,
    filename: invNo + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(element).save();
}

function resetForm() {
  document.querySelectorAll('input:not([type="file"]):not([type="date"]), textarea').forEach(function (el) {
    el.value = el.id === 'invNo' ? 'INV-001' : '';
  });
  document.getElementById('sellerState').value = 'Uttar Pradesh';
  document.getElementById('buyerState').value = '';
  document.getElementById('sellerCountry').value = 'India';
  document.getElementById('buyerCountry').value = 'India';
  document.getElementById('payTerms').value = '15';
  document.getElementById('invDate').valueAsDate = new Date();
  applyPaymentTerms();
  document.getElementById('preview-logo').style.display = 'none';
  document.getElementById('logoInput').value = '';
  items = [{ desc: '', qty: 1, rate: 0, gst: 18 }];
  renderItemInputs();
  updatePreview();
}

function initApp() {
  populateDropdown('sellerState', INDIAN_STATES, 'Uttar Pradesh', '-- Select State --');
  populateDropdown('buyerState', INDIAN_STATES, '', '-- Select State --');
  populateDropdown('sellerCountry', COUNTRIES, 'India', '-- Select Country --');
  populateDropdown('buyerCountry', COUNTRIES, 'India', '-- Select Country --');

  const invDate = document.getElementById('invDate');
  if (invDate) invDate.valueAsDate = new Date();
  applyPaymentTerms();

  const addBtn = document.getElementById('addItemBtn');
  if (addBtn) addBtn.addEventListener('click', addItem);

  renderItemInputs();
  updatePreview();

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
