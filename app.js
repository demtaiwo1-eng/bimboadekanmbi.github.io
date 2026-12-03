(() => {
  const config = window.BIMBO_APP_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const state = { updates: [] };
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dateLabel = (value) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? "Date not supplied" : date.toLocaleDateString(); };

  const theme = localStorage.getItem("bimbo-theme");
  if (theme === "dark") document.documentElement.dataset.theme = "dark";
  $("#theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("bimbo-theme", next);
  });
  $("#menu-toggle")?.addEventListener("click", () => $(".desktop-nav")?.classList.toggle("mobile-open"));
  document.querySelectorAll(".desktop-nav a").forEach(link => link.addEventListener("click", () => $(".desktop-nav")?.classList.remove("mobile-open")));

  function renderUpdates() {
    const term = ($("#update-search")?.value || "").trim().toLowerCase();
    const topic = $("#topic-filter")?.value || "";
    const filtered = state.updates.filter(item => {
      const haystack = [item.title, item.summary, item.topic].join(" ").toLowerCase();
      return (!term || haystack.includes(term)) && (!topic || item.topic === topic);
    });
    const target = $("#updates-list");
    if (!filtered.length) {
      target.innerHTML = '<div class="empty-state"><b>No matching public records</b><span>Try another search or check back after source records are published.</span></div>';
      return;
    }
    target.innerHTML = filtered.map(item => '<article class="update-card"><div class="update-meta">' + esc(item.topic || "PUBLIC UPDATE") + ' · ' + esc(dateLabel(item.published_at)) + '</div><h3>' + esc(item.title) + '</h3><p>' + esc(item.summary || "No summary supplied.") + '</p>' + (item.source_url ? '<a href="' + esc(item.source_url) + '" target="_blank" rel="noopener noreferrer">OPEN ORIGINAL SOURCE ↗</a>' : '<span class="small-note">Source link not supplied</span>') + '</article>').join("");
  }

  function renderAggregate(rows) {
    $("#record-count").textContent = rows.length.toLocaleString();
    $("#source-count").textContent = new Set(rows.map(row => row.source_name).filter(Boolean)).size.toLocaleString();
    const dates = rows.map(row => new Date(row.published_at)).filter(date => !Number.isNaN(date.getTime())).sort((a,b)=>a-b);
    $("#period-label").textContent = dates.length ? dates[0].toLocaleDateString() + " – " + dates[dates.length-1].toLocaleDateString() : "Not available";
    const groups = {};
    rows.forEach(row => { const topic = row.topic || "Other"; groups[topic] = (groups[topic] || 0) + 1; });
    const entries = Object.entries(groups).sort((a,b)=>b[1]-a[1]).slice(0,6);
    const max = Math.max(1,...entries.map(entry=>entry[1]));
    $("#topic-chart").innerHTML = entries.length ? entries.map(([name,count])=>'<div class="chart-row"><span>'+esc(name)+'</span><div class="chart-track"><i style="width:'+Math.round(count/max*100)+'%"></i></div><b>'+count+'</b></div>').join("") : '<div class="empty-state compact">No verified aggregate data available yet.</div>';
  }

  async function loadPublicData() {
    if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY) return;
    try {
      const table = encodeURIComponent(config.PUBLIC_UPDATES_TABLE || "public_updates");
      const url = config.SUPABASE_URL.replace(/\/$/,"") + "/rest/v1/" + table + "?select=id,title,summary,topic,source_name,source_url,published_at&order=published_at.desc&limit=200";
      const response = await fetch(url, { headers: { apikey: config.SUPABASE_ANON_KEY, Authorization: "Bearer " + config.SUPABASE_ANON_KEY } });
      if (!response.ok) throw new Error("Supabase returned " + response.status);
      const data = await response.json();
      state.updates = Array.isArray(data) ? data : [];
      $("#source-status").textContent = "CONNECTED";
      $("#monitor-dot").classList.add("online");
      $("#monitor-note").textContent = "Aggregate counts are calculated from the returned public records. They do not indicate support or voting intention.";
      renderUpdates();
      renderAggregate(state.updates);
    } catch (error) {
      $("#source-status").textContent = "CONNECTION ERROR";
      $("#monitor-note").textContent = "Public data could not be loaded: " + error.message;
    }
  }
  $("#update-search")?.addEventListener("input", renderUpdates);
  $("#topic-filter")?.addEventListener("change", renderUpdates);
  loadPublicData();
})();