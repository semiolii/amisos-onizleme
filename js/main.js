const azHareket=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];

// Tam ekran menü (dar ekranlar)
const menu=$("#menu"),acBtn=$(".ustbar .menu-dugme");
function menuAc(a){menu.classList.toggle("acik",a);acBtn.setAttribute("aria-expanded",a);document.body.classList.toggle("kilit",a);
  $("main").inert=a;if(a)$("[data-kapat]").focus();else acBtn.focus()}
if(menu&&acBtn){acBtn.addEventListener("click",()=>menuAc(true));$("[data-kapat]").addEventListener("click",()=>menuAc(false));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("acik"))menuAc(false)});
  $$("a",menu).forEach(a=>a.addEventListener("click",()=>{const h=a.getAttribute("href");if(h.startsWith("#")||h===(location.pathname.split("/").pop()||"index.html"))menuAc(false)}))}
$$("[data-yil]").forEach(e=>e.textContent=new Date().getFullYear());

// Kaydırınca belirme
const bel=$$(".belir");
if(!("IntersectionObserver"in window))bel.forEach(e=>e.classList.add("gorundu"));
else{const o=new IntersectionObserver(g=>g.forEach(x=>{if(x.isIntersecting){x.target.classList.add("gorundu");o.unobserve(x.target)}}),{threshold:.1});
bel.forEach(e=>e.getBoundingClientRect().top<innerHeight?e.classList.add("gorundu"):o.observe(e))}

// Rakam sayacı
const say=$$("[data-say]");
if(say.length&&"IntersectionObserver"in window&&!azHareket){
  const o=new IntersectionObserver(g=>g.forEach(x=>{if(!x.isIntersecting)return;o.unobserve(x.target);
    const h=+x.target.dataset.say,t0=performance.now();
    const a=t=>{const k=Math.min(1,(t-t0)/1200),v=Math.round(h*(1-Math.pow(1-k,3)));x.target.textContent=v.toLocaleString("tr-TR");if(k<1)requestAnimationFrame(a)};requestAnimationFrame(a)}),{threshold:.6});
  say.forEach(e=>{e.textContent="0";o.observe(e)});
}else say.forEach(e=>e.textContent=(+e.dataset.say).toLocaleString("tr-TR"));

// Hero videosu
const hv=$("[data-hero]");
if(hv){if(azHareket){hv.removeAttribute("autoplay");hv.pause()}else hv.play().catch(()=>{})}

// Yatay şeritler: ok düğmeleri
$$("[data-serit]").forEach(s=>{
  const kap=s.closest("[data-serit-kap]")||s.parentElement;
  const adim=()=>{const k=s.firstElementChild;return k?k.offsetWidth+20:300};
  $("[data-ileri]",kap)?.addEventListener("click",()=>s.scrollBy({left:adim(),behavior:"smooth"}));
  $("[data-geri]",kap)?.addEventListener("click",()=>s.scrollBy({left:-adim(),behavior:"smooth"}));
});

// Mekan ayrıntı penceresi
const mekanAc=id=>{const d=$("#mekan-"+id);if(d&&d.showModal){d.showModal();document.body.classList.add("kilit")}};
$$("[data-mekan]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();mekanAc(a.dataset.mekan)}));
$$("dialog.mekan-pen").forEach(d=>{
  d.addEventListener("close",()=>document.body.classList.remove("kilit"));
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
  $("[data-pen-kapat]",d)?.addEventListener("click",()=>d.close());
});

// Galeri: filtre + lightbox
const gal=$("[data-galeri]");
if(gal){
  const ogeler=$$("[data-kat]",gal),dugmeler=$$("[data-filtre]"),daha=$("[data-daha]");
  let kat="hepsi",hepsi=false;
  const uygula=()=>{const f=kat!=="hepsi";gal.classList.toggle("filtrelendi",f);
    ogeler.forEach(o=>o.hidden=f?!o.dataset.kat.split(" ").includes(kat):(o.classList.contains("ek")&&!hepsi));
    const gor=ogeler.filter(o=>!o.hidden);gal.dataset.n=gor.length;ogeler.forEach(o=>o.classList.remove("son2","son3"));if(f){const n=gor.length;if(n===5)gor.slice(3).forEach(o=>o.classList.add("son2"));if(n===7)gor.slice(4).forEach(o=>o.classList.add("son3"))}daha.parentElement.hidden=f;daha.textContent=hepsi?"Daha az göster":"Tüm organizasyonları incele";daha.setAttribute("aria-expanded",hepsi)};
  dugmeler.forEach(b=>b.addEventListener("click",()=>{dugmeler.forEach(x=>x.setAttribute("aria-pressed",x===b));kat=b.dataset.filtre;uygula()}));
  daha.addEventListener("click",()=>{hepsi=!hepsi;uygula()});uygula();
  const lb=$("#lb"),lbImg=$("img",lb),lbYazi=$("[data-lb-yazi]",lb);let liste=[],i=0;
  const goster=n=>{i=(n+liste.length)%liste.length;const im=$("img",liste[i]);lbImg.src=im.src;lbImg.alt=im.alt;lbYazi.textContent=im.alt+" · "+(i+1)+"/"+liste.length};
  ogeler.forEach(o=>o.addEventListener("click",()=>{liste=ogeler.filter(x=>!x.hidden);goster(liste.indexOf(o));lb.showModal();document.body.classList.add("kilit")}));
  $("[data-lb-ileri]",lb).addEventListener("click",()=>goster(i+1));
  $("[data-lb-geri]",lb).addEventListener("click",()=>goster(i-1));
  $("[data-lb-kapat]",lb).addEventListener("click",()=>lb.close());
  lb.addEventListener("close",()=>document.body.classList.remove("kilit"));
  lb.addEventListener("click",e=>{if(e.target===lb)lb.close()});
  lb.addEventListener("keydown",e=>{if(e.key==="ArrowRight")goster(i+1);if(e.key==="ArrowLeft")goster(i-1)});
}

// Galeri: sabit ızgara, kategori süzgeci, "tümünü göster"; tıklayınca büyük görüntüleyici
const gr=$("[data-gr]");
if(gr){
  const hepsi=$$(".gk",gr),dBtn=$("[data-gr-daha]"),gv=$("#gv"),gm=$("[data-gv-m]"),gy=$("[data-gv-y]"),ILK=8;
  let kat="hepsi",acik=false,liste=[],gi=0;
  const uygula=()=>{const eslesen=hepsi.filter(k=>kat==="hepsi"||k.dataset.kat===kat);
    hepsi.forEach(k=>{const i=eslesen.indexOf(k);k.hidden=i<0||(!acik&&i>=ILK);const v=$("video",k);if(v&&k.hidden)v.pause()});
    dBtn.parentElement.hidden=eslesen.length<=ILK;
    dBtn.textContent=acik?"Daha az göster":"Tümünü göster ("+eslesen.length+")"};
  $$("[data-gf]").forEach(b=>b.addEventListener("click",()=>{kat=b.dataset.gf;acik=false;dBtn.setAttribute("aria-expanded","false");$$("[data-gf]").forEach(x=>x.classList.toggle("on",x===b));uygula()}));
  dBtn.addEventListener("click",()=>{acik=!acik;dBtn.setAttribute("aria-expanded",acik);uygula()});
  if("IntersectionObserver"in window&&!azHareket){
    const io=new IntersectionObserver(g=>g.forEach(x=>{const v=$("video",x.target);if(!v)return;
      if(x.isIntersecting&&!x.target.hidden){v.preload="auto";v.play().catch(()=>{})}else v.pause()}),{threshold:.6});
    hepsi.forEach(k=>{if(k.classList.contains("gk-v"))io.observe(k)})}
  const goster=n=>{gi=(n+liste.length)%liste.length;const k=liste[gi];gm.replaceChildren();
    if(k.dataset.tip==="video"){const v=document.createElement("video");v.src=k.dataset.src;v.controls=true;v.autoplay=true;v.playsInline=true;gm.appendChild(v)}
    else{const im=document.createElement("img");im.src=k.dataset.src;im.alt=$("img",k).alt;gm.appendChild(im)}
    gy.textContent=k.dataset.cap+" · "+(gi+1)+" / "+liste.length};
  hepsi.forEach(k=>k.addEventListener("click",()=>{liste=hepsi.filter(x=>!x.hidden);goster(liste.indexOf(k));gv.showModal();document.body.classList.add("kilit")}));
  $("[data-gv-ileri]").addEventListener("click",()=>goster(gi+1));
  $("[data-gv-geri]").addEventListener("click",()=>goster(gi-1));
  $("[data-gv-kapat]").addEventListener("click",()=>gv.close());
  gv.addEventListener("close",()=>{gm.replaceChildren();document.body.classList.remove("kilit")});
  gv.addEventListener("click",e=>{if(e.target===gv)gv.close()});
  gv.addEventListener("keydown",e=>{if(e.key==="ArrowRight")goster(gi+1);if(e.key==="ArrowLeft")goster(gi-1)});
  uygula();
}

// Harita: tıklayınca yüklenir (çerezsiz açılış)
const hr=$("[data-harita]");
if(hr)$("[data-harita-ac]",hr).addEventListener("click",()=>{
  const f=document.createElement("iframe");f.src="https://www.google.com/maps?q="+encodeURIComponent(hr.dataset.q)+"&output=embed";
  f.title="Amisos Organizasyon ofis konumu";f.loading="lazy";f.referrerPolicy="no-referrer-when-downgrade";f.allowFullscreen=true;hr.replaceChildren(f)});

// Referans şeridi: sonsuz kayma için liste bir kez çoğaltılır
const ry=$("[data-ref]");
if(ry&&!azHareket){[...ry.children].forEach(li=>{const k=li.cloneNode(true);k.setAttribute("aria-hidden","true");$("img",k).alt="";ry.appendChild(k)});ry.classList.add("kayiyor")}

// Planlama sihirbazı: adım adım sorar, bilgileri WhatsApp mesajı olarak açar (sunucu yok)
const KAPASITE={"Omtel Otel": [["Yosun Bahçe", 300, 800, ""], ["Plaj Bahçe", 300, 1000, ""], ["Marina Bahçe", 150, 200, ""]], "Suada Tesisleri": [["Tesis alanı", 500, null, ""]], "Çok Amaçlı Salon": [["Alt Salon", null, 500, "yuvarlak masa düzeni"], ["Üst Salon", null, 500, "tiyatro düzeni"]], "Niyazi Kesim Wedding": [["Bahçe", 400, 550, ""], ["VIP Salon", 100, 150, ""]], "Simisso Terrace": [["Teras", null, 200, ""]]};
const pw=$("#pw"),pf=$("[data-pw]");
if(pw&&pf){
  const tr=n=>(+n).toLocaleString("tr-TR");
  const val=n=>{const e=pf.elements[n];return e?(e.value||"").trim():""};
  const tarihYaz=d=>d?new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}):"";
  const bolumler=$$("[data-adim]",pf),bar=$("[data-pw-bar]",pw),hata=$("[data-pw-hata]",pf),geri=$("[data-pw-geri]",pf),ileri=$("[data-pw-ileri]",pf);
  let sira=[],n=0;
  const alanlar=()=>KAPASITE[val("mekan")]||null;
  const hesapla=()=>{sira=["tur","mekan"];const L=alanlar();if(L&&L.length>1)sira.push("alan");sira.push("tarih","kisi","iletisim")};
  const secAlan=()=>{const L=alanlar();return L?L[Math.max(0,+(val("alan")||0))]:null};
  const alanListe=()=>{const L=alanlar();const k=$("[data-alan-liste]",pf);
    k.innerHTML=L&&L.length>1?L.map((a,i)=>{const t=a[1]&&a[2]?tr(a[1])+" – "+tr(a[2])+" kişi":a[1]?tr(a[1])+"+ kişi":tr(a[2])+" kişiye kadar";
      return '<label class="pw-k"><input type="radio" name="alan" value="'+i+'"><span>'+a[0]+'<small>'+t+(a[3]?" · "+a[3]:"")+'</small></span></label>'}).join(""):"";
    $("[data-alan-baslik]",pf).textContent=(val("mekan")||"Mekan")+" için hangi alan?"};
  const ipucu=()=>{const a=secAlan(),k=+val("kisi"),e=$("[data-kisi-ipucu]",pf);e.classList.remove("uyari");
    if(val("mekan")==="Amisos Konsept"){e.textContent="Konsept için kapasite tarihe göre görüşülür.";return}
    if(!a){e.textContent="Tahmini bir sayı yeterli.";return}
    const t=a[1]&&a[2]?tr(a[1])+" – "+tr(a[2])+" kişi":a[1]?tr(a[1])+" kişi ve üzeri":tr(a[2])+" kişiye kadar";
    let m=a[0]+": "+t+(a[3]?" ("+a[3]+")":"");
    if(k&&((a[1]&&k<a[1])||(a[2]&&k>a[2]))){m+=". Bu sayı aralığın dışında; başka alan seçebilir ya da devam edip bizimle görüşebilirsiniz.";e.classList.add("uyari")}
    e.textContent=m};
  const satirlar=()=>{const a=secAlan(),L=alanlar();
    return [["Tür",val("tur")],["Mekan",val("mekan")+(a&&L.length>1?" · "+a[0]:"")],["Tarih",tarihYaz(val("tarih"))],["Davetli",val("kisi")?tr(val("kisi"))+" kişi":""]].filter(x=>x[1])};
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const ozet=()=>{$("[data-pw-ozet]",pf).innerHTML=satirlar().map(x=>"<div><dt>"+esc(x[0])+"</dt><dd>"+esc(x[1])+"</dd></div>").join("")};
  const goster=()=>{hesapla();const ad=sira[n];
    bolumler.forEach(b=>b.hidden=b.dataset.adim!==ad);
    const son=n===sira.length-1;
    $("[data-pw-rozet]",bolumler.find(b=>b.dataset.adim===ad)).textContent=son?"Son adım":"Adım "+(n+1)+" / "+sira.length;
    bar.style.width=Math.round((n+1)/sira.length*100)+"%";
    geri.hidden=n===0;ileri.innerHTML=son?"WhatsApp ile gönder <span aria-hidden=\"true\">→</span>":"Devam Et <span aria-hidden=\"true\">→</span>";
    hata.hidden=true;if(ad==="alan")alanListe();if(ad==="kisi")ipucu();if(ad==="iletisim")ozet();
    const f=$("input:not([type=radio]),textarea",bolumler.find(b=>b.dataset.adim===ad));if(f&&window.innerWidth>800)f.focus()};
  const gec=()=>{hesapla();const ad=sira[n];
    const yok=m=>{hata.textContent=m;hata.hidden=false;return false};
    if(ad==="tur"&&!val("tur"))return yok("Bir organizasyon türü seçin.");
    if(ad==="mekan"&&!val("mekan"))return yok("Bir seçenek işaretleyin. Karar vermediyseniz \"Henüz karar vermedim\" yeterli.");
    if(ad==="alan"&&val("alan")==="")return yok("Bir alan seçin.");
    if(ad==="iletisim"){if(!val("ad")||!val("tel"))return yok("Size dönebilmemiz için adınızı ve telefonunuzu yazın.");gonder();return true}
    n++;goster();return true};
  const gonder=()=>{const satir=[["Ad Soyad",val("ad")],["Telefon",val("tel")]].concat([["Organizasyon türü",val("tur")]],satirlar().slice(1).map(x=>[x[0]==="Davetli"?"Tahmini davetli sayısı":x[0],x[1]]),[["Not",val("mesaj")]]).filter(x=>x[1]).map(x=>x[0]+": "+x[1]);
    const metin="Merhaba, Amisos Organizasyon'dan teklif almak istiyorum.\n"+satir.join("\n");
    window.open("https://wa.me/"+pf.dataset.wa+"?text="+encodeURIComponent(metin),"_blank","noopener");
    $("[data-teklif-not]",pf).hidden=false};
  ileri.addEventListener("click",gec);
  geri.addEventListener("click",()=>{if(n>0){n--;goster()}});
  pf.addEventListener("submit",e=>{e.preventDefault();gec()});
  pf.addEventListener("change",e=>{const t=e.target;
    if(t.name==="mekan"){pf.elements.alan&&[...pf.querySelectorAll('[name=alan]')].forEach(x=>x.checked=false)}
    if(t.type==="radio"){setTimeout(gec,200)}});
  pf.addEventListener("input",e=>{if(e.target.name==="kisi")ipucu()});
  const ac=()=>{n=0;goster();pw.showModal();document.body.classList.add("kilit")};
  $$("[data-plan-ac]").forEach(b=>b.addEventListener("click",ac));
  $("[data-pw-kapat]",pw).addEventListener("click",()=>pw.close());
  pw.addEventListener("close",()=>document.body.classList.remove("kilit"));
  pw.addEventListener("click",e=>{if(e.target===pw)pw.close()});
  hesapla();
}

// Menü içindeki planlama butonu menüyü kapatır
if(menu)$$("[data-plan-ac]",menu).forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{menuAc(false);document.body.classList.add("kilit")},0)));

// Yorumlar: alttaki ilerleme çubuğu, 5'erli sayfa, belirli sürede kendiliğinden ilerler
(()=>{const k=$("[data-yr]");if(!k)return;let p=0,zm=null,dur=false;
  const say=()=>+getComputedStyle(k).getPropertyValue("--n")||5;
  const sayfa=()=>Math.ceil(k.children.length/say());
  const adim=()=>{const gap=parseFloat(getComputedStyle(k).columnGap)||0;return k.clientWidth+gap};
  const kay=h=>{const b=k.scrollLeft,t0=performance.now(),s=560;
    if(azHareket){k.scrollLeft=h;return}
    const f=t=>{const x=Math.min(1,(t-t0)/s),e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;k.scrollLeft=b+(h-b)*e;if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const git=(i,elle)=>{p=(i+sayfa())%sayfa();kay(p*adim());if(elle)yeniden()};
  const yeniden=()=>{clearInterval(zm);zm=null;if(!azHareket)zm=setInterval(()=>{if(!dur&&!document.hidden)git(p+1)},6000)};
  const bar=$("[data-yr-bar]"),th=bar&&$("i",bar);
  const ciz=()=>{if(!th)return;const mx=k.scrollWidth-k.clientWidth,o=mx>0?k.scrollLeft/mx:0,w=Math.max(.12,k.clientWidth/k.scrollWidth);th.style.width=w*100+"%";th.style.left=o*(1-w)*100+"%"};
  if(bar){const tasi=e=>{const r=bar.getBoundingClientRect(),w=th.getBoundingClientRect().width,o=Math.min(1,Math.max(0,(e.clientX-r.left-w/2)/(r.width-w)));k.scrollLeft=o*(k.scrollWidth-k.clientWidth);yeniden()};
    let s=false;bar.addEventListener("pointerdown",e=>{s=true;bar.setPointerCapture(e.pointerId);tasi(e)});bar.addEventListener("pointermove",e=>{if(s)tasi(e)});bar.addEventListener("pointerup",()=>s=false)}
  k.parentElement.addEventListener("pointerenter",()=>dur=true);k.parentElement.addEventListener("pointerleave",()=>dur=false);
  k.addEventListener("scroll",()=>{ciz();const x=Math.round(k.scrollLeft/adim());if(x!==p&&Math.abs(k.scrollLeft-x*adim())<4)p=x},{passive:true});
  addEventListener("resize",()=>{git(0);ciz()});ciz();yeniden()})();

// İletişim formu: WhatsApp'ta hazır mesaj açar (gönderme kullanıcıda)
(()=>{const f=$("[data-ic-form]");if(!f)return;const h=$("[data-ic-hata]");
  f.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(f),ad=(d.get("ad")||"").trim(),tel=(d.get("tel")||"").trim();
    if(!ad||!tel){h.hidden=false;return}h.hidden=true;
    const m="Merhaba, ben "+ad+". Konu: "+d.get("konu")+"."+(d.get("mesaj").trim()?"\n"+d.get("mesaj").trim():"")+"\nTelefon: "+tel;
    window.open("https://wa.me/905447157790?text="+encodeURIComponent(m),"_blank","noopener")});
  f.addEventListener("input",()=>{h.hidden=true})})();

// Kademeli beliriş: kart gruplarında çocuklar sırayla gelir
(()=>{const g=$$(".hz,.mk-serit,.gr,.rakam-ic,.ic-liste,.sss2,.foot-grid,.hs-liste");if(!g.length)return;
  g.forEach(c=>{c.classList.add("sira");[...c.children].forEach((k,i)=>k.style.setProperty("--i",Math.min(i,8)))});
  if(azHareket||!("IntersectionObserver"in window)){g.forEach(c=>c.classList.add("gorundu"));return}
  const o=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add("gorundu");o.unobserve(x.target)}}),{threshold:.12});
  g.forEach(c=>o.observe(c))})();
