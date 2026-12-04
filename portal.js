// Firebase client setup for ANMOL Learning Platform.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA0jTD5StktI7AAhfAg2IHFNlOxXUA-QeY",
  authDomain: "anmol-learning-platform.firebaseapp.com",
  projectId: "anmol-learning-platform",
  storageBucket: "anmol-learning-platform.firebasestorage.app",
  messagingSenderId: "842338723061",
  appId: "1:842338723061:web:fdb23e38d38f4a1b2751bc",
  measurementId: "G-0VY7T42PR6"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const introScreen=$("introScreen"), loginScreen=document.querySelector(".welcome");
$("enterPortalBtn").addEventListener("click",()=>{introScreen.classList.add("hidden");loginScreen.classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});});
$("backIntroBtn").addEventListener("click",()=>{loginScreen.classList.add("hidden");introScreen.classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});});
const studentForm=$("studentForm"), adminForm=$("adminForm");
const authTrack=$("authTrack"), switchTabs=document.querySelector(".switch-tabs"), studentTab=$("studentTab"), adminTab=$("adminTab"), authWindow=document.querySelector(".auth-window");
function setLoginMode(mode){const admin=mode==="admin";authTrack.classList.toggle("admin-active",admin);switchTabs.classList.toggle("admin-active",admin);studentTab.classList.toggle("active",!admin);adminTab.classList.toggle("active",admin);studentTab.setAttribute("aria-selected",String(!admin));adminTab.setAttribute("aria-selected",String(admin));}
studentTab.addEventListener("click",()=>setLoginMode("student"));adminTab.addEventListener("click",()=>setLoginMode("admin"));
let swipeStartX=0;authWindow.addEventListener("touchstart",e=>{swipeStartX=e.changedTouches[0].clientX;},{passive:true});authWindow.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-swipeStartX;if(Math.abs(dx)>55)setLoginMode(dx<0?"admin":"student");},{passive:true});
function message(id,text,type=""){const el=$(id);el.textContent=text;el.className="message "+type}
function setBusy(button,busy,label){button.disabled=busy;if(busy)button.dataset.old=button.textContent;button.textContent=busy?label:(button.dataset.old||button.textContent)}
function requireConfig(){}
function showDashboard(html){$("introScreen").classList.add("hidden");loginScreen.classList.add("hidden");$("authSwitcher").classList.add("hidden");$("dashboard").classList.remove("hidden");$("dashboard").innerHTML=html;window.scrollTo({top:0,behavior:"smooth"});}
function shell(title,subtitle,body){return `<div class="dash-head"><div><div class="eyebrow">ANMOL LEARNING PLATFORM</div><h1>${title}</h1><p class="muted">${subtitle}</p></div><button class="logout" id="logoutBtn">Sign out</button></div>${body}`;}
function bindLogout(){const b=$("logoutBtn");if(b)b.onclick=()=>signOut(auth).then(()=>location.reload());}
studentForm.addEventListener("submit",async e=>{e.preventDefault();const btn=$("googleBtn");try{requireConfig();setBusy(btn,true,"Connecting Google…");const profile={name:$("studentName").value.trim(),fatherName:$("fatherName").value.trim(),mobile:$("mobile").value.trim(),className:$("studentClass").value,dob:$("dob").value};if(!profile.name||!profile.fatherName||!/^[6-9]\d{9}$/.test(profile.mobile)||!profile.className||!profile.dob)throw new Error("सभी जानकारी सही तरीके से भरें।");sessionStorage.setItem("anmolPendingProfile",JSON.stringify(profile));const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});const result=await signInWithPopup(auth,provider);const ref=doc(db,"students",result.user.uid);const old=await getDoc(ref);if(!old.exists()){await setDoc(ref,{...profile,uid:result.user.uid,email:result.user.email,photoURL:result.user.photoURL||"",status:"pending",createdAt:serverTimestamp()});}else if(old.data().status!=="approved"){await setDoc(ref,{...profile,email:result.user.email,photoURL:result.user.photoURL||""},{merge:true});}sessionStorage.removeItem("anmolPendingProfile");await routeUser(result.user);}catch(err){message("studentMessage",err.message||"Login nahi ho paya.","error");}finally{setBusy(btn,false,"");}});
adminForm.addEventListener("submit",async e=>{e.preventDefault();const btn=adminForm.querySelector("button");try{requireConfig();setBusy(btn,true,"Verifying…");const cred=await signInWithEmailAndPassword(auth,$("adminEmail").value.trim(),$("adminPassword").value);const token=await cred.user.getIdTokenResult(true);if(token.claims.admin!==true){await signOut(auth);throw new Error("Is account ko Admin permission nahi mili hai.");}await renderAdmin(cred.user);}catch(err){message("adminMessage",err.message||"Admin login failed.","error");}finally{setBusy(btn,false,"");}});
async function routeUser(user){const token=await user.getIdTokenResult(true);if(token.claims.admin===true){await renderAdmin(user);return;}const snap=await getDoc(doc(db,"students",user.uid));if(!snap.exists()){await signOut(auth);throw new Error("Student profile nahi mila. Registration dobara karein.");}const data=snap.data();if(data.status!=="approved"){showDashboard(shell("Profile under review","Aapki details Admin ko bhej di gayi hain.",`<div class="dash-card"><span class="pill">PENDING APPROVAL</span><h3>Namaste, ${escapeHtml(data.name||"Student")}!</h3><p>Admin approval milne ke baad aapke tests aur study material yahan dikhne lagenge. Is page ko baad mein dobara open karein.</p></div>`));bindLogout();return;}await renderStudent(user,data);}
async function renderStudent(user,data){const [tests,materials,notices,results]=await Promise.all([getDocs(query(collection(db,"tests"),where("status","==","published"))),getDocs(query(collection(db,"materials"),where("active","==",true))),getDocs(query(collection(db,"notices"),where("active","==",true))),getDocs(query(collection(db,"results"),where("studentId","==",user.uid),where("released","==",true)))]);const now=Date.now();const live=tests.docs.map(d=>({id:d.id,...d.data()})).filter(t=>!t.publishAt||t.publishAt.toDate().getTime()<=now).filter(t=>!t.className||t.className===data.className);const mats=materials.docs.map(d=>({id:d.id,...d.data()}));const news=notices.docs.map(d=>d.data());const scores=results.docs.map(d=>d.data());showDashboard(shell(`Welcome, ${escapeHtml(data.name)}`,`${escapeHtml(data.className)} · Student Dashboard`,`<div class="dash-grid"><div class="tile">📝<b>${live.length}</b><span>Available tests</span></div><div class="tile">📚<b>${mats.length}</b><span>Study materials</span></div><div class="tile">🏆<b>${scores.length}</b><span>Released results</span></div></div><div class="dash-card"><h3>Live Tests</h3>${live.length?live.map(t=>`<div class="item"><div><b>${escapeHtml(t.title||"Test")}</b><p>${escapeHtml(t.subject||"")} · ${Number(t.duration||0)} min</p></div><span class="pill">LIVE</span></div>`).join(""):"<p>Abhi koi test live nahi hai.</p>"}</div><div class="dash-card"><h3>Study Material</h3>${mats.length?mats.map(m=>`<div class="item"><div><b>${escapeHtml(m.title||"Study material")}</b><p>${escapeHtml(m.description||"PDF / Notes")}</p></div><button data-url="${escapeAttr(m.url||"")}">Open</button></div>`).join(""):"<p>Abhi study material upload nahi hua hai.</p>"}</div><div class="dash-card"><h3>My Results</h3>${scores.length?scores.map(r=>`<div class="item"><b>${escapeHtml(r.testTitle||"Test")}</b><strong>${Number(r.score||0)} / ${Number(r.total||0)}</strong></div>`).join(""):"<p>Admin result release karega, tab yahan score dikhega.</p>"}</div><div class="dash-card"><h3>Notices</h3>${news.length?news.map(n=>`<div class="item"><b>${escapeHtml(n.title||"Notice")}</b><span>${escapeHtml(n.body||"")}</span></div>`).join(""):"<p>Koi nayi notice nahi hai.</p>"}</div>`));bindLogout();document.querySelectorAll("[data-url]").forEach(b=>b.onclick=()=>{if(b.dataset.url)window.open(b.dataset.url,"_blank","noopener");});}
async function renderAdmin(user){
  const [students,tests,materials,notices]=await Promise.all([getDocs(collection(db,"students")),getDocs(collection(db,"tests")),getDocs(collection(db,"materials")),getDocs(collection(db,"notices"))]);
  const pending=students.docs.filter(d=>d.data().status==="pending");
  const testRows=tests.docs.map(d=>{const t=d.data();return `<article class="test-row"><div class="test-row-main"><span class="test-tag">${escapeHtml(t.status||"draft")}</span><h4>${escapeHtml(t.title||"Untitled test")}</h4><p>${escapeHtml(t.className||"All Classes")} · ${escapeHtml(t.subject||"")} · ${Number(t.questionCount||t.questions?.length||0)} MCQs · ${Number(t.duration||0)} min</p></div><strong>${Number(t.totalMarks||0)} marks</strong></article>`;}).join("");
  showDashboard(shell("Admin Control Center","Students, MCQ tests and learning resources ko ek jagah manage karein",`
    <section class="admin-welcome"><div><span class="admin-kicker">ADMIN WORKSPACE</span><h2>Good to see you back.</h2><p>Manage your coaching platform with clarity.</p></div><div class="admin-avatar">A</div></section>
    <div class="dash-grid admin-stats">
      <div class="tile"><span class="stat-icon">♙</span><b>${students.size}</b><span>Total students</span></div>
      <div class="tile"><span class="stat-icon">▤</span><b>${tests.size}</b><span>Tests created</span></div>
      <div class="tile"><span class="stat-icon">◷</span><b>${pending.length}</b><span>Pending approvals</span></div>
    </div>
    <div class="admin-layout">
      <section class="dash-card admin-main-card"><div class="section-heading"><div><span class="section-kicker">STUDENT MANAGEMENT</span><h3>Pending approvals</h3></div><span class="count-chip">${pending.length} waiting</span></div>
      ${pending.length?pending.map(d=>{const s=d.data();return `<div class="approval-row"><div class="student-avatar">${escapeHtml((s.name||"S").trim().charAt(0).toUpperCase())}</div><div class="approval-info"><b>${escapeHtml(s.name||"Student")}</b><p>${escapeHtml(s.className||"")} <span>·</span> ${escapeHtml(s.mobile||"")} <span>·</span> ${escapeHtml(s.email||"")}</p></div><button class="approve-btn" data-approve="${d.id}">Approve</button></div>`;}).join(""):`<div class="empty-state"><span>✓</span><b>All caught up</b><p>No pending student approvals.</p></div>`}
      </section>
      <section class="dash-card admin-main-card creator-card"><div class="section-heading"><div><span class="section-kicker">ASSESSMENT BUILDER</span><h3>Create an MCQ test</h3><p>Test details aur multiple-choice questions ek hi jagah banayein.</p></div><span class="creator-mark">✎</span></div>
        <form id="testForm" class="test-builder">
          <div class="builder-grid">
            <label>Test title<input id="testTitle" required maxlength="100" placeholder="e.g. Mathematics Unit Test"></label>
            <label>Class<select id="testClass" required><option value="">Select class</option><option value="">All Classes</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option><option>Class 9</option><option>Class 10</option><option>Class 11</option><option>Class 12</option></select></label>
            <label>Subject<input id="testSubject" required placeholder="e.g. Mathematics"></label>
            <label>Duration (minutes)<input id="testDuration" type="number" min="1" max="300" value="30" required></label>
            <label class="publish-field">Publish setting<select id="testPublish"><option value="draft">Save as draft</option><option value="now">Publish now</option></select></label>
          </div>
          <div class="question-toolbar"><div><h4>Questions <span id="questionCount">1</span></h4><p>Add question, four options and select the correct answer.</p></div><button type="button" class="add-question-btn" id="addQuestionBtn">＋ Add question</button></div>
          <div id="questionList" class="question-list"></div>
          <div class="builder-footer"><div><b id="totalMarksLabel">1 mark total</b><span>Each question is worth 1 mark</span></div><button class="save-test-btn" type="submit">Save test <span>→</span></button></div>
        </form><div id="testMessage" class="message" aria-live="polite"></div>
      </section>
    </div>
    <section class="dash-card admin-main-card existing-tests"><div class="section-heading"><div><span class="section-kicker">YOUR ASSESSMENTS</span><h3>Existing tests</h3></div><span class="count-chip">${tests.size} total</span></div>${testRows||`<div class="empty-state"><span>▤</span><b>No tests created yet</b><p>Your saved MCQ tests will appear here.</p></div>`}</section>
    <section class="dash-card admin-main-card resource-summary"><div class="section-heading"><div><span class="section-kicker">LEARNING LIBRARY</span><h3>Resources overview</h3></div></div><div class="resource-counts"><div><b>${materials.size}</b><span>Study materials</span></div><div><b>${notices.size}</b><span>Notices</span></div></div><p class="resource-note">Material upload aur notice publishing controls abhi alag module mein add karne baaki hain.</p></section>
  `));
  bindLogout();
  document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent="Approving…";try{await setDoc(doc(db,"students",b.dataset.approve),{status:"approved",approvedAt:serverTimestamp(),approvedBy:user.uid},{merge:true});await renderAdmin(user);}catch(err){b.disabled=false;b.textContent="Approve";alert(err.message);}});
  const list=$("questionList");
  let questionIndex=0;
  function addQuestion(){
    const index=questionIndex++;
    const card=document.createElement("section");card.className="question-card";card.dataset.questionIndex=String(index);
    card.innerHTML=`<div class="question-card-head"><span class="question-number">Q${index+1}</span><label class="question-prompt">Question <textarea class="q-text" rows="2" required maxlength="500" placeholder="Write your question here…"></textarea></label><button type="button" class="remove-question" aria-label="Remove question" title="Remove question">×</button></div><div class="option-grid">${[0,1,2,3].map(n=>`<label class="option-field"><span>Option ${String.fromCharCode(65+n)}</span><input class="q-option" data-option="${n}" required maxlength="250" placeholder="Enter option ${String.fromCharCode(65+n)}"></label>`).join("")}</div><label class="correct-answer">Correct answer<select class="q-correct"><option value="0">Option A</option><option value="1">Option B</option><option value="2">Option C</option><option value="3">Option D</option></select></label>`;
    card.querySelector(".remove-question").onclick=()=>{if(list.children.length===1){message("testMessage","Kam se kam ek question hona zaroori hai.","error");return;}card.remove();refreshQuestionLabels();};
    list.appendChild(card);refreshQuestionLabels();card.querySelector(".q-text").focus();
  }
  function refreshQuestionLabels(){[...list.children].forEach((el,i)=>{el.querySelector(".question-number").textContent="Q"+(i+1);});$("questionCount").textContent=String(list.children.length);$("totalMarksLabel").textContent=list.children.length+" "+(list.children.length===1?"mark":"marks")+" total";}
  $("addQuestionBtn").onclick=addQuestion;addQuestion();
  $("testForm").onsubmit=async e=>{
    e.preventDefault();const btn=e.submitter||$("testForm").querySelector('[type="submit"]');
    try{
      const cards=[...list.querySelectorAll(".question-card")];
      const questions=cards.map((card,i)=>({question:card.querySelector(".q-text").value.trim(),options:[...card.querySelectorAll(".q-option")].map(x=>x.value.trim()),correctAnswer:Number(card.querySelector(".q-correct").value),marks:1,order:i+1}));
      if(!questions.length||questions.some(q=>!q.question||q.options.length!==4||q.options.some(x=>!x)))throw new Error("Har question aur uske chaaron options bharein.");
      if(questions.some(q=>new Set(q.options).size!==4))throw new Error("Ek question ke chaaron options alag-alag hone chahiye.");
      btn.disabled=true;btn.textContent="Saving…";
      const mode=$("testPublish").value;
      await setDoc(doc(collection(db,"tests")),{title:$("testTitle").value.trim(),className:$("testClass").value==="All Classes"?"":$("testClass").value,subject:$("testSubject").value.trim(),duration:Number($("testDuration").value),status:mode==="now"?"published":"draft",publishAt:mode==="now"?new Date():null,questions,questionCount:questions.length,totalMarks:questions.length,createdBy:user.uid,createdAt:serverTimestamp()});
      message("testMessage",mode==="now"?"MCQ test publish ho gaya.":"MCQ test draft ke roop mein save ho gaya.","success");
      await renderAdmin(user);
    }catch(err){message("testMessage",err.message||"Test save nahi ho paya.","error");btn.disabled=false;btn.textContent="Save test →";}
  };
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}function escapeAttr(s){return escapeHtml(s);}
onAuthStateChanged(auth,async user=>{if(user){try{await routeUser(user);}catch(e){message("studentMessage",e.message,"error");}}});
