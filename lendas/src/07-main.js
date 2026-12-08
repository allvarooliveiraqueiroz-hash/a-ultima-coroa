// PROTOTYPE - NOT FOR PRODUCTION
// ---------- laço principal ----------
let lastT = performance.now(), gT = 0;
function frame(now) {
  const rdt = Math.min(0.05, (now - lastT) / 1000); lastT = now; gT += rdt;
  try {
    if (pressed('KeyM')) { setMute(!muted); toast(muted ? 'Som desligado' : 'Som ligado'); }
    if (SCN === 'battle' && G) {
      if (cardKeys) { for (let i = 0; i < 3; i++) if (pressed('Digit' + (i + 1)) && cardKeys.ks[i]) { pickCard(cardKeys.ks[i], cardKeys.done); break; } }
      else if ((pressed('Escape') || pressed('KeyP')) && !G.paused) pauseGame();
      else if ((pressed('Escape') || pressed('KeyP')) && G.paused && dlgOpen() && !G.won && !G.lost) { $('dlg').classList.remove('on'); G.paused = false; }
      if (!G.paused && !G.lvlOpen) battleStep(rdt);
      if (G) { renderBattle(); updHUD(rdt); }
    } else if (SCN === 'map') renderMap(rdt);
    else if (SCN === 'camp') { renderCamp(rdt); if (cardKeys) for (let i = 0; i < 3; i++) if (pressed('Digit' + (i + 1)) && cardKeys.ks[i]) { pickCard(cardKeys.ks[i], cardKeys.done); break; } }
    else { renderTitle(rdt); if (SCN === 'newg') renderCards(gT); }
  } catch (e) { console.error(e); window.__err = (window.__err || []).concat(String(e && e.stack || e)); }
  musicTick(); hit.clear();
  requestAnimationFrame(frame);
}
toTitle();
requestAnimationFrame(frame);
// ganchos de teste
window.game = { touch, setInput(v) { lastInput = v; }, get G() { return G; }, get P() { return P; }, get RUN() { return RUN; }, get SCN() { return SCN; }, newRun, startBattle, goBattle, openCamp, openNewGame, startNewGame, spawnBoss, killFoe, stats, scene, mapPanel, pickCard, get cardKeys() { return cardKeys; } };
