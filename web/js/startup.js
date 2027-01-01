// SPDX-License-Identifier: GPL-3.0-only
// Application startup; loaded last.
applyLanguages();applyAppearance();applyAppIcon();rebuild();next();startNavigation();if(!state.study.tourSeen)startTour();
function refreshDay(){if(state.daily.date!==localDay()){syncDay();if(page==='study'&&studyView==='card')renderStudy();else if(page==='history')renderHistory()}}
document.addEventListener('keydown',e=>{if(tourActive&&e.key==='Escape'){e.preventDefault();finishTour()}});
window.addEventListener('focus',refreshDay);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});setInterval(refreshDay,15000);
