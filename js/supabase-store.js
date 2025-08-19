// Cloud data layer for products and page content
// Pure JS (no <script> tags). Requires supabase client (supabase-init.js) and CDN lib in <head>.

const Store = (() => {
  const BUCKET = 'images';
  const PLACEHOLDER = 'placeholder.jpg';

  const toJson = (v) => (v == null ? null : Array.isArray(v) ? v : [v]);

  async function currentUser() {
    const { data: { user } } = await window.supabase.auth.getUser();
    return user || null;
  }

  async function login(email, password) {
    const { error } = await window.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function logout() {
    await window.supabase.auth.signOut();
  }

  async function uploadImages(fileList) {
    const user = await currentUser();
    if (!user) throw new Error('Требуется вход');
    const files = Array.from(fileList || []);
    const urls = [];
    for (const f of files) {
      const path = `${user.id}/${Date.now()}-${(f.name || 'image').replace(/[^\w.\-]+/g,'_')}`;
      const { error } = await window.supabase.storage.from(BUCKET).upload(path, f, { upsert: false, contentType: f.type || 'application/octet-stream' });
      if (error) throw error;
      const { data } = window.supabase.storage.from(BUCKET).getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  }

  async function saveProduct(p) {
    const payload = { ...p };
    payload.images = toJson(payload.images) || [PLACEHOLDER];
    payload.sizes = toJson(payload.sizes);
    payload.colors = toJson(payload.colors);
    if (payload.id) {
      const { error } = await window.supabase.from('products').update(payload).eq('id', payload.id);
      if (error) throw error;
      return payload.id;
    } else {
      const { data, error } = await window.supabase.from('products').insert(payload).select().single();
      if (error) throw error;
      return data.id;
    }
  }

  async function listProducts() {
    const { data, error } = await window.supabase.from('products').select('*').order('id');
    if (error) throw error;
    return data || [];
  }

  async function getProduct(id) {
    const { data, error } = await window.supabase.from('products').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }

  function subscribeProducts(onChange) {
    const ch = window.supabase
      .channel('products-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, onChange)
      .subscribe();
    return () => window.supabase.removeChannel(ch);
  }

  // Page content (banners, transitions, about/main blocks)
  async function loadContent(key) {
    const { data, error } = await window.supabase.from('page_content').select('*').eq('key', key).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data ? data.data : null;
  }

  async function saveContent(key, dataJson) {
    const { error } = await window.supabase.from('page_content')
      .upsert({ key, data: dataJson, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  function subscribeContent(onChange) {
    const ch = window.supabase
      .channel('content-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'page_content' }, onChange)
      .subscribe();
    return () => window.supabase.removeChannel(ch);
  }

  return { currentUser, login, logout, uploadImages, saveProduct, listProducts, getProduct, subscribeProducts, loadContent, saveContent, subscribeContent, PLACEHOLDER };
})();

window.Store = Store;


