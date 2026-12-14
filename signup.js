// Visible landing page: the mail sign-up (Kit form 10083551). Moved as it was from main.js (12/15).

/** What the page says once an address is in (Kit sends no confirmation email). */
const thanks = "登録ありがとうございます。Visibleのお知らせをお届けします。";

/* ---------- ⑤ メールでのお知らせ (sent to the Kit form; nothing else is collected) ---------- */
const form = document.querySelector(".signup-form");
const message = form.querySelector(".form-message");
const email = form.querySelector("input[name=email_address]");
const trap = form.querySelector("input[name=lp_check]");
const submit = form.querySelector("button[type=submit]");

/**
 * An email address in its usual shape: a name, 「@」, then a domain with at
 * least one dot whose last part is two letters or more (「a@b」「a@b.c」
 * 「a b@c.jp」 are not sent).
 */
const emailShape = /^[^\s@"(),:;<>[\]\\]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const isEmail = (value) => value.length <= 254 && emailShape.test(value) && !value.includes("..");

/*
 * Kit sometimes holds a sign-up (「quarantined」) until a person passes its
 * security check. Like Kit's own form, its check page opens here; it tells this
 * page when it is done (「ckjs:guard:confirmed」). Resolves true once the
 * sign-up went through, false if the check was closed first.
 */
const kitOrigin = "https://app.kit.com";
const guard = document.querySelector(".guard");
const guardFrame = guard.querySelector(".guard-frame");
const guardFrameBox = guard.querySelector(".guard-frame-box");
const guardPageWidth = 400;
let guardPageHeight = 500;
const fitGuard = () => {
  const scale = Math.min(1, guardFrameBox.clientWidth / guardPageWidth);
  guardFrame.style.height = `${guardPageHeight}px`;
  guardFrame.style.transform = `scale(${scale})`;
  guardFrameBox.style.height = `${Math.ceil(guardPageHeight * scale)}px`;
};
window.addEventListener("resize", () => { if (guard.open) fitGuard(); });
const confirmWithKit = (url) => new Promise((resolve) => {
  let checkUrl;
  try {
    checkUrl = new URL(url);
  } catch {
    resolve(false);
    return;
  }
  if (checkUrl.origin !== kitOrigin || !checkUrl.pathname.startsWith("/forms/guards/")) {
    resolve(false);
    return;
  }
  let confirmed = false;
  const listen = (event) => {
    if (event.origin !== kitOrigin || event.source !== guardFrame.contentWindow) return;
    const data = event.data || {};
    if (data.name === "ckjs:guard:size" && Number(data.height) > 0) {
      guardPageHeight = Math.min(Number(data.height), 640);
      fitGuard();
    }
    if (data.name === "ckjs:guard:confirmed") {
      confirmed = true;
      guard.close();
    }
  };
  guard.addEventListener("close", () => {
    window.removeEventListener("message", listen);
    guardFrame.removeAttribute("src");
    resolve(confirmed);
  }, { once: true });
  window.addEventListener("message", listen);
  guardFrame.src = checkUrl.href;
  guard.showModal();
  fitGuard();
});
guard.querySelector(".guard-close").addEventListener("click", () => guard.close());

/*
 * GA4: one generate_lead for a sign-up Kit accepted (right away, or once its
 * security check was passed). Only how it went through is sent — never the
 * address. If GA4 is blocked or fails, nothing changes for the person signing up.
 */
const recordLead = (method) => {
  try {
    if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { method });
  } catch {
    // Measuring must never get in the way of signing up.
  }
};

const say = (text, kind) => {
  message.textContent = text;
  message.className = `form-message ${kind ? `is-${kind}` : ""}`;
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // Filled in by a program, not a person: nothing is sent (and it is shown nothing different).
  if (trap.value) {
    form.reset();
    say(thanks, "success");
    return;
  }
  const address = email.value.trim();
  if (!address || !email.checkValidity() || !isEmail(address)) {
    say("メールアドレスを確かめてください。", "error");
    email.focus();
    return;
  }
  submit.disabled = true;
  say("送っています…");
  // At most one generate_lead for this sign-up, however the success arrives.
  let leadRecorded = false;
  const succeeded = (method) => {
    if (!leadRecorded) {
      leadRecorded = true;
      recordLead(method);
    }
    form.reset();
    say(thanks, "success");
  };
  try {
    // Only the address goes to Kit.
    const body = new FormData();
    body.append("email_address", address);
    const response = await fetch(form.action, { method: "POST", body, headers: { Accept: "application/json" } });
    const result = await response.json();
    if (result.status === "success") {
      succeeded("kit");
    } else if (result.status === "quarantined") {
      say("確認の画面を開いています…");
      if (await confirmWithKit(result.url)) {
        succeeded("kit_checked");
      } else {
        say("登録はまだ終わっていません。もう一度「登録する」を押して、確認を最後まで進めてください。", "error");
      }
    } else {
      say("うまく登録できませんでした。メールアドレスを確かめて、もう一度お試しください。", "error");
    }
  } catch {
    say("通信がうまくいきませんでした。少し時間をおいて、もう一度お試しください。", "error");
  } finally {
    submit.disabled = false;
  }
});
