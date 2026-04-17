(() => {
  "use strict";

  // Build-time injected constants (see scripts/build.mjs)
  const __CFG__ = {
    customerKey: "__CUSTOMER_KEY__",
    agentId: "__AGENT_ID__",
    widgetSrc: "__WIDGET_SRC__"
  };

  function once(fn) {
    let ran = false;
    return function () {
      if (ran) return;
      ran = true;
      return fn.apply(this, arguments);
    };
  }

  const init = once(function initWidget() {
    try {
      if (typeof window === "undefined" || typeof document === "undefined") return;

      // Avoid double-inject when the script is included twice.
      if (document.querySelector('script[data-wl-widget="' + __CFG__.customerKey + '"]')) return;

      // Create the embed tag (keeps the client-facing snippet brand-neutral).
      const el = document.createElement("elevenlabs-convai");
      el.setAttribute("agent-id", __CFG__.agentId);
      // Optional: support per-customer scoping if you later want to read it.
      el.setAttribute("data-customer", __CFG__.customerKey);
      (document.body || document.documentElement).appendChild(el);

      // Load the widget runtime from YOUR URL (copy/proxy it to your CDN).
      const s = document.createElement("script");
      s.async = true;
      s.type = "text/javascript";
      s.src = __CFG__.widgetSrc;
      s.setAttribute("data-wl-widget", __CFG__.customerKey);
      (document.head || document.documentElement).appendChild(s);
    } catch (_) {
      // Fail-closed: do not throw into host page.
    }
  });

  if (document.readyState === "complete" || document.readyState === "interactive") {
    init();
  } else {
    window.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();

