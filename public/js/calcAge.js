function calcAge(birthday) {
    if (!birthday) return "-";
    const b = new Date(birthday);
    if (Number.isNaN(b.getTime())) return "-";
    const today = new Date();
    let age = today.getFullYear() - b.getFullYear();
    const m = today.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < b.getDate())) age--;
    return age;
}