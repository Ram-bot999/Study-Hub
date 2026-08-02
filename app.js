const $=id=>document.getElementById(id);
let tasks=JSON.parse(localStorage.getItem('sh_tasks')||'[]');
let events=JSON.parse(localStorage.getItem('sh_events')||'[]');
let notes=JSON.parse(localStorage.getItem('sh_notes')||'[]');
let homework=JSON.parse(localStorage.getItem('sh_hw')||'[]');
let periods=JSON.parse(localStorage.getItem('sh_periods')||'null')||Array.from({length:9},(_,i)=>({n:i+1,subject:'',time:''}));
let uploads=JSON.parse(localStorage.getItem('sh_uploads')||'[]');

const titles={home:'Dashboard',calendar:'Calendar',planner:'Study Planner',notes:'Smart Notes',quiz:'Quiz',ai:'AI Assistant',school:'School',progress:'Progress'};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(b.dataset.screen).classList.add('active');document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('title').textContent=titles[b.dataset.screen]});

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function save(){localStorage.setItem('sh_tasks',JSON.stringify(tasks));localStorage.setItem('sh_events',JSON.stringify(events));localStorage.setItem('sh_notes',JSON.stringify(notes));localStorage.setItem('sh_hw',JSON.stringify(homework));localStorage.setItem('sh_periods',JSON.stringify(periods));localStorage.setItem('sh_uploads',JSON.stringify(uploads));renderAll()}

function renderTasks(){$('tasks').innerHTML=tasks.length?tasks.map((x,i)=>`<div class="item"><span>${x.done?'✅':'⬜'} ${esc(x.text)}</span><span><button onclick="doneTask(${i})">${x.done?'Undo':'Done'}</button><button onclick="deleteTask(${i})">Delete</button></span></div>`).join(''):'<p class="muted">No tasks yet.</p>'}
function addTask(){let x=prompt('Task name:');if(x){tasks.push({text:x,done:false});save()}}function doneTask(i){tasks[i].done=!tasks[i].done;save()}function deleteTask(i){tasks.splice(i,1);save()}$('addTask').onclick=addTask;

function renderEvents(){$('events').innerHTML=events.length?events.map((x,i)=>`<div class="item">📅 <b>${esc(x.title)}</b> — ${esc(x.date)} <button onclick="deleteEvent(${i})">Delete</button></div>`).join(''):'<p class="muted">No events yet.</p>'}
function addEvent(){let t=prompt('Event name:'),d=prompt('Date:');if(t){events.push({title:t,date:d||'No date'});save()}}function deleteEvent(i){events.splice(i,1);save()}$('addEvent').onclick=addEvent;

function renderNotes(){let q=($('search').value||'').toLowerCase();let a=notes.map((n,i)=>({...n,i})).filter(n=>(n.title+n.body).toLowerCase().includes(q));$('notesList').innerHTML=a.map(n=>`<div class="card"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><button onclick="deleteNote(${n.i})">Delete</button></div>`).join('')||'<p class="muted">No notes yet.</p>'}
function addNote(){let t=prompt('Note title:');if(t){notes.push({title:t,body:prompt('Note content:')||''});save()}}function deleteNote(i){notes.splice(i,1);save()}$('addNote').onclick=addNote;$('search').oninput=renderNotes;

function renderHomework(){$('homework').innerHTML=homework.length?homework.map((h,i)=>`<div class="hw"><span>📘 <b>${esc(h.subject)}</b><br><small>${esc(h.text)}</small></span><span><span class="tag">${esc(h.due)}</span><br><button onclick="deleteHomework(${i})">Delete</button></span></div>`).join(''):'<p class="muted">No homework added yet.</p>'}
function addHomework(){let s=prompt('Subject:'),t=prompt('Homework:'),d=prompt('Due date:');if(s&&t){homework.push({subject:s,text:t,due:d||'No date'});save()}}function deleteHomework(i){homework.splice(i,1);save()}$('addHomework').onclick=addHomework;

function renderPeriods(){$('periods').innerHTML=periods.map(p=>`<div class="period"><b>Period ${p.n}</b><span>${esc(p.subject)||'<span class="muted">No subject</span>'}</span><small>${esc(p.time)}</small></div>`).join('')}
function editPeriods(){periods=periods.map(p=>({n:p.n,subject:prompt('Period '+p.n+' subject:',p.subject)||'',time:prompt('Period '+p.n+' time:',p.time)||''}));save()}$('editPeriods').onclick=editPeriods;

function renderUploads(){$('uploads').innerHTML=uploads.length?uploads.map((u,i)=>`<div class="upload">📎 <b>${esc(u.name)}</b> <span class="muted">${esc(u.kind)}</span> <button onclick="deleteUpload(${i})">Remove</button></div>`).join(''):'<p class="muted">No schedules uploaded yet.</p>'}
function fileChosen(file,kind){if(!file)return;uploads.push({name:file.name,kind:kind+' • '+(file.type||'file')});save();alert(file.name+' added. The file record is saved in this browser.')}
$('uploadTimetable').onclick=()=>$('timetableFile').click();$('uploadHomework').onclick=()=>$('homeworkFile').click();
$('timetableFile').onchange=e=>fileChosen(e.target.files[0],'Timetable');$('homeworkFile').onchange=e=>fileChosen(e.target.files[0],'Homework schedule');
function deleteUpload(i){uploads.splice(i,1);save()}

const questions=[['Which planet is called the Red Planet?',['Earth','Mars','Venus','Jupiter'],1],['What is 12 × 8?',['86','96','108','112'],1],['Which gas do plants mainly use in photosynthesis?',['Oxygen','Nitrogen','Carbon dioxide','Hydrogen'],2]];
let qi=0,sc=0;
$('startQuiz').onclick=()=>{qi=0;sc=0;showQuestion()};
function showQuestion(){let q=questions[qi];$('question').textContent=q[0];$('answers').innerHTML=q[1].map((a,i)=>`<button onclick="answer(${i})">${a}</button>`).join('');$('score').textContent=`Question ${qi+1} of ${questions.length}`}
function answer(i){if(i===questions[qi][2])sc++;qi++;if(qi<questions.length)showQuestion();else{$('question').textContent='Quiz complete!';$('answers').innerHTML='';$('score').textContent=`Score: ${sc}/${questions.length}`}}

$('send').onclick=sendAI;$('aiInput').onkeydown=e=>{if(e.key==='Enter')sendAI()};function sendAI(){let x=$('aiInput').value.trim();if(!x)return;$('chat').innerHTML+=`<p class="user">${esc(x)}</p><p class="bot">StudyHub demo AI: I can help with planning, homework organization and revision. A real AI API can be connected later.</p>`;$('aiInput').value=''}
$('theme').onclick=()=>document.body.classList.toggle('dark');

function progress(){let p=tasks.length?Math.round(tasks.filter(x=>x.done).length/tasks.length*100):0;$('bigBar').style.width=p+'%';$('bigPct').textContent=p+'% complete';$('statProgress').textContent=p+'%'}
function updateHome(){$('statTasks').textContent=tasks.filter(x=>!x.done).length;$('statHW').textContent=homework.length;$('statNotes').textContent=notes.length;$('todayFocus').innerHTML=tasks.length?tasks.slice(0,3).map(x=>`<p>${x.done?'✅':'⬜'} ${esc(x.text)}</p>`).join(''):'<p class="muted">Add a task in Planner.</p>';$('upcomingHW').innerHTML=homework.length?homework.slice(0,3).map(x=>`<p>📘 ${esc(x.subject)} — ${esc(x.due)}</p>`).join(''):'<p class="muted">No homework yet.</p>';let n=periods.find(p=>p.subject);$('nextClass').innerHTML=n?`<b>${esc(n.subject)}</b><p>${esc(n.time)}</p>`:'<p class="muted">Upload or edit your timetable.</p>'}
function renderAll(){renderTasks();renderEvents();renderNotes();renderHomework();renderPeriods();renderUploads();updateHome();progress()}

$('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
function tick(){$('day').textContent=new Date().toLocaleDateString(undefined,{weekday:'long'});$('clock').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}tick();setInterval(tick,1000);
renderAll();
