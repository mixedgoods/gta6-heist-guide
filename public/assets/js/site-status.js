/* GTA6HeistGuide shared status hydrator. Reads lightweight data/site-status.json only when status or count
   slots exist on the current page (eliminating 200+ KB of redundant map-pins.json / properties.json fetches).
   Only renders a last-checked timestamp when lastCheckSucceeded === true. */
(function(){
  'use strict';
  function hydrate(){
    var hasStatus = document.querySelector('[data-launch-day-num],[data-site-last-verified],[data-site-last-verified-long]');
    var hasPins = document.querySelector('[data-pin-count],[data-pin-count-plus]');
    var hasProps = document.querySelector('[data-property-record-count]');
    if(!hasStatus && !hasPins && !hasProps) return;
    function setAll(sel,fn){document.querySelectorAll(sel).forEach(fn);}
    fetch('/data/site-status.json').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(s){
      if(!s) return;
      if(hasStatus){
        var hasVerifiedCheck = Boolean(s.lastCheckSucceeded && s.lastVerifiedShort && s.lastVerifiedLabel);
        setAll('[data-launch-day-num],[data-site-last-verified]',function(e){
          if(!hasVerifiedCheck){
            e.textContent = 'LIVE CHECK PENDING';
            return;
          }
          e.textContent=e.hasAttribute('data-site-last-verified-short')||e.hasAttribute('data-launch-day-num')?('CHECKED '+s.lastVerifiedShort.toUpperCase()):s.lastVerifiedLabel;
        });
        setAll('[data-site-last-verified-long]',function(e){
          e.textContent = hasVerifiedCheck ? s.lastVerifiedLabel : 'Pending scheduled check';
        });
      }
      if(hasPins && typeof s.pinCount === 'number'){
        setAll('[data-pin-count]',function(e){e.textContent=String(s.pinCount);});
        setAll('[data-pin-count-plus]',function(e){e.textContent=s.pinCount+'+';});
      }
      if(hasProps && typeof s.propertyCount === 'number'){
        setAll('[data-property-record-count]',function(e){e.textContent=String(s.propertyCount);});
      }
    });
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', hydrate, { once: true });
  } else {
    hydrate();
  }
})();
