/* 공연 즐겨찾기와 월별 공연기간 달력: 입력/저장 데이터는 이 브라우저에만 남습니다. */
(()=>{
'use strict';
const key='movoka-favorites-v1',$=id=>document.getElementById(id);
let saved=[];
try{const raw=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(raw))saved=raw.filter(x=>x&&/^[A-Za-z0-9_-]{1,80}$/.test(x.id)).slice(0,100)}catch{}
let month=new Date();month=new Date(month.getFullYear(),month.getMonth(),1);
const parse=s=>{const m=String(s||'').match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null};
const dateId=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const monthDays=(y,m)=>new Date(y,m+1,0).getDate();
const note=text=>{$('fav-message').textContent=text};
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{note('브라우저 저장소에 접근할 수 없어 이 탭을 닫으면 관심 공연이 유지되지 않을 수 있습니다.');return false}}
function syncCards(){document.querySelectorAll('[data-favorite-id]').forEach(b=>{const on=saved.some(x=>x.id===b.dataset.favoriteId);b.textContent=on?'★ 관심 저장됨':'☆ 관심 공연';b.setAttribute('aria-pressed',String(on))});$('fav-toggle').textContent='관심 공연 '+saved.length+'개 '+($('fav-body').hidden?'보기':'접기')}
function addOrRemove(id){if(!/^[A-Za-z0-9_-]{1,80}$/.test(id))return;const idx=saved.findIndex(x=>x.id===id);if(idx>=0){saved.splice(idx,1)}else{const all=[...(window.__rawCurrent||[]),...(window.__rawUpcoming||[])];const x=all.find(i=>String(i.mt20id)===id);if(!x){note('공연 데이터를 찾을 수 없습니다. 새로고침 후 다시 시도하세요.');return}saved.unshift({id,name:String(x.prfnm||'공연').slice(0,180),venue:String(x.fcltynm||'').slice(0,180),start:String(x.prfpdfrom||''),end:String(x.prfpdto||'')});saved=saved.slice(0,100)}persist();syncCards();renderPanel()}
function makeDayCell(label,classes){const el=document.createElement('div');el.className=classes;el.textContent=label;return el}
function renderCalendar(){const host=$('fav-calendar');host.replaceChildren();for(const wd of ['월','화','수','목','금','토','일'])host.append(makeDayCell(wd,'fav-weekday'));const year=month.getFullYear(),m=month.getMonth(),first=new Date(year,m,1),pad=(first.getDay()+6)%7,total=monthDays(year,m);
$('fav-month-label').textContent=year+'년 '+(m+1)+'월';
for(let i=0;i<pad;i++)host.append(makeDayCell('','fav-day is-empty'));
const today=dateId(new Date());
for(let d=1;d<=total;d++){const day=new Date(year,m,d),active=saved.filter(x=>{const a=parse(x.start),b=parse(x.end);return a&&b&&a<=day&&day<=b});const el=makeDayCell(String(d),'fav-day'+(active.length?' has-show':'')+(today===dateId(day)?' is-today':''));if(active.length)el.title=active.map(x=>x.name).join(', ');host.append(el)}
}
function calendarFile(item,date){const parsed=parse(date);if(!parsed)return;const yyyymmdd=d=>dateId(d).replace(/-/g,'');const next=new Date(parsed.getFullYear(),parsed.getMonth(),parsed.getDate()+1);
const sanitize=s=>String(s||'').replace(/[\\;,]/g,x=>'\\'+x).replace(/\r?\n/g,'\\n');
const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MOVOKA//Favorites//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+item.id+'-'+yyyymmdd(parsed)+'@movoka.tcflick.com','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+yyyymmdd(parsed),'DTEND;VALUE=DATE:'+yyyymmdd(next),'SUMMARY:'+sanitize(item.name)+' 관람 예정','DESCRIPTION:'+sanitize('공연장: '+item.venue+' / 공연기간: '+item.start+' ~ '+item.end+' / 실제 관람 날짜·회차·시간은 예매처에서 확인 필요'),'URL:https://movoka.tcflick.com/performance/'+encodeURIComponent(item.id),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
const blob=new Blob([txt],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='MOVOKA-'+item.id+'-'+date+'.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderPanel(){renderCalendar();const host=$('fav-list');host.replaceChildren();if(!saved.length){const empty=document.createElement('p');empty.textContent='아직 저장한 관심 공연이 없습니다. 공연 카드에서 ☆ 관심 공연을 눌러 저장해 보세요.';host.append(empty);return}
for(const item of saved){
const row=document.createElement('div');row.className='fav-entry';
const info=document.createElement('div');const title=document.createElement('strong');title.textContent=item.name;const detail=document.createElement('small');detail.textContent=(item.venue?item.venue+' · ':'')+(item.start||'')+' ~ '+(item.end||'');info.append(title,detail);
const actions=document.createElement('div');actions.className='fav-entry-actions';
const start=parse(item.start),end=parse(item.end);
const label=document.createElement('label');label.textContent='관람 예정일 선택';
const date=document.createElement('input');date.type='date';date.setAttribute('aria-label',item.name+' 관람 예정일');if(start&&end&&start<=end){date.min=dateId(start);date.max=dateId(end);date.value=dateId(start)}else{date.disabled=true}
label.append(date);
const save=document.createElement('button');save.type='button';save.className='fav-ics';save.textContent='달력에 추가 (.ics)';save.disabled=date.disabled;save.addEventListener('click',()=>{const d=parse(date.value);if(!d||!start||!end||d<start||d>end){note('공연기간에 포함되는 유효한 날짜를 선택하세요.');return}calendarFile(item,date.value);note('종일 일정 파일을 만들었습니다. 공연 회차와 시간을 예매처에서 확인하세요.')});
const remove=document.createElement('button');remove.type='button';remove.className='fav-remove';remove.textContent='삭제';remove.addEventListener('click',()=>addOrRemove(item.id));
actions.append(label,save,remove);row.append(info,actions);host.append(row)
}
}
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-favorite-id]');if(!b)return;addOrRemove(b.dataset.favoriteId)});
$('fav-toggle').addEventListener('click',()=>{const panel=$('fav-body');panel.hidden=!panel.hidden;$('fav-toggle').setAttribute('aria-expanded',String(!panel.hidden));syncCards();if(!panel.hidden)renderPanel()});
$('fav-prev').addEventListener('click',()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);renderCalendar()});
$('fav-next').addEventListener('click',()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);renderCalendar()});
window.movokaFavorites={syncCards};syncCards();renderPanel();
})();