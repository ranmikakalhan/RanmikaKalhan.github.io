import { site } from './data.js';
import { postBySlug } from './posts.js';
import { esc, icon, initShell, paintIcons, formatDate, readingTime, onScroll } from './ui.js';
import { initChristmas } from './ui.js';
const slug=new URLSearchParams(location.search).get('slug');
const post=postBySlug(slug);
function inline(text){return esc(text).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');}
function prose(content){return content.split('\n\n').map(block=>{
 if(block.startsWith('- '))return `<ul>${block.split('\n').map(line=>`<li>${inline(line.replace(/^- /,''))}</li>`).join('')}</ul>`;
 if(block.startsWith('> '))return `<blockquote class="liquid">${inline(block.slice(2))}</blockquote>`;
 return `<p>${inline(block).replace(/\n/g,'<br/>')}</p>`;
}).join('');}
const mount=document.querySelector('[data-article]');
if(post){
 document.title=`${post.title} — Ranmika Kalhan`;
 for(const [selector,value] of [['meta[name="description"]',post.excerpt],['meta[property="og:title"]',post.title],['meta[property="og:description"]',post.excerpt],['meta[name="twitter:title"]',post.title],['meta[name="twitter:description"]',post.excerpt]])document.querySelector(selector)?.setAttribute('content',value);
 mount.innerHTML=`<div class="inner"><a class="back-link" href="blog.html">${icon('arrow-left')} Back to the journal</a><h1>${esc(post.title)}</h1><div class="article-meta"><span>${formatDate(post.published_at)}</span><span>${readingTime(post.content)}</span>${post.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><div class="liquid article-cover"><img src="${esc(post.cover_image)}" alt="${esc(post.title)}" fetchpriority="high"/></div><div class="prose">${prose(post.content)}</div></div>`;
 const dial=document.querySelector('[data-reading-dial]');dial.innerHTML='<div class="liquid ring"><span data-reading-percent>0%</span></div>';
 onScroll(()=>{const rect=mount.getBoundingClientRect();const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-innerHeight)));dial.classList.toggle('is-visible',scrollY>120);dial.querySelector('span').textContent=`${Math.round(progress*100)}%`;});
}else mount.innerHTML='<div class="inner"><h1>Article not found</h1><p class="muted mt-4">This article does not exist.</p><a class="btn btn-primary mt-6" href="blog.html"><span class="btn-inner">Back to the journal</span></a></div>';
initShell(site);paintIcons();initChristmas();
window.addEventListener('load',()=>paintIcons());
