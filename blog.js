import { site } from './data.js';
import { sortedPosts } from './posts.js';
import { esc, icon, initShell, paintIcons, observeReveals, formatDate, readingTime } from './ui.js';
import { initChristmas } from './ui.js';
const posts=sortedPosts();
const hero=document.querySelector('[data-blog-hero]');
hero.innerHTML=`<div class="wrap"><span class="eyebrow"><span class="dot"></span>Journal</span><h1>Thoughts on sport,<br/><span class="text-gradient">tech & the web.</span></h1><p>Thoughts on sport, tech and building things for the web.</p></div>`;
const list=document.querySelector('[data-blog-list]');
list.innerHTML=`<div class="wrap"><div class="blog-controls"><input class="field search" type="search" aria-label="Search articles" placeholder="Search articles…" data-search/><div class="tag-rail" role="group" aria-label="Filter articles">${['All',...new Set(posts.flatMap(p=>p.tags))].map(t=>`<button class="tag-btn ${t==='All'?'is-active':''}" type="button" data-tag="${esc(t)}" aria-pressed="${t==='All'}">${esc(t)}</button>`).join('')}</div></div><div class="cards cards-3" data-post-grid></div></div>`;
let tag='All';let query='';
function render(){
 const filtered=posts.filter(p=>(tag==='All'||p.tags.includes(tag))&&`${p.title} ${p.excerpt} ${p.tags.join(' ')}`.toLowerCase().includes(query));
 document.querySelector('[data-post-grid]').innerHTML=filtered.length?filtered.map(p=>`<a class="liquid post-card reveal" href="post.html?slug=${encodeURIComponent(p.slug)}"><div class="post-cover"><img src="${esc(p.cover_image)}" alt="${esc(p.title)}" loading="lazy"/></div><div class="post-body"><div class="post-meta"><span>${icon('calendar')}${formatDate(p.published_at)}</span><span>${readingTime(p.content)}</span></div><h2>${esc(p.title)}</h2><p class="excerpt">${esc(p.excerpt)}</p><span class="read-more">Read article ${icon('arrow-right')}</span></div></a>`).join(''):'<p class="empty">No articles found. Try another search.</p>';
 paintIcons();observeReveals();
}
document.querySelector('[data-search]').addEventListener('input',e=>{query=e.target.value.toLowerCase();render();});
document.querySelectorAll('[data-tag]').forEach(b=>b.addEventListener('click',()=>{tag=b.dataset.tag;document.querySelectorAll('[data-tag]').forEach(node=>{node.classList.toggle('is-active',node===b);node.setAttribute('aria-pressed',String(node===b));});render();}));
initShell(site);render();initChristmas();
window.addEventListener('load',()=>paintIcons());
