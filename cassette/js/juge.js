// La voix de la télé, qui lit la situation à haute voix quand l'appareil sait parler.
window.K7 = window.K7 || {};
(() => {
  const K7 = window.K7;
  K7.juge = { dispo: false, preparer: async () => false, juger: async () => null }; // pas de juge ici : ce sont les joueurs et les bots qui votent

  // --- La voix de la télé ---
  const syn = window.speechSynthesis; let voix = null, dit = null;
  const choisir = () => { const l = syn?.getVoices().filter(v => /^fr/i.test(v.lang)) || []; voix = l.find(v => /google/i.test(v.name)) || l.find(v => /natural|premium|enhanced|améliorée/i.test(v.name)) || l.find(v => /thomas|amelie|amélie|audrey|paul|henri|denise/i.test(v.name)) || l[0] || null; };
  if (syn) { choisir(); syn.addEventListener?.('voiceschanged', choisir); }
  K7.voix = {
    get parle() { return !!dit; },
    dire(t) { this.taire(); if (!syn || !voix || !K7.sons.actif) return false; const u = new SpeechSynthesisUtterance(t.replace(/…/g, ', ')); u.voice = voix; u.lang = voix.lang; u.rate = 1.04; u.pitch = .82; u.volume = K7.sons.puissance; u.onend = u.onerror = () => { if (dit === u) dit = null; }; dit = u; syn.speak(u); return true; },
    taire() { dit = null; if (syn?.speaking || syn?.pending) syn.cancel(); }
  };
})();
