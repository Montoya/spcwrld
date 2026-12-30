
export function welcome(touch){
 const instructions=touch?
   'Walk up to a game and tap its name to inspect it. Try Super Mario 64 to watch the original demo. Tap the book icon for more films and photos.':
   'Walk up to a game and press E to inspect it. Try Super Mario 64 to watch the original demo. Press G for more films and photos.'
 return `<h1 class="identity" dir="ltr" translate="no" id="title"><strong>SPACE WORLD <em>’95</em></strong></h1>
 <small>Makuhari Messe · Nov 24–26, 1995</small>
 <p>At Famicom Space World ’95 in Chiba, Japan, visitors got their first look at the Nintendo 64. We rebuilt both halls from the official floor plan, photographs and reports from the show.</p>
 <p>${instructions}</p>
 <div class="choices">
   <button class="primary" id="start" autofocus>Start <span aria-hidden="true">▶</span></button>
 </div>`
}
