async function up() {
    const f = document.getElementById('f').files[0];
    const fd = new FormData(); fd.append('file', f);
    const r = await fetch('/upload', { method: 'POST', body: fd });
    const d = await r.json(); alert(d.message);
}

async function sh() {
    const i = document.getElementById('msg');
    const c = document.getElementById('chat');
    c.innerHTML += `<p><b>Ви:</b> ${i.value}</p>`;
    const r = await fetch('/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ message: i.value })
    });
    const d = await r.json();
    c.innerHTML += `<p style="color:blue"><b>AI:</b> ${d.reply}</p>`;
    i.value = '';
}