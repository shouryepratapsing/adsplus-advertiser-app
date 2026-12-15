const API_BASE_URL = (window.ADSPLUS_CONFIG?.apiBaseUrl || "https://api.adsplusprof.me").replace(/\/$/, "");
const AUTH_URL = `${API_BASE_URL}/api/auth`;

const slab = document.getElementById("slab");
const form = document.getElementById("form");
const nameWrap = document.getElementById("nameWrap");
const confirmWrap = document.getElementById("confirmWrap");
const consentWrap = document.getElementById("consentWrap");
const rememberWrap = document.getElementById("rememberWrap");
const nameEl = document.getElementById("name");
const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");
const confirmEl = document.getElementById("confirm");
const consentEl = document.getElementById("consent");
const rememberEl = document.getElementById("remember");
const messageEl = document.getElementById("msg");
const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const headingEl = document.getElementById("heading");
const subEl = document.getElementById("sub");
const finePrint = document.getElementById("finePrint");
const detentsEl = document.getElementById("detents");
const dialCap = document.getElementById("dialCap");
const peekPassword = document.getElementById("peekPassword");
const signedInPanel = document.getElementById("signedInPanel");
const signedInText = document.getElementById("signedInText");
const signOutBtn = document.getElementById("signOutBtn");
const totpWrap = document.getElementById("totpWrap");
const totpCodeEl = document.getElementById("totpCode");
const backToSigninBtn = document.getElementById("backToSignin");
const separator = document.querySelector(".separator");

let mode = "signin";
let busy = false;
let needsTotp = false;

for (let i = 0; i < 20; i += 1) {
  const detent = document.createElement("span");
  detent.className = "detent";
  detent.style.transform = `rotate(${i * 18}deg)`;
  detentsEl.appendChild(detent);
}
const detents = Array.from(document.querySelectorAll(".detent"));
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setMessage(message = "", isError = false) {
  messageEl.textContent = message;
  messageEl.classList.toggle("is-error", isError);
}
function updateDial() {
  const emailOk = emailRe.test(emailEl.value.trim());
  const passwordOk = passwordEl.value.length >= 10;
  const nameOk = nameEl.value.trim().length >= 2;
  const confirmOk = confirmEl.value === passwordEl.value && passwordOk;
  const active = mode === "signin"
    ? (emailOk ? 4 : 0) + (passwordOk ? 4 : 0)
    : (nameOk ? 2 : 0) + (emailOk ? 2 : 0) + (passwordOk ? 2 : 0) + (confirmOk ? 2 : 0);
  detents.forEach((dot, index) => dot.classList.toggle("is-on", index < active));
  detentsEl.style.transform = `rotate(${active * 11}deg)`;
  dialCap.style.transform = `rotate(${active * 8}deg)`;
}
function setMode(nextMode) {
  if (busy || needsTotp || !["signin", "signup"].includes(nextMode)) return;
  mode = nextMode;
  const isSignup = mode === "signup";
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  nameWrap.hidden = !isSignup;
  confirmWrap.hidden = !isSignup;
  consentWrap.hidden = !isSignup;
  rememberWrap.hidden = isSignup;
  nameEl.disabled = !isSignup;
  confirmEl.disabled = !isSignup;
  nameEl.required = isSignup;
  confirmEl.required = isSignup;
  consentEl.required = isSignup;
  passwordEl.autocomplete = isSignup ? "new-password" : "current-password";
  headingEl.textContent = isSignup ? "Create your studio account." : "Welcome to your studio.";
  subEl.textContent = isSignup ? "Create your advertiser account to start managing campaigns." : "Sign in to manage your Ads+ campaigns and audience.";
  submitBtn.textContent = isSignup ? "Create Advertiser Account" : "Sign In";
  finePrint.textContent = isSignup
    ? "Your details stay yours. You can review our policies before creating your account."
    : "Your Ads. Your Audience. Your Growth.";
  setMessage();
  updateDial();
}
function setBusy(value, label) {
  busy = value;
  submitBtn.disabled = value;
  googleBtn.disabled = value;
  backToSigninBtn.disabled = value;
  submitBtn.textContent = value
    ? label
    : (needsTotp ? "Verify and continue" : (mode === "signup" ? "Create Advertiser Account" : "Sign In"));
}

function setTwoFactorMode(enabled) {
  needsTotp = enabled;
  if (!enabled) {
    totpCodeEl.value = "";
    totpWrap.hidden = true;
    totpCodeEl.disabled = true;
    totpCodeEl.required = false;
    backToSigninBtn.hidden = true;
    [emailEl, passwordEl, nameEl, confirmEl, consentEl, rememberEl, peekPassword].forEach((field) => {
      if (field) field.disabled = false;
    });
    document.querySelectorAll("[data-mode]").forEach(button => { button.hidden = false; });
    googleBtn.hidden = false;
    if (separator) separator.hidden = false;
    setMode(mode);
    return;
  }

  nameWrap.hidden = true;
  confirmWrap.hidden = true;
  consentWrap.hidden = true;
  rememberWrap.hidden = true;
  [nameEl, emailEl, passwordEl, confirmEl, consentEl, rememberEl, peekPassword].forEach((field) => {
    if (field) field.disabled = true;
  });
  totpWrap.hidden = false;
  totpCodeEl.disabled = false;
  totpCodeEl.required = true;
  backToSigninBtn.hidden = false;
  document.querySelectorAll("[data-mode]").forEach(button => { button.hidden = true; });
  googleBtn.hidden = true;
  if (separator) separator.hidden = true;
  headingEl.textContent = "Verify it's you.";
  subEl.textContent = "Enter the code from your authenticator app to finish signing in.";
  submitBtn.textContent = "Verify and continue";
  totpCodeEl.focus();
}

async function getSessionUser() {
  const response = await fetch(`${AUTH_URL}/get-session`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  if (!response.ok) throw new Error(`Session verification failed (${response.status}).`);
  const data = await response.json().catch(() => ({}));
  return data?.user || null;
}
async function requestAuth(path, payload = {}) {
  const response = await fetch(`${AUTH_URL}/${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    throw new Error(data.message || data.error?.message || data.error || `Request failed (${response.status})`);
  }
  return data;
}
function showSignedIn(nameOrEmail) {
  // Authentication remains on the existing Better Auth API. On success, open the Studio UI.
  window.location.replace("./dashboard/");
}
async function checkSession() {
  try {
    const user = await getSessionUser();
    if (user) showSignedIn(user.name || user.email || "");
  } catch (error) {
    console.warn("Could not restore Ads+ session:", error);
    setMessage("Could not verify your Ads+ session. Check your connection and try again.", true);
  }
}

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});
[emailEl, passwordEl, nameEl, confirmEl].forEach((input) => {
  input.addEventListener("input", updateDial);
});

peekPassword.addEventListener("click", () => {
  const show = passwordEl.type === "password";
  passwordEl.type = show ? "text" : "password";
  peekPassword.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

document.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;
  const rect = slab.getBoundingClientRect();
  const lx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
  const ly = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
  document.documentElement.style.setProperty("--gx", `${(50 + lx * 34).toFixed(1)}%`);
  document.documentElement.style.setProperty("--gy", `${(50 + ly * 34).toFixed(1)}%`);
  slab.style.setProperty("--sx", `${(-lx * 8).toFixed(1)}px`);
  slab.style.setProperty("--sy", `${(-ly * 10).toFixed(1)}px`);
  slab.style.setProperty("--hx", `${(lx * 7).toFixed(1)}px`);
  slab.style.setProperty("--hy", `${(ly * 8).toFixed(1)}px`);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  setMessage();

  if (needsTotp) {
    const code = totpCodeEl.value.trim();
    if (!/^\\d{6,8}$/.test(code)) {
      setMessage("Enter the 6–8 digit code from your authenticator app.", true);
      totpCodeEl.focus();
      return;
    }
    try {
      setBusy(true, "Verifying code…");
      await requestAuth("two-factor/verify-totp", {
        code,
        trustDevice: rememberEl.checked
      });
      const user = await getSessionUser();
      if (!user) throw new Error("Your session could not be restored. Please try signing in again.");
      showSignedIn(user.name || user.email || emailEl.value.trim());
    } catch (error) {
      setMessage(error.message || "Two-step verification failed. Please try again.", true);
    } finally {
      setBusy(false);
    }
    return;
  }

  const email = emailEl.value.trim();
  const password = passwordEl.value;
  if (mode === "signup" && nameEl.value.trim().length < 2) {
    setMessage("Please enter your full name.", true);
    nameEl.focus();
    return;
  }
  if (!emailRe.test(email)) {
    setMessage("Please enter a valid email address.", true);
    emailEl.focus();
    return;
  }
  if (password.length < 10) {
    setMessage("Password must be at least 10 characters.", true);
    passwordEl.focus();
    return;
  }
  if (mode === "signup" && confirmEl.value !== password) {
    setMessage("Passwords do not match.", true);
    confirmEl.focus();
    return;
  }
  if (mode === "signup" && !consentEl.checked) {
    setMessage("Please accept the Privacy Policy and Terms & Conditions.", true);
    consentEl.focus();
    return;
  }

  let switchToSignin = false;
  let signupNotice = "";
  try {
    setBusy(true, mode === "signup" ? "Creating account…" : "Signing in…");
    if (mode === "signup") {
      const data = await requestAuth("sign-up/email", {
        name: nameEl.value.trim(),
        email,
        password,
        callbackURL: window.location.origin + window.location.pathname
      });
      signupNotice = data?.user
        ? "Account created. Check your email and verify it before signing in."
        : "Account request completed. Check your email and verify it before signing in.";
      form.reset();
      consentEl.checked = false;
      switchToSignin = true;
    } else {
      const data = await requestAuth("sign-in/email", {
        email,
        password,
        rememberMe: rememberEl.checked
      });
      if (data?.twoFactorRedirect) {
        setTwoFactorMode(true);
        setMessage("Two-step verification is enabled for this account. Enter your authenticator code.");
      } else {
        const user = await getSessionUser();
        if (!user) throw new Error("Sign-in completed but your session could not be restored. Check cookies and try again.");
        showSignedIn(user.name || user.email || email);
      }
    }
  } catch (error) {
    setMessage(error.message || "Something went wrong. Please try again.", true);
  } finally {
    setBusy(false);
    if (switchToSignin) {
      setMode("signin");
      setMessage(signupNotice);
    }
    updateDial();
  }
});

googleBtn.addEventListener("click", async () => {
  if (busy) return;
  setMessage();
  try {
    setBusy(true, "Connecting to Google…");
    const data = await requestAuth("sign-in/social", {
      provider: "google",
      callbackURL: window.location.href
    });
    if (data?.url) {
      window.location.assign(data.url);
      return;
    }
    if (data?.redirect) {
      window.location.assign(data.redirect);
      return;
    }
    throw new Error("Google sign-in did not return a redirect URL. Please try again.");
  } catch (error) {
    setMessage(error.message || "Google sign-in is unavailable right now.", true);
    setBusy(false);
  }
});

backToSigninBtn.addEventListener("click", () => {
  if (busy) return;
  setTwoFactorMode(false);
  setMessage("Sign in again to continue.");
});

signOutBtn.addEventListener("click", async () => {
  signOutBtn.disabled = true;
  try {
    await fetch(`${AUTH_URL}/sign-out`, { method: "POST", credentials: "include" });
  } catch (error) {
    console.warn("Sign-out request failed:", error);
  } finally {
    window.location.reload();
  }
});

setMode("signin");
checkSession();