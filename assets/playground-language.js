"use strict";
(function () {
  // Preserve only public catalogue IDs across languages, never a user's prompt.
  const query = new URLSearchParams(location.search);
  for (const link of document.querySelectorAll('.language-switch a')) {
    const target = new URL(link.href, location.href);
    for (const key of ["vorlage", "lektion", "projekt"]) {
      const id = query.get(key);
      if (id && /^[a-z0-9-]{1,80}$/.test(id)) target.searchParams.set(key, id);
    }
    link.href = target.href;
  }
})();
