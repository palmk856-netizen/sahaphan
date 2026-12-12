import { createClient } from '@supabase/supabase-js';
import './style.css';

// ใส่ค่า Project URL และ anon/publishable key จาก Supabase ที่นี่
const SUPABASE_URL = 'sb_secret_5amJtm0RDnUhlBDAvijU-A_g-CFA9dU';
const SUPABASE_ANON_KEY = 'ใส่_SUPABASE_ANON_KEY';
const configured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('ใส่_')
  && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes('ใส่_');
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (id) => document.getElementById(id);
let editingId = null;
let members = [];

$('year').textContent = new Date().getFullYear();

function message(text, error=false) {
  $('message').textContent = text;
  $('message').className = `message ${error ? 'error' : ''}`;
}
function escapeHTML(value='') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function initials(name='S') {
  return name.trim().split(/\s+/).slice(0,2).map(x => x[0] || '').join('').toUpperCase();
}
function renderMembers() {
  $('memberCount').textContent = members.length;
  const grid = $('memberGrid');
  if (!members.length) {
    grid.innerHTML = `<div class="empty">${configured ? 'ยังไม่มีรายชื่อสมาชิก' : 'เว็บไซต์พร้อมแล้ว — เชื่อมต่อฐานข้อมูล Supabase เพื่อเริ่มเพิ่มสมาชิก'}</div>`;
    return;
  }
  grid.innerHTML = members.map(m => `
    <article class="member-card">
      <div class="avatar">${m.image_url ? `<img src="${escapeHTML(m.image_url)}" alt="" onerror="this.remove()">` : `<span>${escapeHTML(initials(m.name))}</span>`}</div>
      <div class="member-info"><div class="role">${escapeHTML(m.role || 'MEMBER')}</div><h3>${escapeHTML(m.name)}</h3><p>${escapeHTML(m.bio || 'SAHAPHAN MEMBER')}</p></div>
    </article>`).join('');
}
async function loadMembers() {
  if (!db) { renderMembers(); return; }
  const { data, error } = await db.from('members').select('*').order('created_at', { ascending: true });
  if (error) { $('memberGrid').innerHTML = `<div class="empty">โหลดรายชื่อไม่สำเร็จ กรุณาตรวจสอบการตั้งค่าฐานข้อมูล</div>`; return; }
  members = data || [];
  renderMembers();
  renderAdminMembers();
}
function renderAdminMembers() {
  $('adminMembers').innerHTML = members.map(m => `
    <div class="admin-row"><div><b>${escapeHTML(m.name)}</b><small>${escapeHTML(m.role || 'MEMBER')}</small></div>
    <div class="row-actions"><button data-edit="${m.id}">แก้ไข</button><button data-delete="${m.id}" class="delete">ลบ</button></div></div>`).join('');
}
$('adminMembers').addEventListener('click', async (e) => {
  const edit = e.target.dataset.edit;
  const del = e.target.dataset.delete;
  if (edit) {
    const m = members.find(x => String(x.id) === String(edit));
    if (!m) return;
    editingId = m.id;
    $('memberName').value = m.name || '';
    $('memberRole').value = m.role || '';
    $('memberImage').value = m.image_url || '';
    $('memberBio').value = m.bio || '';
    $('saveMember').textContent = 'บันทึกการแก้ไข';
  }
  if (del && confirm('ต้องการลบสมาชิกคนนี้หรือไม่?')) {
    const { error } = await db.from('members').delete().eq('id', del);
    if (error) message('ลบไม่สำเร็จ: ตรวจสอบสิทธิ์แอดมิน', true);
    else { message('ลบสมาชิกแล้ว'); await loadMembers(); }
  }
});
$('saveMember').addEventListener('click', async () => {
  if (!db) return message('กรุณาตั้งค่า Supabase ก่อน', true);
  const name = $('memberName').value.trim();
  if (!name) return message('กรุณากรอกชื่อสมาชิก', true);
  const record = { name, role: $('memberRole').value.trim(), image_url: $('memberImage').value.trim(), bio: $('memberBio').value.trim() };
  const query = editingId ? db.from('members').update(record).eq('id', editingId) : db.from('members').insert(record);
  const { error } = await query;
  if (error) return message('บันทึกไม่สำเร็จ: ตรวจสอบสิทธิ์แอดมินและการตั้งค่า', true);
  editingId = null;
  ['memberName','memberRole','memberImage','memberBio'].forEach(id => $(id).value = '');
  $('saveMember').textContent = 'บันทึกสมาชิก';
  message('บันทึกเรียบร้อย');
  await loadMembers();
});
$('adminOpen').onclick = () => { $('adminModal').classList.remove('hidden'); message(''); };
$('closeModal').onclick = () => $('adminModal').classList.add('hidden');
$('adminModal').addEventListener('click', e => { if (e.target === $('adminModal')) $('adminModal').classList.add('hidden'); });
$('loginBtn').onclick = async () => {
  if (!db) return message('ต้องเชื่อมต่อ Supabase ก่อน โดยแก้ค่าใน src.js', true);
  const { error } = await db.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
  if (error) return message('เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน', true);
  showAdmin(true); message('เข้าสู่ระบบแล้ว');
};
$('logoutBtn').onclick = async () => { await db.auth.signOut(); showAdmin(false); message('ออกจากระบบแล้ว'); };
function showAdmin(on) { $('authArea').classList.toggle('hidden', on); $('manageArea').classList.toggle('hidden', !on); }
async function init() {
  if (db) {
    const { data: { session } } = await db.auth.getSession();
    showAdmin(!!session);
  }
  await loadMembers();
}
init();
