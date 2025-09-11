window.populateDatabase = async function () {
    try {
        const res = await fetch('/populate', { method: 'POST'});
        const data = await res.json();
        if(!res.ok || !data.ok) {
            alert(`Populate failed: ${data.error} || 'Unknown error'}`);
            return;
        }
        alert('Populate complete!');
        console.log('Populate summary:', data.Summary);
    } catch(e) {
        alert(`Populate error: ${e.message}`);
    }
};