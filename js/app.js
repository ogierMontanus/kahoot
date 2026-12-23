(function () {
  "use strict";

  const FORMER = ["▲", "◆", "●", "■"];
  const EMNER = window.EMNER || [];
  const $ = (id) => document.getElementById(id);

  const valgte = new Set(EMNER.slice(0, 1));
  const NOEGLE = "quizkamp-stillede";
  const stillede = hentStillede();   // spørgsmål, der allerede er vist i denne browser
  let oensketAntal = 10;
  let spil = null;   // den igangværende quiz
  let ur = null;     // interval til nedtællingen

  function bland(liste) {
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function element(tag, tekst, klasse) {
    const e = document.createElement(tag);
    if (tekst !== undefined) e.textContent = tekst;
    if (klasse) e.className = klasse;
    return e;
  }

  function vis(skaerm) {
    ["start", "spil", "slut"].forEach((id) => { $(id).hidden = id !== skaerm; });
    window.scrollTo(0, 0);
  }

  // ---------- Husk stillede spørgsmål ----------

  function hentStillede() {
    try {
      const gemt = JSON.parse(localStorage.getItem(NOEGLE));
      return new Set(Array.isArray(gemt) ? gemt : []);
    } catch {
      return new Set();   // lageret er blokeret eller ødelagt: husk kun så længe siden er åben
    }
  }

  function gemStillede() {
    try { localStorage.setItem(NOEGLE, JSON.stringify([...stillede])); } catch { /* se ovenfor */ }
  }

  const noegle = (emne, q) => `${emne.id}|${q.spm}`;
  const nyeI = (emne) => emne.spoergsmaal.filter((q) => !stillede.has(noegle(emne, q))).length;

  function glem() {
    stillede.clear();
    gemStillede();
    tegnEmner();
  }

  // ---------- Forside ----------

  function tegnEmner() {
    $("emner").replaceChildren(...EMNER.map((emne) => {
      const knap = element("button", undefined, "emne");
      knap.type = "button";
      knap.setAttribute("role", "checkbox");
      knap.setAttribute("aria-checked", String(valgte.has(emne)));
      knap.append(
        element("strong", emne.titel),
        element("span", `${emne.beskrivelse} · ${nyeI(emne)} nye af ${emne.spoergsmaal.length} spørgsmål`)
      );
      knap.addEventListener("click", () => {
        if (!valgte.delete(emne)) valgte.add(emne);
        opdaterValg();
        knap.setAttribute("aria-checked", String(valgte.has(emne)));
      });
      return knap;
    }));
    opdaterValg();
  }

  function opdaterValg() {
    $("alle-emner").textContent = valgte.size === EMNER.length ? "Fravælg alle" : "Vælg alle emner";
    $("start-knap").disabled = valgte.size === 0;
    $("start-knap").textContent = valgte.size === 0 ? "Vælg mindst ét emne" : "Start quiz";
    tegnAntalSpoergsmaal();
  }

  function vaelgAlle() {
    const alle = valgte.size !== EMNER.length;
    EMNER.forEach((emne) => (alle ? valgte.add(emne) : valgte.delete(emne)));
    tegnEmner();
  }

  function tegnAntalSpoergsmaal() {
    const i_alt = [...valgte].reduce((sum, e) => sum + e.spoergsmaal.length, 0);
    const muligheder = [5, 10, 15, 20, 30, 50, 100].filter((n) => n < i_alt);
    if (i_alt) muligheder.push(i_alt);
    const foer = Number($("antal-spm").value);
    if (foer) oensketAntal = foer;
    $("antal-spm").replaceChildren(...muligheder.map((n) => {
      const o = element("option", n === i_alt ? `Alle (${n})` : String(n));
      o.value = n;
      return o;
    }));
    if (i_alt) $("antal-spm").value = muligheder.includes(oensketAntal) ? oensketAntal : i_alt;
  }

  // Trækker lige mange spørgsmål fra hvert valgt emne (så vidt det går op).
  // Stillede spørgsmål kommer først igen, når de valgte emner ikke har flere nye.
  function traekSpoergsmaal(antal) {
    const emner = bland([...valgte]);
    const valg = [];
    const bunke = (emne, filter) => bland(emne.spoergsmaal.filter(filter))
      .map((q) => ({ ...q, emne: emne.titel, noegle: noegle(emne, q) }));
    const fordel = (bunker) => {
      while (valg.length < antal && bunker.some((b) => b.length)) {
        for (const b of bunker) {
          if (b.length && valg.length < antal) valg.push(b.pop());
        }
      }
    };

    fordel(emner.map((e) => bunke(e, (q) => !stillede.has(noegle(e, q)))));

    if (valg.length < antal) {
      // De nye slap op: glem de valgte emners historik og fyld op forfra
      const trukket = new Set(valg.map((q) => q.noegle));
      emner.forEach((e) => e.spoergsmaal.forEach((q) => stillede.delete(noegle(e, q))));
      gemStillede();
      fordel(emner.map((e) => bunke(e, (q) => !trukket.has(noegle(e, q)))));
    }
    return bland(valg);
  }

  function tegnHoldnavne() {
    const antal = Number($("antal-hold").value);
    const gamle = [...$("holdnavne").querySelectorAll("input")].map((i) => i.value);
    const felter = [];
    for (let i = 0; antal > 1 && i < antal; i++) {
      const label = element("label", `Navn på hold ${i + 1}`);
      const input = element("input");
      input.maxLength = 20;
      input.value = gamle[i] || `Hold ${i + 1}`;
      label.append(input);
      felter.push(label);
    }
    $("holdnavne").replaceChildren(...felter);
  }

  // ---------- Spillet ----------

  function start() {
    if (!valgte.size) return;
    const antalHold = Number($("antal-hold").value);
    const navne = antalHold === 1
      ? ["Dig"]
      : [...$("holdnavne").querySelectorAll("input")].map((i, n) => i.value.trim() || `Hold ${n + 1}`);

    // Alle hold skal have lige mange spørgsmål
    let antal = Number($("antal-spm").value);
    antal -= antal % antalHold;

    spil = {
      hold: navne.map((navn) => ({ navn, point: 0, rigtige: 0, stime: 0 })),
      spoergsmaal: traekSpoergsmaal(antal),
      tid: Number($("tid").value),
      nr: 0,
      historik: []
    };
    vis("spil");
    stil();
  }

  function stil() {
    const q = spil.spoergsmaal[spil.nr];
    const hold = spil.hold[spil.nr % spil.hold.length];
    spil.muligheder = bland(q.svar);
    spil.besvaret = false;
    spil.startet = Date.now();
    stillede.add(q.noegle);
    gemStillede();

    $("nummer").textContent = `Spørgsmål ${spil.nr + 1} af ${spil.spoergsmaal.length}`;
    $("tur").textContent = spil.hold.length > 1 ? `Tur: ${hold.navn}` : `${hold.point} point`;
    $("spoergsmaal").textContent = q.spm;
    $("emnenavn").textContent = q.emne;
    $("feedback").replaceChildren();
    $("naeste").hidden = true;

    $("svar").replaceChildren(...spil.muligheder.map((tekst, i) => {
      const knap = element("button");
      knap.type = "button";
      const form = element("span", FORMER[i], "form");
      form.setAttribute("aria-hidden", "true");
      knap.append(form, element("span", tekst));
      knap.addEventListener("click", () => svar(i));
      return knap;
    }));
    $("spoergsmaal").focus();

    clearInterval(ur);
    opdaterUr();
    if (spil.tid) ur = setInterval(opdaterUr, 100);
  }

  function restTid() {
    return Math.max(0, spil.tid - (Date.now() - spil.startet) / 1000);
  }

  function opdaterUr() {
    if (!spil.tid) {
      $("ur").textContent = "";
      $("tidsbjaelke").style.width = "100%";
      return;
    }
    const rest = restTid();
    $("ur").textContent = `${Math.ceil(rest)} s`;
    $("tidsbjaelke").style.width = `${(rest / spil.tid) * 100}%`;
    if (rest === 0) svar(null);
  }

  // valg er nummeret på den trykkede knap, eller null hvis tiden løb ud
  function svar(valg) {
    if (!spil || spil.besvaret) return;
    const udloebet = spil.tid > 0 && restTid() === 0;
    if (udloebet) valg = null;
    spil.besvaret = true;
    clearInterval(ur);

    const q = spil.spoergsmaal[spil.nr];
    const hold = spil.hold[spil.nr % spil.hold.length];
    const rigtigt = q.svar[0];
    const korrekt = valg !== null && spil.muligheder[valg] === rigtigt;

    let point = 0;
    let fart = 0;
    if (korrekt) {
      // 500 point for rigtigt svar, op til 1000 i fartbonus, plus bonus for flere rigtige i træk.
      // Uden tidsgrænse aftager fartbonussen over 20 sekunder.
      const andel = spil.tid
        ? restTid() / spil.tid
        : Math.max(0, 1 - (Date.now() - spil.startet) / 20000);
      fart = Math.round(1000 * andel);
      point = 500 + fart + Math.min(hold.stime, 5) * 100;
      hold.point += point;
      hold.rigtige++;
      hold.stime++;
    } else {
      hold.stime = 0;
    }
    spil.historik.push({ q, hold, korrekt, svaret: valg === null ? null : spil.muligheder[valg] });

    [...$("svar").children].forEach((knap, i) => {
      knap.disabled = true;
      const erRigtig = spil.muligheder[i] === rigtigt;
      knap.classList.add(erRigtig ? "rigtigt" : "forkert");
      if (erRigtig) knap.append(element("span", "✔"));
      if (i === valg) knap.classList.add("valgt");
    });

    const overskrift = korrekt ? `Rigtigt! +${point} point (fartbonus ${fart})`
      : valg === null ? "Tiden er gået!" : "Forkert!";
    $("feedback").replaceChildren(
      element("strong", overskrift),
      element("p", korrekt ? q.forklaring : `Det rigtige svar er ${rigtigt}. ${q.forklaring}`)
    );
    if (spil.hold.length === 1) $("tur").textContent = `${hold.point} point`;

    $("naeste").textContent = spil.nr + 1 < spil.spoergsmaal.length ? "Næste" : "Se resultat";
    $("naeste").hidden = false;
    $("naeste").focus();
  }

  function naeste() {
    spil.nr++;
    if (spil.nr < spil.spoergsmaal.length) stil();
    else slut();
  }

  // ---------- Resultat ----------

  function slut() {
    const stilling = spil.hold.slice().sort((a, b) => b.point - a.point);
    const bedst = stilling[0].point;
    const vindere = stilling.filter((h) => h.point === bedst);
    const flere = spil.hold.length > 1;

    $("slut-titel").textContent = !flere ? "Resultat"
      : vindere.length > 1 ? "Uafgjort!" : `${vindere[0].navn} vinder!`;

    $("stilling").replaceChildren(...stilling.map((h) => {
      const stillet = spil.historik.filter((r) => r.hold === h).length;
      return element("li", `${h.navn}: ${h.point} point (${h.rigtige} af ${stillet} rigtige)`,
        flere && h.point === bedst ? "vinder" : "");
    }));

    $("gennemgang").replaceChildren(...spil.historik.map((r) => {
      const li = element("li", r.q.spm);
      li.append(element("span", `${r.korrekt ? "✔" : "✘"} Rigtigt svar: ${r.q.svar[0]}`));
      if (!r.korrekt) {
        li.append(element("span", r.svaret === null ? "Ikke besvaret" : `Der blev svaret: ${r.svaret}`));
      }
      return li;
    }));
    vis("slut");
    $("slut-titel").focus();
  }

  function tilForsiden() {
    clearInterval(ur);
    spil = null;
    tegnEmner();
    vis("start");
  }

  // ---------- Start op ----------

  $("antal-hold").addEventListener("change", tegnHoldnavne);
  $("start-knap").addEventListener("click", start);
  $("alle-emner").addEventListener("click", vaelgAlle);
  $("glem").addEventListener("click", glem);
  $("naeste").addEventListener("click", naeste);
  $("igen").addEventListener("click", start);
  $("forside").addEventListener("click", tilForsiden);
  $("afbryd").addEventListener("click", tilForsiden);

  // Tasterne 1-4 vælger et svar
  document.addEventListener("keydown", (e) => {
    if (!spil || $("spil").hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = ["1", "2", "3", "4"].indexOf(e.key);
    if (i >= 0) svar(i);
  });

  tegnEmner();
  tegnHoldnavne();
})();
