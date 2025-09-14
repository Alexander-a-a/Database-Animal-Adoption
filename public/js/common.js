async function adoptAnimal(id, el) {
    const btn = el;
    if (btn) btn.disabled = true;

    try {
        const res = await fetch(`/animals/adopt/${id}`, { method: 'POST' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.error || `Adoption failed (HTTP ${res.status})`);
        }
        location.reload();
    } catch (err) {
        alert(err.message || "Adoption failed");
    } finally {
        if (btn) btn.disabled = false;
    }
 
    
}


async function deleteAnimal(id, el) {
    const btn = el;
    if (btn) btn.disabled = true;

    try {
        const res = await fetch(`/animals/cancel/${id}`, { method: 'POST' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
        throw new Error(data.error || `Cancel failed (HTTP ${res.status})`);
        }
        location.reload();
    } catch (err) {
        alert(err.message || "Cancel failed");
    } finally {
        if (btn) btn.disabled = false;
    }
    
    
}

function allAnimals() {
    const el = document.getElementById("results");
    if (el) el.innerHTML = '';
    location.href = '/animals';
}

async function sqlQuery2() {
    const res = await fetch('/animals/q/adoptions');
    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
        alert((data && data.error) || `Load failed (HTTP ${res.status})`);
        return;
    }


    const rows = data.rows || [];

    const el = document.getElementById("results");
    el.innerHTML = `
    <table class="table table-sm">
      <thead><tr>
        <th>Animal ID</th><th>Animal</th><th>Species</th>
        <th>Adopted At</th><th>Adopter</th><th>Username</th>
      </tr></thead>
      <tbody>
        ${rows.map(r => `
            <tr>
                <td>${r.animalId}</td>
                <td>${r.animal}</td>
                <td>${r.species}</td>
                <td>${r.adoptedAt ? new Date(r.adoptedAt).toLocaleString() : '-'}</td>
                <td>${r.adopter || '-'}</td>
                <td>${r.username || '-'}</td>
            
            </tr>`).join('')}
      </tbody>
    </table>`;
} 



async function sqlQuery3() {
    const res = await fetch('/animals/q/by-age');
    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
        alert((data && data.error) || `Load failed (HTTP ${res.status})`);
        return;
    }


    const rows = data.rows || [];

    const el = document.getElementById("results");
    el.innerHTML = `
    <table class="table table-sm">
      <thead><tr>
        <th>Id</th><th>Name</th><th>Species</th><th>Birthday</th><th>Age</th><th>Size</th><th>Temperaments</th><th>Adopted</th>
      </tr></thead>
      <tbody>
        ${rows.map(a => `
          <tr>
            <td>${a.id}</td>
            <td>${a.name}</td>
            <td>${a.species || "-"}</td>
            <td>${a.birthday || "-"}</td>
            <td>${a.ageYears ?? "-"}</td>
            <td>${a.size || "-"}</td>
            <td>${a.temperaments || "-"}</td>
            <td>${a.adopted}</td>
          </tr>`).join("")}
      </tbody>
    </table>`;
}


async function sqlQuery4() {
    const start = prompt("Start date (YYYY-MM-DD):"); if (!start) return;
    const end = prompt("End date (YYYY-MM-DD):"); if (!end) return;
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (!iso.test(start) || !iso.test(end)) return alert("Use YYYY-MM-DD");

    const res = await fetch(`/animals/q/born-between?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
        alert((data && data.error) || `Load failed (HTTP ${res.status})`);
        return;
    }



    const rows = data.rows || [];

    const el = document.getElementById("results");
    el.innerHTML = `
    <table class="table table-sm">
      <thead><tr>
        <th>Id</th><th>Name</th><th>Species</th><th>Birthday</th><th>Age</th><th>Size</th><th>Temperaments</th><th>Adopted</th>
      </tr></thead>
      <tbody>
        ${rows.map(a => `
          <tr>
            <td>${a.id}</td>
            <td>${a.name}</td>
            <td>${a.species || "-"}</td>
            <td>${a.birthday || "-"}</td>
            <td>${a.ageYears ?? "-"}</td>
            <td>${a.size || "-"}</td>
            <td>${a.temperaments ||"-"}</td>
            <td>${a.adopted}</td>
          </tr>`).join("")}
      </tbody>
    </table>`;

}



async function sqlQuery5() {
    const res = await fetch('/animals/q/count-by-size');
    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
        alert((data && data.error) || `Load failed (HTTP ${res.status})`);
        return;
    }


    const rows = data.rows || [];

    const el = document.getElementById("results");
    el.innerHTML = `
    <table class="table table-sm">
      <thead><tr><th>Size</th><th>Count</th></tr></thead>
      <tbody>
         ${rows.map(r => `<tr><td>${r.size}</td><td>${r.count}</td></tr>`).join('')}
      </tbody>
    </table>`;

}



window.adoptAnimal = adoptAnimal;
window.deleteAnimal = deleteAnimal;
window.allAnimals = allAnimals;
window.sqlQuery2 = sqlQuery2;
window.sqlQuery3 = sqlQuery3;
window.sqlQuery4 = sqlQuery4;
window.sqlQuery5 = sqlQuery5;