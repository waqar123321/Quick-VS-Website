const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { publicFiles, publicRoot: root } = require("./public-output");
const paidLandings = require("../content/paid-landings");
const { reviewSummary } = require("../content/enquiry");
const origin = "https://quickvs.com";
function assertNoReviewMarkup(value, pathname) {
  if (!value || typeof value !== "object") return;
  const types = [].concat(value["@type"] || []);
  assert.ok(!types.some(type => /^(?:https?:\/\/schema\.org\/)?(?:Review|Rating|AggregateRating)$/.test(type)), pathname+": ineligible self-serving review schema");
  for (const [key, child] of Object.entries(value)) {
    assert.ok(!["review", "reviews", "reviewRating", "aggregateRating"].includes(key), pathname+": ineligible review property "+key);
    assertNoReviewMarkup(child, pathname);
  }
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    const full=path.join(dir,entry.name);
    assert.ok(entry.isDirectory() || entry.isFile(), full+": public output must contain ordinary files and directories");
    assert.ok(!["_internal","scripts","content","node_modules"].includes(entry.name)
      && !/\.md$|^package.*\.json$/i.test(entry.name), full+": private source in public output");
    return entry.isDirectory()?walk(full):[full];
  });
}
for (const file of publicFiles) assert.ok(fs.statSync(path.join(root,file)).isFile(), file+": missing public asset");
assert.equal(fs.readFileSync(path.join(root,"CNAME"),"utf8").trim(), "quickvs.com");
const htmlFiles=walk(root).filter(file=>file.endsWith(".html"));
const allHtmlPages=htmlFiles.map(file=>{
  const rel=path.relative(root,file).replaceAll("\\","/");
  const pathname=rel==="404.html"?"/404.html":"/"+rel.replace(/index\.html$/,"");
  return {file,pathname,text:fs.readFileSync(file,"utf8")};
});
const legacyPath="/services/timing-belt-replacement/";
const legacy=allHtmlPages.find(p=>p.pathname===legacyPath);
assert.ok(legacy,"Keep the old timing-belt URL as a redirect");
assert.ok(legacy.text.includes('http-equiv="refresh" content="0; url=/services/cambelt-replacement-birmingham/"'),"Legacy belt URL must redirect immediately");
assert.ok(legacy.text.includes('rel="canonical" href="https://quickvs.com/services/cambelt-replacement-birmingham/"'),"Legacy belt canonical must consolidate to cambelt");
assert.ok(legacy.text.includes('content="noindex, follow"'),"Legacy redirect must not compete with the new page");
for (const { text, pathname } of allHtmlPages) {
  assert.equal([...text.matchAll(/<h1(?=[\s>])/gi)].length, 1, pathname+": expected one H1");
  assert.ok(![...text.matchAll(/<!--[\s\S]*?-->/g)].some(([comment])=>/TODO/i.test(comment)), pathname+": internal TODO in public HTML");
}
const withoutQuoteForms=html=>html.replace(/<section class="section quote-section"[^>]*>[\s\S]*?<\/section>/g,"");
const pagesByPath = new Map(allHtmlPages.map(page => [page.pathname, page]));
for (const slug of Object.keys(paidLandings)) {
  const pathname = "/services/"+slug+"/";
  const page = pagesByPath.get(pathname);
  assert.ok(page, pathname+": missing paid landing page");
  const hero = page.text.match(/<section class="[^"]*\bpaid-landing-hero\b[^"]*">[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero, pathname+": missing paid landing hero");
  assert.match(hero, /<p class="hero-offer">[^<]*£\d[^<]*<\/p>/, pathname+": missing hero price line");
  const trust = hero.match(/<p class="hero-trust">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(trust?.includes(reviewSummary) && trust.includes(">Directions</a>"), pathname+": missing hero trust line");
}
const pages=allHtmlPages.filter(p=>p.pathname!==legacyPath);
const sitemap=fs.readFileSync(path.join(root,"sitemap.xml"),"utf8");
assert.ok(!sitemap.includes(origin+legacyPath),"Redirects do not belong in the sitemap");
const entries=[...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)].map(m=>({url:m[1],date:m[2]}));
const indexable=pages.filter(p=>p.pathname!=="/404.html");
assert.equal(entries.length,indexable.length,"Sitemap must include every indexable page exactly once");
assert.equal(new Set(entries.map(e=>e.url)).size,entries.length,"Duplicate sitemap URL");
const titles=new Set(),descriptions=new Set();
const photos=require("../content/workshop-photos.json");
for(const page of pages) {
  const {text,pathname}=page;
  const needsBreadcrumb = pathname.startsWith("/services/") || pathname.startsWith("/blog/") || pathname.startsWith("/areas/") || pathname === "/pricing/";
  if (needsBreadcrumb) {
    const breadcrumb = text.match(/<nav class="breadcrumbs" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(breadcrumb?.includes('href="/"') && breadcrumb.includes('aria-current="page"'), pathname+": missing breadcrumb markup");
  }
  // The form's fixed feedback templates and the legacy redirect retain their published markup.
  for (const [, node] of withoutQuoteForms(text).matchAll(/<\/a>([^<]+)/gi)) {
    const decoded = node.replace(/&nbsp;/gi, " ")
      .replace(/&(period|comma|colon|semi|excl|quest|hellip|mdash|ndash);/gi, ".")
      .replace(/&#(x[\da-f]+|\d+);/gi, (entity, number) => {
        const code = number[0].toLowerCase() === "x" ? parseInt(number.slice(1), 16) : Number(number);
        return code <= 0x10FFFF ? String.fromCodePoint(code) : entity;
      });
    assert.doesNotMatch(decoded, /^\s*[\p{P}][\p{P}\s]*$/u, pathname+": punctuation-only text after a link");
  }
  assert.equal(text.match(/rel="canonical" href="([^"]+)"/)?.[1],origin+pathname,pathname+": canonical mismatch");
  assert.equal(text.match(/property="og:url" content="([^"]+)"/)?.[1],origin+pathname,pathname+": og:url mismatch");
  if(pathname!=="/404.html") assert.ok(pathname===pathname.toLowerCase()&&pathname.endsWith("/"),"Noncanonical path "+pathname);
  const title=text.match(/<title>([^<]+)<\/title>/)?.[1];
  const description=text.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title&&description,pathname+": missing metadata");
  assert.ok(title.replaceAll("&amp;","&").length<=70,pathname+": overlong SEO title");
  assert.ok(!titles.has(title),pathname+": duplicate title");titles.add(title);
  assert.ok(!descriptions.has(description),pathname+": duplicate description");descriptions.add(description);
  assert.ok(text.includes("G-GEJR9VMEYV"),pathname+": missing real GA4 ID");
  assert.ok(!/(?:G|GTM|AW)-X{3,}|YOUR_[A-Z_]+|TODO|example\.com/i.test(text),pathname+": invalid public configuration");
  assert.ok(!/quickvs\.co\.uk|https?:\/\/www\.quickvs\.com|http:\/\/quickvs\.com/i.test(text),pathname+": legacy domain");
  assert.ok(!/3[ -]months? or 10,000[ -]miles?/i.test(text),pathname+": outdated rebuild warranty");
  assert.ok(!/jotform/i.test(text),pathname+": retired enquiry form");
  const forms=[...text.matchAll(/<form\b[^>]*>/gi)].map(match=>match[0]);
  const hasQuoteForm=/^\/services\/[^/]+\/$/.test(pathname)||/^\/areas\/(?:[^/]+\/)?$/.test(pathname)||["/","/contact/","/pricing/"].includes(pathname);
  const singleQuoteForm = pathname === "/" || pathname === "/pricing/" || pathname === "/contact/" || pathname.startsWith("/areas/") || require("../content/mobile-service-sections").paths.has(pathname);
  assert.equal(forms.length,singleQuoteForm ? 1 : hasQuoteForm ? 2 : 0,pathname+": quote form count");
  assert.ok(forms.every(form=>form.includes('data-quote-form action="https://api.web3forms.com/submit" method="post"')),pathname+": unexpected form delivery");
  assert.ok(!/\/assets\/wet-belt\/|AI-generated illustration/i.test(text),pathname+": generated image reference");
  const ids=[...text.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(ids).size,ids.length,pathname+": duplicate HTML id");
  assert.ok(!/bookmygarage|<iframe/i.test(text),pathname+": retired booking embed");
  assert.ok(!/credit\s*cards?/i.test(text),pathname+": unsupported payment claim");
  assert.ok(!/\bdeposits?\b/i.test(text),pathname+": unexpected deposit mention");
  assert.ok(!/\bwaiv(?:e|ed|es|ing)\b/i.test(text),pathname+": outdated waived wording");
  assert.ok(!/\bVAT\b/.test(text),pathname+": business is not VAT registered");
  assert.ok(text.includes("info@quickvs.com"),pathname+": missing email");
  assert.ok(text.includes('href="tel:+447522179040"'),pathname+": missing telephone");
  assert.ok(text.includes('href="https://wa.me/447522179040?'),pathname+": missing WhatsApp");
  const telLinks=[...text.matchAll(/href="tel:([^"]+)"/g)].map(m=>m[1]);
  assert.ok(telLinks.every(t=>t==="+447522179040"),pathname+": unexpected phone number");
  assert.ok([...text.matchAll(/href="mailto:([^"?]+)[^"]*"/g)].every(m=>m[1]==="info@quickvs.com"),pathname+": unexpected email");
  assert.ok(text.includes('data-consent-panel hidden'),pathname+": missing optional cookie control");
  if(pathname==="/404.html") assert.ok(text.includes("noindex, follow"),"404 must not be indexed");
  else {
    assert.ok(!/\bnoindex\b/i.test(text),pathname+": accidental noindex");
    assert.ok(entries.some(e=>e.url===origin+pathname),pathname+": absent from sitemap");
  }
  let breadcrumbSchemas = 0;
  for(const match of text.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)) {
    const schema=JSON.parse(match[1]);
    assertNoReviewMarkup(schema, pathname);
    if (schema["@type"] === "BreadcrumbList") breadcrumbSchemas++;
    if(schema["@type"]==="AutoRepair") {
      assert.equal(schema.name,"Quick Solution Vehicles LTD");
      assert.equal(schema.telephone,"+447522179040");
      assert.equal(schema.email,"info@quickvs.com");
      assert.equal(schema.url,origin+"/");
      assert.equal(schema.geo.latitude,52.4686661);assert.equal(schema.geo.longitude,-1.877204);
      assert.equal(schema.hasMap,"https://maps.google.com/maps?cid=2157141621358514254");
      assert.deepEqual(schema.paymentAccepted,["Debit Card","Bank Transfer"]);
    }
  }
  assert.equal(breadcrumbSchemas, 1, pathname+": expected one BreadcrumbList schema");
  for (const [, menu] of text.matchAll(/<nav class="jump-menu"[^>]*>([\s\S]*?)<\/nav>/g)) {
    for (const [, href] of menu.matchAll(/<a href="([^"]+)"/g)) {
      const url = new URL(href, origin+pathname);
      const target = pagesByPath.get(url.pathname);
      const id = decodeURIComponent(url.hash.slice(1));
      const ids = [...(target?.text || "").matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
      assert.ok(url.origin === origin && id && ids.includes(id), pathname+": missing jump-menu target "+href);
    }
  }
  for(const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u=new URL(match[1],origin+pathname);
    if(u.origin!==origin)continue;
    const target=path.join(root,u.pathname.slice(1),u.pathname.endsWith("/")?"index.html":"");
    assert.ok(fs.existsSync(target),pathname+": broken internal resource "+match[1]);
    if(u.hash&&/\.html$/.test(target)) {
      const targetText=fs.readFileSync(target,"utf8");
      assert.ok(targetText.includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),pathname+": missing anchor "+match[1]);
    }
  }
  for(const match of text.matchAll(/srcset="([^"]+)"/g)) {
    for(const candidate of match[1].split(',')) {
      const [resource,width]=candidate.trim().split(/\s+/);
      assert.match(width,/^\d+w$/,'Responsive image requires a width descriptor');
      assert.ok(fs.existsSync(path.join(root,resource)),pathname+': missing srcset image '+resource);
    }
  }
  for(const match of text.matchAll(/<img\b[^>]*>/g)) {
    assert.match(match[0],/\bwidth="\d+"/,pathname+': image width must reserve space');
    assert.match(match[0],/\bheight="\d+"/,pathname+': image height must reserve space');
    assert.match(match[0],/\balt="[^"]+"/,pathname+': meaningful image alt required');
    assert.ok(!/IMG_\d+|\.zip/i.test(match[0]),'Never publish an unprocessed original');
  }
}
for(const entry of entries) {
  assert.match(entry.date,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(entry.date<=new Date().toISOString().slice(0,10),"Future lastmod");
  assert.ok(indexable.some(p=>origin+p.pathname===entry.url),"Sitemap contains unknown URL "+entry.url);
}
const home=pages.find(p=>p.pathname==="/").text;
const hub=pages.find(p=>p.pathname==="/services/").text;
const homeMain=home.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]||"";
const pricing=pages.find(p=>p.pathname==="/pricing/")?.text;
assert.ok(pricing,"Pricing and quote guidance page missing");
assert.ok(home.includes('href="/pricing/"'),"Homepage must link to pricing");
assert.ok(pricing.includes("From £79.95")&&pricing.includes("From £130")&&pricing.includes("Labour from £40 per side"),"Pricing page must show confirmed servicing and brake fitting starting figures");
assert.ok(pricing.includes("From £4,200")&&pricing.includes("From £3,500")&&pricing.includes("£50"),"Pricing page must show confirmed diagnostic and engine starting figures");
for (const [name, price] of [["BMW N47", "From £3,250"], ["BMW B47", "From £3,500"], ["BMW N57", "From £4,200"], ["JLR 2.0 Ingenium", "From £3,500"], ["JLR 3.0 TDV6 / SDV6", "From £4,750"], ["Ford Transit 2.0 EcoBlue", "From £3,000"], ["SVR / supercharged V8", "Quote only"], ["General mechanical labour", "£70 per hour"]]) {
  const row = [...pricing.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].find(match=>match[1].includes(name));
  assert.ok(row&&row[1].includes(price), "Missing approved price for "+name);
}
assert.ok(pricing.includes("parts and materials additional")||pricing.includes("parts and materials are additional"),"Pricing page must distinguish labour-only figures from parts costs");
const pricingMain=pricing.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
assert.equal((pricingMain.match(/<table\b/g)||[]).length,2,"Pricing should use two compact price lists");
assert.ok(!/faq-list|pricing-card|number-list/.test(pricingMain),"Keep pricing free of FAQs, breakdown cards and preparation lists");
assert.ok(withoutQuoteForms(pricingMain).replace(/<section class="section section-muted">[\s\S]*?<\/section>/g,"").replace(/<[^>]*>/g," ").trim().split(/\s+/).length<=430,"Keep pricing concise");
const homeFaqSchema = [...home.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)].map(m=>JSON.parse(m[1])).find(s=>s["@type"]==="FAQPage");
const homeVisibleFaqs = [...homeMain.matchAll(/<div class="faq-list">([\s\S]*?)<\/div>/g)].flatMap(m => [...m[1].matchAll(/<details>/g)]).length;
assert.equal(homeFaqSchema.mainEntity.length, homeVisibleFaqs, "Homepage FAQPage schema count must match visible FAQ items");
const dropdown=home.match(/<details class="services-nav-item"[\s\S]*?<\/details>/)?.[0];
assert.ok(dropdown&&dropdown.includes("<summary>Workshop Services"),"Workshop Services navigation must be a labelled clickable dropdown");
const stylesheet=fs.readFileSync(path.join(root,"styles.css"),"utf8");
assert.ok(stylesheet.includes(".faq-list details {"),"FAQ card styling must be scoped to FAQ items");
assert.ok(stylesheet.includes(".services-nav-item { position: relative; border: 0; border-radius: 0; background: transparent; }"),"Workshop Services dropdown must not inherit the white FAQ card background");
assert.ok(dropdown.indexOf("Everyday garage jobs")<dropdown.indexOf("Engine rebuild specialists"),"Dropdown should put everyday work first");
assert.ok(dropdown.includes('href="/services/"'),"Dropdown must preserve a view-all-services link");
const homeServices = homeMain.match(/<section class="section home-services">[\s\S]*?<\/section>/)?.[0] || "";
const firstEngine = homeServices.indexOf('href="/services/timing-chain-replacement/"');
for (const slug of ["servicing", "brakes", "mot-failure-repairs", "suspension-steering-repairs"]) {
  const tile = homeServices.indexOf('href="/services/'+slug+'/"');
  assert.ok(tile >= 0 && tile < firstEngine, "Homepage must feature "+slug+" before specialist engine work");
}
assert.ok(hub.indexOf("Everyday car repairs, servicing and MOT work")<hub.indexOf("All-makes and performance engine rebuilds"),"Service hub should lead with everyday repairs");
assert.ok(home.includes('href="/services/suspension-steering-repairs/"'),"Homepage must feature suspension and control arm repairs");
const services=pages.filter(p=>p.pathname.startsWith("/services/")&&p.pathname!=="/services/");
for(const service of services) {
  const link='href="'+service.pathname+'"';
  assert.ok(dropdown.includes(link),"Service missing from dropdown: "+service.pathname);
  assert.ok(home.includes(link),"Service missing from homepage: "+service.pathname);
  assert.ok(hub.includes(link),"Service missing from hub: "+service.pathname);
  for(const page of pages) assert.ok(page.text.match(/<footer\b[\s\S]*?<\/footer>/)?.[0].includes(link),"Service absent from footer: "+service.pathname);
  const main=service.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1].replace(/<[^>]*>/g," ").replace(/&[a-z#0-9]+;/gi," ");
  assert.ok(main.trim().split(/\s+/).length>=200,"Service needs useful customer-facing detail: "+service.pathname);
}
assert.equal(services.length,40);
for (const slug of ["battery-starter-alternator-repairs", "wheel-bearing-replacement", "cooling-system-repairs", "diesel-injector-repairs", "dsg-service-birmingham", "egr-valve-replacement-birmingham", "van-repairs-birmingham"]) {
  const page=services.find(service=>service.pathname==="/services/"+slug+"/");
  assert.ok(page,"Missing confirmed service "+slug);
  const inbound=services.filter(service=>service!==page&&service.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1].includes('href="'+page.pathname+'"'));
  assert.ok(inbound.length>0,"Service needs a contextual link from an existing repair page: "+slug);
  if (slug === "dsg-service-birmingham") {
    const main = page.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.doesNotMatch(main, /\bwarrant(?:y|ies)\b/i, "DSG service must have no warranty copy");
    assert.ok(inbound.some(service => service.pathname === "/services/gearbox-repairs/"), "Gearbox repairs must link to the DSG service");
    assert.match(page.text, /<p class="hero-offer">6-speed wet-clutch DSG service £279 ·/, "Expected fixed DSG service price in the hero");
    assert.equal([...page.text.matchAll(/<option value="gearbox" selected>DSG gearbox service<\/option>/g)].length, 2, "Both DSG quote forms must label the existing gearbox category as a DSG service");
    assert.ok(homeServices.includes('href="'+page.pathname+'"'), "Homepage service list must include DSG servicing");
    assert.ok(pricingMain.includes('<a href="'+page.pathname+'">DSG gearbox service (6-speed wet-clutch)</a></th><td>£279</td>'), "Expected fixed DSG service price on the pricing page");
  } else if (slug === "egr-valve-replacement-birmingham") {
    const main = page.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(/class="service-price-note"/.test(page.text), "Expected labour-rate price note: " + slug);
    assert.doesNotMatch(main, /DPF\s+clean|carbon\s+clean/i, "EGR page must not advertise DPF or carbon cleaning");
  } else if (slug === "van-repairs-birmingham") {
    const main = page.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(/class="service-price-note"/.test(page.text), "Expected labour-rate price note: " + slug);
    assert.doesNotMatch(main, /DPF\s+clean|wheel\s+alignment|bodywork|PureTech/i, "Van repairs page must obey hard exclusions");
  } else if (slug === "diesel-injector-repairs") {
    assert.ok(!/class="service-price-note"/.test(page.text),"No unconfirmed separate service price: "+slug);
  } else {
    assert.ok(/class="service-price-note"/.test(page.text),"Expected approved labour-only starting price note: "+slug);
  }
}
assert.ok(services.find(service=>service.pathname==="/services/suspension-steering-repairs/").text.includes("Shock absorbers and coil springs"),"Suspension page must cover confirmed shocks and springs work");
const { reviews }=require("../content/reviews.json");
assert.equal(reviews.length,5);
const everydayReviewPaths = new Set(Object.entries(paidLandings)
  .filter(([, landing]) => landing.ctaHeading).map(([slug]) => "/services/"+slug+"/"));
const generalRepairReviews = reviews.filter(review => review.generalRepair);
assert.ok(generalRepairReviews.length > 0, "Keep the general repair reviews available for everyday paid pages");
for(const page of pages.filter(p=>everydayReviewPaths.has(p.pathname)||p.pathname==="/"||p.pathname==="/testimonials/"||["/services/timing-chain-replacement/","/services/vw-audi-engine-repairs-birmingham/","/services/cambelt-replacement-birmingham/"].includes(p.pathname)||(p.pathname.startsWith("/services/")&&/rebuild/.test(p.pathname)))) {
  const cards=[...page.text.matchAll(/<figure class="review-card">([\s\S]*?)<\/figure>/g)].map(m=>m[1]);
  const expected = everydayReviewPaths.has(page.pathname) ? generalRepairReviews :
    page.pathname === "/" ? [reviews[3], reviews[0], reviews[1]] : reviews;
  assert.equal(cards.length,expected.length,"Missing visible reviews on "+page.pathname);
  for (const review of expected) {
    assert.ok(cards.some(card=>card.includes('<strong>'+esc(review.author)+'</strong>')&&card.includes('<blockquote><p>'+esc(review.text)+'</p></blockquote>')),"Visible review changed on "+page.pathname+": "+review.author);
  }
}
const guides=require("../content/guides");
const advice=pages.find(p=>p.pathname==="/blog/").text;
for(const guide of guides) {
  const pathname="/blog/"+guide.slug+"/",page=pages.find(p=>p.pathname===pathname),link='href="'+pathname+'"';
  assert.ok(page,"Missing guide "+pathname);
  assert.ok(advice.includes(link),"Guide missing from repair advice hub "+pathname);
  for (const { text, pathname: source } of pages) {
    assert.ok(text.match(/<footer\b[\s\S]*?<\/footer>/)?.[0].includes(link), source+": footer missing "+pathname);
  }
  const article=[...page.text.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)].map(m=>JSON.parse(m[1])).find(s=>s["@type"]==="Article");
  assert.equal(article.headline,guide.title);assert.equal(article.mainEntityOfPage,origin+pathname);
  assert.equal(article.author.name,"Quick Solution Vehicles LTD");assert.equal(article.datePublished,guide.published);
  assert.equal(article.dateModified,guide.updated);
  assert.equal(article.image.length,3,'Provide relevant Article images in three aspect ratios');
  assert.ok(page.text.includes(photos[guide.photo].fallback),'Article image must represent visible page content');
  for(const image of article.image) {
    assert.ok(image.startsWith(origin+'/assets/workshop/'),'Article image must use a local reviewed derivative');
    assert.ok(fs.existsSync(path.join(root,image.slice(origin.length))),'Article image must exist');
  }
  assert.ok(page.text.includes('property="og:type" content="article"'));
  assert.ok(page.text.includes('datetime="'+guide.published+'"'),"Missing visible publication date");
}
assert.equal(fs.readFileSync(path.join(root,"robots.txt"),"utf8"),"User-agent: *\nAllow: /\n\nSitemap: https://quickvs.com/sitemap.xml\n");
assert.ok(fs.existsSync(path.join(root,".nojekyll")));
assert.equal(Object.keys(photos).length,30,'All supplied photos classified');
for(const photo of Object.values(photos)) {
  assert.ok(pages.some(p=>p.text.includes(photo.fallback)),'Photo has no visible placement: '+photo.source);
  assert.ok(photo.variants.every(v=>v.bytes<photo.sourceBytes),'Responsive image should reduce bytes');
}
assert.ok(photos['5842'].redactions.length>=1,'X5 privacy review must be recorded');
for (const id of ['0441','0432','0423','0429','0839','5291','5318','5319','6201','6202','6203','6204','6220','0434','0438','2185','2348','2364','2137','2148','3439']) {
  const { slug, fallback, variants } = photos[id];
  assert.match(slug, /^(?!qsv-)[a-z0-9]+(?:-[a-z0-9]+)+$/, 'Use a descriptive workshop photo slug: '+id);
  assert.doesNotMatch(slug, /-\d{2}$/, 'Do not include the selection number: '+id);
  assert.equal(fallback, '/assets/workshop/'+slug+'.jpg');
  for (const { path: variantPath, width } of variants) {
    assert.ok([480, 768, 1152].includes(width), 'Unexpected workshop photo width: '+id);
    assert.equal(variantPath, '/assets/workshop/'+slug+'-'+width+'.webp');
  }
}
for (const id of ['0441','0432','0423','2185','2348','3439']) {
  assert.ok(photos[id].redactions.length>=1, 'Workshop photo privacy review must be recorded: '+id);
}
assert.ok(!walk(path.join(root,'assets')).some(f=>/IMG_|\.zip$/i.test(f)),'Private originals must stay outside public assets');

const timingLandingSlugs=["vw-audi-engine-repairs-birmingham","cambelt-replacement-birmingham"];
for(const [i,slug] of timingLandingSlugs.entries()) {
  const page=pages.find(p=>p.pathname==="/services/"+slug+"/");
  const main=page.text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const text=withoutQuoteForms(main).replace(/<[^>]*>/g," ").replace(/&[a-z#0-9]+;/gi," ").trim();
  const words=withoutQuoteForms(main)
    .replace(/<p class="hero-trust">[\s\S]*?<\/p>/g,"")
    .replace(/<div class="section quote-location">[\s\S]*?<\/div>/g,"")
    .replace(/<section class="section service-detail landing-cost"[\s\S]*?<\/section>/g,"")
    .replace(/<section class="section workshop-evidence"[\s\S]*?<\/section>/g,"")
    .replace(/<[^>]*>/g," ").replace(/&[a-z#0-9]+;/gi," ").trim().split(/\s+/).length;
  assert.ok(words>=(i===0?700:600)&&words<=(i===0?1150:1050),slug+": content length "+words);
  const prices=[...text.matchAll(/£[\d,]+/g)].map(match=>match[0]);
  assert.deepEqual(prices,i===0?[]:["£299","£399","£299","£399"],slug+": unapproved price");
  assert.ok(!/\bDSG\b|gearbox|\bEGR\b|auto.electrics/i.test(text),slug+": unrelated service");
  assert.ok(page.text.match(/<title>([^<]+)<\/title>/)[1].replaceAll("&amp;","&").length<=60,slug+": title over 60 characters");
  assert.ok(page.text.match(/name="description" content="([^"]+)"/)[1].replaceAll("&amp;","&").length<=155,slug+": description over 155 characters");
  assert.ok(main.includes("Quote by registration — WhatsApp your reg and mileage"),slug+": missing quote guidance");
  const schemas=[...page.text.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)].map(m=>JSON.parse(m[1]));
  for(const type of ["AutoRepair","Service","BreadcrumbList","FAQPage"])assert.equal(schemas.filter(v=>v["@type"]===type).length,1,slug+": expected one "+type);
  const faq=schemas.find(v=>v["@type"]==="FAQPage");
  assert.equal(faq.mainEntity.length,5,slug+": expected five FAQs");
  for(const item of faq.mainEntity)assert.ok(!/\[[^\]]+\]\(/.test(item.acceptedAnswer.text),slug+": raw markdown in FAQ schema");
  assert.ok(main.includes('href="/services/'+timingLandingSlugs[1-i]+'/"'),slug+": missing reciprocal link");
}
const chain=pages.find(p=>p.pathname==="/services/timing-chain-replacement/").text;
assert.equal((chain.match(/class="service-card chain-engine-card"/g)||[]).length,3,"Expected three timing-chain engine cards");
assert.ok(chain.includes("Does my VW/Audi have a timing chain or a cambelt?"),"Missing VW chain/cambelt FAQ");
for (const [name, price] of [
  ["VW/Audi 1.2 &amp; 1.4 TSI timing chain", "From £549"],
  ["VW/Audi 1.8 &amp; 2.0 TSI/TFSI timing chain", "From £795"],
  ["Cambelt &amp; water pump (small petrol)", "From £299"],
  ["Cambelt &amp; water pump (VW/Audi 1.6/2.0 TDI)", "From £399"],
  ["Clutch kit fitted (small cars)", "From £449"],
  ["Used engine supplied &amp; fitted", "From £1,395"]
]) {
  const row = [...pricing.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].find(match=>match[1].includes(name));
  assert.ok(row&&row[1].includes(price), "Missing approved pricing row for "+name);
}
assert.ok(pricing.includes("credited in full against any repair") && pricing.includes("free oil and filter service") && pricing.includes("£15 off"), "Missing 25 Nov pricing notes");
for(const page of pages)assert.ok(!page.text.includes('href="'+legacyPath+'"'),"Internal link still points to old belt page: "+page.pathname);

console.log("Validated "+pages.length+" HTML files, "+entries.length+" sitemap URLs, "+services.length+" service pages, metadata, schema, contact details and internal resources.");
