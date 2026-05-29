let items = JSON.parse(localStorage.getItem('lostFoundItems')) || [];
let claims = JSON.parse(localStorage.getItem('claims')) || [];
const form = document.getElementById('itemForm');

form.addEventListener('submit', e => {
  e.preventDefault();
  const id = editId.value || Date.now().toString();
  const item = { id, itemName:itemName.value, description:description.value, category:category.value, location:location.value, date:date.value, image:image.value, status:status.value };
  const index = items.findIndex(i => i.id === id);
  if(index >= 0) items[index] = item; else items.push(item);
  save(); form.reset(); editId.value=''; render();
});
function save(){ localStorage.setItem('lostFoundItems', JSON.stringify(items)); localStorage.setItem('claims', JSON.stringify(claims)); }
function render(){
  const q = searchInput.value.toLowerCase();
  const filtered = items.filter(i => [i.itemName,i.category,i.location].join(' ').toLowerCase().includes(q)).filter(i => !filterStatus.value || i.status === filterStatus.value);
  itemList.innerHTML = filtered.length ? '' : '<p>No items found.</p>';
  filtered.forEach(i => {
    const div = document.createElement('div'); div.className='item';
    div.innerHTML = `
      ${i.image ? `<img src="${i.image}" alt="${i.itemName}">` : '<img alt="No image">'}
      <h3>${i.itemName}</h3><p>${i.description}</p>
      <p><b>Category:</b> ${i.category}</p><p><b>Location:</b> ${i.location}</p>
      <p><b>Date:</b> ${i.date}</p><p><b>Status:</b> ${i.status}</p>
      <div class="actions">
        <button class="claim" onclick="requestClaim('${i.id}')">Request Claim</button>
        <button class="edit" onclick="editItem('${i.id}')">Edit</button>
        <button class="delete" onclick="deleteItem('${i.id}')">Delete</button>
      </div>`;
    itemList.appendChild(div);
  });
  renderClaims(); updateCards();
}
function requestClaim(id){ const name = prompt('Enter claimant name:'); if(name){ claims.push({id:Date.now().toString(), itemId:id, name, status:'Pending'}); save(); render(); } }
function renderClaims(){
  claimList.innerHTML = claims.length ? '' : '<p>No claim requests.</p>';
  claims.forEach(c => { const item = items.find(i=>i.id===c.itemId); const div = document.createElement('div'); div.className='claim-box'; div.innerHTML=`<b>${c.name}</b> requested to claim <b>${item ? item.itemName : 'Deleted Item'}</b> - ${c.status}<br><button class="approve" onclick="approveClaim('${c.id}')">Approve</button> <button class="delete" onclick="rejectClaim('${c.id}')">Reject</button>`; claimList.appendChild(div); });
}
function approveClaim(id){ const c=claims.find(x=>x.id===id); c.status='Approved'; const item=items.find(i=>i.id===c.itemId); if(item)item.status='Claimed'; save(); render(); }
function rejectClaim(id){ const c=claims.find(x=>x.id===id); c.status='Rejected'; save(); render(); }
function editItem(id){ const i=items.find(x=>x.id===id); editId.value=i.id; itemName.value=i.itemName; description.value=i.description; category.value=i.category; location.value=i.location; date.value=i.date; image.value=i.image; status.value=i.status; location.href='#form'; }
function deleteItem(id){ if(confirm('Delete this item?')){ items=items.filter(i=>i.id!==id); save(); render(); } }
function updateCards(){ lostCount.textContent=items.filter(i=>i.status==='Lost').length; foundCount.textContent=items.filter(i=>i.status==='Found').length; claimedCount.textContent=items.filter(i=>i.status==='Claimed').length; returnedCount.textContent=items.filter(i=>i.status==='Returned').length; }
searchInput.addEventListener('input', render); filterStatus.addEventListener('change', render); render();
