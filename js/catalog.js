import{loadStore,getStoreId,applyTheme,setText,setStoreHeader,formatPrice,safeImageUrl}from'./common.js';
import{getProductCategory,getProductSpecs,getCategoryLabel}from'./product-schema.js';

function makeCard(product,store,storeId){
  const article=document.createElement('article');article.className='product-card';
  const visual=document.createElement('div');visual.className='product-visual';

  const imgSrc=safeImageUrl(product.image)||'assets/product-placeholder.svg';
  const bgImg=document.createElement('img');bgImg.className='product-visual-bg';bgImg.src=imgSrc;bgImg.alt='';bgImg.setAttribute('aria-hidden','true');bgImg.loading='lazy';
  const img=document.createElement('img');img.className='product-visual-main';img.alt=product.name||`${product.brand||product.manufacturer||''} ${product.model||''}`;img.loading='lazy';img.src=imgSrc;

  const category=document.createElement('span');category.className='product-category';category.textContent=getCategoryLabel(getProductCategory(product));
  visual.append(bgImg,img,category);
  if(product.featured){const featured=document.createElement('span');featured.className='featured-label';featured.textContent='اختيار مميز';visual.append(featured)}
  const body=document.createElement('div');body.className='product-card-body';
  const brand=document.createElement('div');brand.className='product-brand';brand.textContent=[product.brand,product.manufacturer].filter(Boolean).join(' · ');
  const title=document.createElement('h3');title.textContent=product.name||[product.brand||product.manufacturer,product.model].filter(Boolean).join(' ');
  const desc=document.createElement('p');desc.textContent=product.shortDescription||'';
  const quickSpecs=document.createElement('div');quickSpecs.className='product-quick-specs';
  for(const spec of getProductSpecs(product).slice(0,2)){const item=document.createElement('span');item.textContent=`${spec.label}: ${spec.value}`;quickSpecs.append(item)}
  const meta=document.createElement('div');meta.className='product-meta';
  if(store.showPrices!==false){const price=document.createElement('span');price.className='price';price.textContent=formatPrice(product.price,store.currency);meta.append(price)}
  const link=document.createElement('a');link.className='button primary';link.textContent='عرض التفاصيل';
  const detailUrl=new URL('product.html',location.href);detailUrl.searchParams.set('store',storeId);detailUrl.searchParams.set('id',product.id);
  if(new URLSearchParams(location.search).get('preview')==='1')detailUrl.searchParams.set('preview','1');
  link.href=detailUrl.href;
  meta.append(link);body.append(brand,title,desc);if(quickSpecs.childElementCount)body.append(quickSpecs);body.append(meta);article.append(visual,body);return article;
}

function renderCatalog(data){
  if(!data||String(data.id)!==String(getStoreId()))throw new Error('Store ID mismatch');
  document.getElementById('landing-page').classList.add('hidden');
  document.getElementById('not-found-page').classList.add('hidden');
  document.getElementById('not-found-home').classList.add('hidden');
  document.getElementById('header-contact').classList.remove('hidden');
  document.getElementById('catalog-app').classList.remove('hidden');
  document.getElementById('error-state').classList.add('hidden');
  applyTheme(data.theme);setStoreHeader(data.store||{});
  const grid=document.getElementById('products-grid');grid.replaceChildren();
  const products=Array.isArray(data.products)?data.products:[];
  setText('product-count',`${products.length} منتج`);
  for(const product of products)grid.append(makeCard(product,data.store||{},data.id));
  document.getElementById('empty-state').classList.toggle('hidden',products.length>0);
  document.title=`${data.store?.name||'المتجر'} | الكتالوج`;
}

function showLanding(){
  document.getElementById('landing-page').classList.remove('hidden');
  document.getElementById('catalog-app').classList.add('hidden');
  document.getElementById('not-found-page').classList.add('hidden');
  document.getElementById('not-found-home').classList.add('hidden');
  document.getElementById('header-contact').classList.remove('hidden');
  document.title='كتالوج رقمي لمتجرك';

  const siteBrand=document.getElementById('store-brand');
  if(siteBrand){
    siteBrand.href='#landing-page';
    document.getElementById('store-name').textContent='كتالوج رقمي';
  }

  const whatsappRequestUrl='https://wa.me/213784324455?text='+encodeURIComponent('مرحباً، أرغب في طلب كتالوج لمتجري.');

  const headerContact=document.getElementById('header-contact');
  if(headerContact){
    headerContact.href=whatsappRequestUrl;
    headerContact.target='_blank';
    headerContact.rel='noopener noreferrer';
    headerContact.innerHTML='<span>اطلب كتالوجاً</span><b aria-hidden="true">↗</b>';
  }

  const nav=document.querySelector('.main-nav');
  if(nav){
    const links=nav.querySelectorAll('a');
    if(links[0]){
      links[0].href='#landing-page-top';
      links[0].textContent='الرئيسية';
    }
    if(links[1]){
      links[1].href='#how-it-works';
      links[1].textContent='كيف يعمل';
    }
    if(links[2]){
      links[2].href=whatsappRequestUrl;
      links[2].target='_blank';
      links[2].rel='noopener noreferrer';
      links[2].textContent='اطلب كتالوجاً';
    }
  }

  const portfolioUrl='';
  const portfolioLink=document.getElementById('portfolio-link');
  if(portfolioUrl){
    portfolioLink.href=portfolioUrl;
    portfolioLink.target='_blank';
    portfolioLink.rel='noopener';
  }else{
    portfolioLink.href='#portfolio';
  }

  const requestLink=document.getElementById('request-catalog-link');
  if(requestLink){
    requestLink.href=whatsappRequestUrl;
    requestLink.target='_blank';
    requestLink.rel='noopener noreferrer';
    requestLink.textContent='تواصل لطلب كتالوج';
  }
}

function showNotFound(){
  document.getElementById('landing-page').classList.add('hidden');
  document.getElementById('catalog-app').classList.add('hidden');
  document.getElementById('not-found-page').classList.remove('hidden');
  document.getElementById('not-found-home').classList.remove('hidden');
  document.getElementById('header-contact').classList.add('hidden');
  const brand=document.getElementById('store-brand');
  if(brand){
    brand.href='./';
    document.getElementById('store-name').textContent='كتالوج رقمي';
  }
  document.title='المتجر غير موجود';
}

const params=new URLSearchParams(location.search);
const rawStoreId=params.get('store');
const storeId=getStoreId();
const previewMode=params.get('preview')==='1';

if(!params.has('store')){
  showLanding();
}else if(!storeId){
  showNotFound();
}else if(previewMode&&'BroadcastChannel'in window){
  const channel=new BroadcastChannel(`electric-catalog-preview-${storeId}`);
  channel.onmessage=event=>{
    if(event.data?.type==='snapshot'){
      try{
        renderCatalog(event.data.data);
      }catch(error){
        console.error(error);
        showNotFound();
      }
    }
  };
  channel.postMessage({type:'preview-ready'});
  const previewNotice=document.getElementById('preview-notice');
  if(previewNotice)previewNotice.classList.remove('hidden');
}else{
  loadStore().then(renderCatalog).catch(error=>{
    console.error(error);
    showNotFound();
  });
}
