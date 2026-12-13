(() => {
  "use strict";

  const API_BASE = "https://api.adsplusprof.me";
  const AUTH = API_BASE + "/api/auth";
  const user = window.ADSPLUS_SESSION_USER || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));

  const nav = [
    { group:"Manage", items:[["overview","Overview","home"],["campaigns","Campaigns","megaphone"],["create","Create campaign","plus"]] },
    { group:"Insights", items:[["analytics","Analytics","chart"],["audience","Audience","users"]] },
    { group:"Money", items:[["wallet","Wallet & billing","wallet"],["transactions","Transactions","receipt"]] },
    { group:"Account", items:[["account","Settings","gear"],["help","Help & support","help"]] }
  ];
  const titles = Object.fromEntries(nav.flatMap(group => group.items.map(([key,label]) => [key,label])));
  const routes = new Set(Object.keys(titles));
  let drawerOpen = false;

  const empty = (ico, title, body, extra = "") => `
    <div class="empty">
      <div class="ic">${icon(ico)}</div>
      <b>${escapeHTML(title)}</b>
      <span class="m">${escapeHTML(body)}</span>
      ${extra}
    </div>`;
  const pageHeader = (title, subtitle, action = "") => `
    <div class="ph"><p>${escapeHTML(subtitle)}</p><div class="acts">${action}</div></div>`;
  const card = (title, body, extra = "") => `
    <section class="card"><div class="card-h"><h3>${escapeHTML(title)}</h3>${extra}</div>${body}</section>`;
  const unavailableCard = (ico, title, body) => card(title, empty(ico,title,body));

  function navigationHTML() {
    return nav.map(group => `
      <div class="nav-g">
        <div class="nav-l">${group.group}</div>
        ${group.items.map(([key,label,ico]) => `
          <a href="#${key}" data-route="${key}">${icon(ico)}${label}</a>
        `).join("")}
      </div>`).join("");
  }

  function buildNavigation() {
    const side = $("#side");
    const drawer = $("#drawer");
    if (side) side.innerHTML = `
      <div class="brand">Ads<span>+</span><small>Studio</small></div>
      <nav class="nav" aria-label="Main navigation">${navigationHTML()}</nav>
      <div class="side-foot"><div class="row"><span class="avatar" style="margin:0">${escapeHTML(initials())}</span><div class="grow"><b class="trunc">${escapeHTML(user.name || "Ads+ account")}</b><small class="trunc">${escapeHTML(user.email || "")}</small></div></div></div>`;
    if (drawer) drawer.innerHTML = `
      <div class="d-head"><div class="brand">Ads<span>+</span><small>Studio</small></div>
      <button class="ib" data-action="close-menu" aria-label="Close menu">${icon("x")}</button></div>
      <nav class="nav" aria-label="Menu">${navigationHTML()}</nav>
      <div class="side-foot"><button class="btn danger block" data-action="signout">${icon("logout")}Sign out</button></div>`;
    const dock = $("#dock");
    if (dock) dock.innerHTML = `<span class="blob" id="blob"></span>` + [
      ["overview","Overview","home"],["campaigns","Campaigns","megaphone"],["create","Create","plus"],["analytics","Analytics","chart"],["wallet","Wallet","wallet"]
    ].map(([key,label,ico]) => `<button class="it ${key==="create"?"cta":""}" data-route-button="${key}" aria-label="${label}">${icon(ico)}<span>${label}</span></button>`).join("");
  }

  function initials() {
    const label = user.name || user.email || "Ads+";
    return label.split(/[\s@._-]+/).filter(Boolean).slice(0,2).map(part => part[0].toUpperCase()).join("") || "A";
  }

  function overviewPage() {
    const metrics = ["Ad spend","Impressions","Clicks","CTR","Active campaigns","Wallet balance"];
    return pageHeader("Overview","Your advertiser workspace at a glance.",
      '<a class="btn primary" href="#create">' + icon("plus") + 'Create campaign</a>') +
      `<div class="grid">
        <section class="card kpis" aria-label="Account metrics">${metrics.map(label => `
          <div class="kpi"><span class="l">${label}</span><span class="v">—</span><span class="delta">Awaiting connected account data</span></div>`).join("")}</section>
        ${card("Performance", empty("chart","No performance data available","Verified campaign metrics will appear here after the analytics service is connected."))}
        <div class="grid g2">
          ${card("Campaigns",empty("megaphone","Campaign data unavailable","Connect the campaign service to see your campaigns.",'<a class="btn" href="#campaigns">Open campaigns</a>'))}
          ${card("Recent activity",empty("clock","No activity available","Account activity will appear here when the activity service is connected."))}
        </div>
      </div>`;
  }

  function campaignsPage() {
    return pageHeader("Campaigns","View and manage campaigns for your business.",
      '<a class="btn primary" href="#create">' + icon("plus") + 'Create campaign</a>') +
      card("All campaigns", `
        <div class="toolbar"><label class="inp">${icon("search")}<input type="search" placeholder="Search campaigns" aria-label="Search campaigns" disabled></label>
        <label class="inp"><select aria-label="Campaign status" disabled><option>All statuses</option></select>${icon("chev-d")}</label></div>
        ${empty("megaphone","Campaign data is not connected","Campaign records and statuses will be shown here when the Studio campaign API is available.")}`);
  }

  function createPage() {
    return pageHeader("Create campaign","Prepare your sponsored placement and campaign settings.") +
      `<div class="grid g2" style="align-items:start">
        <section class="card"><div class="card-h"><h3>Campaign details</h3></div>
          <form class="frm" id="campaignForm">
            <div class="field"><label for="campaignName">Campaign name</label><label class="inp"><input id="campaignName" name="name" maxlength="80" placeholder="Enter campaign name" required></label></div>
            <div class="field"><label for="headline">Sponsored headline</label><label class="inp"><input id="headline" name="headline" maxlength="40" placeholder="Write a clear headline" required></label></div>
            <div class="field"><label for="description">Description</label><textarea class="ta" id="description" name="description" maxlength="90" placeholder="Describe your offer in a short sentence" required></textarea></div>
            <div class="field"><label for="destination">Destination URL</label><label class="inp"><input id="destination" name="url" type="url" placeholder="https://example.com" required></label></div>
            <div class="field"><span class="lab">Platforms</span><div class="pick"><label><input type="checkbox" name="platform" value="chatgpt"> ChatGPT</label><label><input type="checkbox" name="platform" value="claude"> Claude</label><label><input type="checkbox" name="platform" value="gemini"> Gemini</label></div></div>
            <div class="row2">
              <div class="field"><label for="dailyBudget">Daily budget (INR)</label><label class="inp"><input id="dailyBudget" name="dailyBudget" type="number" min="1" step="1" placeholder="0"></label></div>
              <div class="field"><label for="totalBudget">Total budget (INR)</label><label class="inp"><input id="totalBudget" name="totalBudget" type="number" min="1" step="1" placeholder="0"></label></div>
            </div>
            <div class="callout warn">${icon("info")}<div>Campaign submission is unavailable until the campaign API is connected. No campaign will be saved or launched from this screen.</div></div>
            <button class="btn primary" type="button" disabled>Submit campaign</button>
          </form>
        </section>
        <section class="card"><div class="card-h"><h3>Ad preview</h3><span class="chip">Preview</span></div>
          <div class="pv-ad"><span class="pv-tag">SPONSORED</span><b id="previewHeadline">Your headline appears here</b><p id="previewDescription">Your sponsored description will appear here.</p><span class="pv-url" id="previewUrl">example.com</span><span class="pv-cta">Learn more</span></div>
        </section>
      </div>`;
  }

  function analyticsPage() {
    return pageHeader("Analytics","Understand campaign delivery and engagement.") +
      unavailableCard("chart","Analytics are not connected","Impressions, clicks, CTR, CPC and spend reports will appear here when the analytics API is connected.");
  }

  function audiencePage() {
    return pageHeader("Audience","Review aggregated audience insights from campaign delivery.") +
      unavailableCard("users","Audience insights are not connected","Audience breakdowns will appear after verified campaign delivery data is available.");
  }

  function walletPage() {
    return pageHeader("Wallet & billing","Manage advertising funds and billing records.") +
      `<div class="grid">
        <section class="card bal"><div><div class="l">Available balance</div><div class="v">—</div><div class="sm">Balance unavailable until billing data is connected.</div></div><button class="btn primary" type="button" disabled>${icon("plus")}Add funds</button></section>
        ${card("Billing",empty("wallet","Billing is not connected","Payment methods, invoices and billing settings will appear when the billing service is connected."))}
      </div>`;
  }

  function transactionsPage() {
    return pageHeader("Transactions","Review deposits, advertising charges and refunds.") +
      card("Transaction history", `
        <div class="toolbar"><label class="inp">${icon("search")}<input type="search" placeholder="Search transactions" aria-label="Search transactions" disabled></label>
        <label class="inp"><select aria-label="Transaction status" disabled><option>All statuses</option></select>${icon("chev-d")}</label></div>
        ${empty("receipt","Transaction data is not connected","Verified deposits, charges and refunds will appear here when the billing API is connected.")}`);
  }

  function accountPage() {
    const email = escapeHTML(user.email || "Email unavailable");
    const name = escapeHTML(user.name || "Name not provided");
    return pageHeader("Settings","Manage your Ads+ account and preferences.") +
      `<div class="grid g2" style="align-items:start">
        <section class="card"><div class="card-h"><h3>Account profile</h3></div>
          <div class="list">
            <div class="row"><span class="tile">${icon("users")}</span><div class="grow"><b>${name}</b><small>Account name</small></div></div>
            <div class="row"><span class="tile">${icon("lock")}</span><div class="grow"><b>${email}</b><small>Signed-in email</small></div></div>
          </div>
          <div class="callout">${icon("info")}<div>Business profile editing will be available when the advertiser account API is connected.</div></div>
        </section>
        <section class="card"><div class="card-h"><h3>Appearance</h3></div>
          <div class="frm"><div class="field"><span class="lab">Theme</span>
            <div class="seg" role="group"><button type="button" data-theme-choice="system">System</button><button type="button" data-theme-choice="light">Light</button><button type="button" data-theme-choice="dark">Dark</button></div>
          </div></div>
        </section>
        <section class="card"><div class="card-h"><h3>Security</h3></div><div class="list"><div class="row"><span class="tile">${icon("shield")}</span><div class="grow"><b>Authentication</b><small>Managed by Ads+ sign-in</small></div><span class="chip ok">Session active</span></div></div></section>
        <section class="card"><div class="card-h"><h3>Sign out</h3></div><p class="m">End your current Ads+ Studio session.</p><button class="btn danger" data-action="signout">${icon("logout")}Sign out</button></section>
      </div>`;
  }

  function helpPage() {
    return pageHeader("Help & support","Find help with your advertiser account.") +
      `<div class="grid g2" style="align-items:start">
        ${card("Support",empty("help","Support requests are not connected","The support form will be enabled when the support service is available."))}
        ${card("Documentation",empty("doc","Documentation is being prepared","Product guides and billing documentation will be published here."))}
      </div>`;
  }

  const pages = {
    overview:overviewPage, campaigns:campaignsPage, create:createPage, analytics:analyticsPage,
    audience:audiencePage, wallet:walletPage, transactions:transactionsPage, account:accountPage, help:helpPage
  };

  function setTheme(theme) {
    if (theme === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("studio-theme",theme); } catch (_) {}
    const themeButton = $("#themeBtn");
    if (themeButton) themeButton.innerHTML = icon(theme === "dark" ? "sun" : "moon");
    $$("[data-theme-choice]").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.themeChoice === theme)));
  }

  function currentTheme() {
    try { return localStorage.getItem("studio-theme") || "system"; } catch (_) { return "system"; }
  }

  function updateNavigation(route) {
    $$("[data-route]").forEach(link => {
      if (link.dataset.route === route) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    $$("[data-route-button]").forEach(button => button.classList.toggle("active",button.dataset.routeButton === route));
  }

  function closeMenu() {
    drawerOpen = false;
    $("#drawer")?.classList.remove("open");
    $("#scrim")?.classList.remove("on");
    $("#drawer")?.setAttribute("aria-hidden","true");
  }

  function openMenu() {
    drawerOpen = true;
    $("#drawer")?.classList.add("open");
    $("#scrim")?.classList.add("on");
    $("#drawer")?.setAttribute("aria-hidden","false");
  }

  function render() {
    const requested = (location.hash || "#overview").slice(1);
    const route = routes.has(requested) ? requested : "overview";
    $("#title").textContent = titles[route];
    $("#view").innerHTML = pages[route]();
    updateNavigation(route);
    closeMenu();
    if (route === "create") bindPreview();
    window.scrollTo(0,0);
  }

  function bindPreview() {
    const bind = (source,target,fallback) => {
      const input = $(source), output = $(target);
      if (!input || !output) return;
      const update = () => { output.textContent = input.value.trim() || fallback; };
      input.addEventListener("input",update);
      update();
    };
    bind("#headline","#previewHeadline","Your headline appears here");
    bind("#description","#previewDescription","Your sponsored description will appear here.");
    bind("#destination","#previewUrl","example.com");
    const url = $("#destination");
    if (url) url.addEventListener("input",() => {
      try { $("#previewUrl").textContent = new URL(url.value).hostname; }
      catch (_) { $("#previewUrl").textContent = url.value || "example.com"; }
    });
  }

  async function signOut() {
    const buttons = $$('[data-action="signout"]');
    buttons.forEach(button => { button.disabled = true; button.textContent = "Signing out…"; });
    try {
      await fetch(AUTH + "/sign-out", {method:"POST",credentials:"include",cache:"no-store"});
    } catch (error) {
      console.error("Ads+ sign-out request failed:",error);
    }
    window.location.replace("../");
  }

  document.addEventListener("click",event => {
    const themeChoice = event.target.closest("[data-theme-choice]");
    if (themeChoice) { setTheme(themeChoice.dataset.themeChoice); return; }
    const routeButton = event.target.closest("[data-route-button]");
    const routeLink = event.target.closest("[data-route]");
    if (routeButton || routeLink) {
      const route = (routeButton || routeLink).dataset.route;
      if (route) location.hash = route;
      return;
    }
    const action = event.target.closest("[data-action]");
    if (!action) return;
    if (action.dataset.action === "menu") openMenu();
    if (action.dataset.action === "close-menu") closeMenu();
    if (action.dataset.action === "signout") signOut();
    if (action.dataset.action === "theme") {
      const dark = document.documentElement.dataset.theme === "dark" ||
        (!document.documentElement.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
      setTheme(dark ? "light" : "dark");
    }
    if (action.dataset.themeChoice) setTheme(action.dataset.themeChoice);
  });

  $("#scrim")?.addEventListener("click",closeMenu);
  $("#menuBtn")?.addEventListener("click",openMenu);
  $("#themeBtn")?.addEventListener("click",() => {
    const dark = document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTheme(dark ? "light" : "dark");
  });
  window.addEventListener("hashchange",render);
  window.addEventListener("keydown",event => { if (event.key === "Escape") closeMenu(); });

  buildNavigation();
  setTheme(currentTheme());
  const avatar = $("a.avatar");
  if (avatar) { avatar.textContent = initials(); avatar.href = "#account"; }
  $("#bellDot")?.setAttribute("hidden","");
  const bell = $('[aria-label="Notifications"]');
  if (bell) {
    bell.addEventListener("click",() => {
      const pop = $("#pop");
      if (!pop) return;
      pop.innerHTML = `<div class="card-h"><h3>Notifications</h3></div>${empty("bell","No notifications available","Notifications will appear when account events are connected.")}`;
      pop.classList.toggle("open");
      $("#scrim")?.classList.toggle("on");
    });
  }
  render();
})();