(() => {
  async function runPopulate(btn) {
    try {
      if (btn) btn.disabled = true;

      const res  = await fetch('/populate', { method: 'POST' });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        alert('Populate failed: ' + (data.error || `HTTP ${res.status}`));
        return;
      }

      alert('Populate complete!');
      console.log('Populate summary:', data.summary || data);
    } catch (e) {
      alert('Populate error: ' + (e?.message || 'Unknown error'));
      console.error(e);
    } finally {
      if (btn) btn.disabled = false;
    }
  }


  window.populateDatabase = function () {
    return runPopulate(event?.currentTarget || null);
  };
})();