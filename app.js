(function () {
  "use strict";

  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ESC[ch];
    });
  }

  function smart(s) {
    let out = "";
    let open = true;
    for (const ch of String(s)) {
      if (ch === '"') {
        out += open ? "\u201C" : "\u201D";
        open = !open;
      } else if (ch === "'") {
        out += "\u2019";
      } else {
        out += ch;
      }
    }
    return out.replace(/--/g, "\u2014").replace(/\.\.\./g, "\u2026");
  }

  const ORIGIN_SHORT = {
    Japan: "Japan",
    Italy: "Italy",
    Germany: "Germany",
    Britain: "Britain",
    "United States": "US"
  };

  const catalog = document.getElementById("catalog");
  const showing = document.getElementById("showing");
  const alsoList = document.getElementById("also-list");
  const dialog = document.getElementById("note-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogMeta = document.getElementById("dialog-meta");
  const dialogNote = document.getElementById("dialog-note");
  const dialogCoe = document.getElementById("dialog-coe");
  const dialogSrc = document.getElementById("dialog-src");

  let origin = "all";
  let listed = "all";
  let sort = "price";

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function cardHtml(car, i) {
    const listedClass = car.listed ? "is-listed" : "not-listed";
    const listedLabel = car.listed ? "Listed" : "Not listed";
    return (
      '<article class="card" data-id="' +
      esc(car.id) +
      '" data-listed="' +
      (car.listed ? "true" : "false") +
      '" data-origin="' +
      esc(car.origin) +
      '">' +
      '<div class="swatch" style="background:' +
      esc(car.paint) +
      '" aria-hidden="true"></div>' +
      '<div class="card-body">' +
      '<div class="card-top">' +
      '<p class="meta">' +
      esc(car.year) +
      " · " +
      esc(ORIGIN_SHORT[car.origin] || car.origin) +
      "</p>" +
      '<span class="idx">' +
      pad(i + 1) +
      "</span>" +
      "</div>" +
      "<h2>" +
      esc(car.make) +
      " <em>" +
      esc(car.model) +
      "</em></h2>" +
      '<p class="engine">' +
      esc(smart(car.engine)) +
      "</p>" +
      '<p class="status ' +
      listedClass +
      '">' +
      listedLabel +
      "</p>" +
      '<p class="price">' +
      esc(car.priceLabel) +
      "</p>" +
      '<p class="coe">' +
      esc(smart(car.coe)) +
      "</p>" +
      '<div class="card-actions">' +
      '<button type="button" class="more" data-id="' +
      esc(car.id) +
      '">Note</button>' +
      '<a class="src" href="' +
      esc(car.href) +
      '" rel="noopener noreferrer" target="_blank">Source</a>' +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function filtered() {
    return window.CARS.filter(function (car) {
      if (origin !== "all" && car.origin !== origin) return false;
      if (listed === "yes" && !car.listed) return false;
      if (listed === "no" && car.listed) return false;
      return true;
    }).slice().sort(function (a, b) {
      if (sort === "price") {
        const av = a.priceMin == null ? Number.POSITIVE_INFINITY : a.priceMin;
        const bv = b.priceMin == null ? Number.POSITIVE_INFINITY : b.priceMin;
        if (av !== bv) return av - bv;
      }
      if (sort === "name") {
        const an = a.make + " " + a.model;
        const bn = b.make + " " + b.model;
        return an.localeCompare(bn);
      }
      if (a.yearSort !== b.yearSort) return a.yearSort - b.yearSort;
      return (a.make + a.model).localeCompare(b.make + b.model);
    });
  }

  function render() {
    const rows = filtered();
    const listedN = rows.filter(function (c) {
      return c.listed;
    }).length;
    if (!rows.length) {
      catalog.innerHTML =
        '<p class="empty">No cars match that cut. Clear origin or listing.</p>';
    } else {
      catalog.innerHTML = rows
        .map(function (car, i) {
          return cardHtml(car, i);
        })
        .join("");
    }
    showing.textContent =
      "Showing " +
      rows.length +
      " · " +
      listedN +
      " listed · " +
      (rows.length - listedN) +
      " not listed";
  }

  function findCar(id) {
    return window.CARS.find(function (c) {
      return c.id === id;
    });
  }

  function openNote(id) {
    const car = findCar(id);
    if (!car) return;
    dialogTitle.textContent = car.make + " " + car.model;
    dialogMeta.textContent = car.year + " · " + car.priceLabel;
    dialogNote.textContent = smart(car.note);
    dialogCoe.textContent = smart(car.coe);
    dialogSrc.innerHTML =
      esc(smart(car.source)) +
      ' · <a href="' +
      esc(car.href) +
      '" rel="noopener noreferrer" target="_blank">Open listing</a>';
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function press(group, value) {
    group.forEach(function (btn) {
      const on = btn.getAttribute("data-value") === value;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      origin = btn.getAttribute("data-value");
      press(document.querySelectorAll("[data-filter]"), origin);
      render();
      btn.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll("[data-listed]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      listed = btn.getAttribute("data-value");
      press(document.querySelectorAll("[data-listed]"), listed);
      render();
      btn.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll("[data-sort]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sort = btn.getAttribute("data-value");
      press(document.querySelectorAll("[data-sort]"), sort);
      render();
      btn.focus({ preventScroll: true });
    });
  });

  catalog.addEventListener("click", function (e) {
    const btn = e.target.closest(".more");
    if (!btn) return;
    openNote(btn.getAttribute("data-id"));
  });

  alsoList.innerHTML = window.ALSO.map(function (row) {
    return (
      "<li><strong>" +
      esc(row.name) +
      "</strong><span>" +
      esc(smart(row.note)) +
      "</span></li>"
    );
  }).join("");

  render();
})();
