// Firebase client setup for ANVPS LEARNING PLATFORM.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js";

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
const storage = getStorage(app);
const $ = id => document.getElementById(id);
const yearEl=$("year"); if(yearEl) yearEl.textContent = new Date().getFullYear();
const loginScreen=document.querySelector(".welcome");
if(loginScreen)loginScreen.classList.add("hidden");
const studentForm=$("studentForm"), adminForm=$("adminForm");
const authTrack=$("authTrack"), switchTabs=document.querySelector(".switch-tabs"), studentTab=$("studentTab"), adminTab=$("adminTab"), authWindow=document.querySelector(".auth-window");
let activeLoginMode="student";
function setLoginMode(mode){activeLoginMode=mode==="admin"?"admin":"student";const admin=activeLoginMode==="admin";authTrack?.classList.toggle("admin-active",admin);switchTabs?.classList.toggle("admin-active",admin);studentTab?.classList.toggle("active",!admin);adminTab?.classList.toggle("active",admin);studentTab?.setAttribute("aria-selected",String(!admin));adminTab?.setAttribute("aria-selected",String(admin));}
studentTab?.addEventListener("click",()=>setLoginMode("student"));
adminTab?.addEventListener("click",()=>setLoginMode("admin"));
switchTabs?.addEventListener("click",event=>{const tab=event.target.closest("#studentTab, #adminTab");if(tab)setLoginMode(tab.id==="adminTab"?"admin":"student");});
setLoginMode("student");
function message(id,text,type=""){const el=$(id);el.textContent=text;el.className="message "+type}
function setBusy(button,busy,label){button.disabled=busy;if(busy)button.dataset.old=button.textContent;button.textContent=busy?label:(button.dataset.old||button.textContent)}
function requireConfig(){}
function showDashboard(html){const intro=$("introScreen");if(intro)intro.classList.add("hidden");if(loginScreen)loginScreen.classList.add("hidden");const switcher=$("authSwitcher");if(switcher)switcher.classList.add("hidden");const dashboard=$("dashboard");if(dashboard){dashboard.classList.remove("hidden");dashboard.innerHTML=html;}window.scrollTo({top:0,behavior:"smooth"});}
function shell(title,subtitle,body){return `<div class="dash-head"><div><div class="eyebrow">ANVPS LEARNING PLATFORM</div><h1>${title}</h1></div><button class="logout" id="logoutBtn">Sign out</button></div>${body}`;}

function mountPageNavigation(items,initial="Overview"){
 const root=$("dashboard"),pages=document.createElement("div"),menu=document.createElement("div");
 pages.className="app-pages";menu.className="portal-dashboard-menu";
 const homeItems=items.find(x=>x.name==="Overview");
 if(homeItems)(homeItems.nodes||[]).forEach(n=>{if(n&&n.parentNode)n.remove();});
 root.querySelectorAll(":scope > .dash-grid, :scope > .admin-welcome, :scope > .admin-stats").forEach(n=>n.remove());
 items.filter(item=>item.name!=="Overview").forEach(item=>{
  const page=document.createElement("section");page.className="app-page";page.dataset.page=item.name;
  const head=document.createElement("div");head.className="app-page-heading";
  head.innerHTML='<div class="page-heading-top"><button type="button" class="page-back">Dashboard</button><span>ADMIN WORKSPACE</span></div><h2>'+escapeHtml(item.name)+'</h2>';
  page.appendChild(head);
  (item.nodes||[]).filter(Boolean).forEach(node=>page.appendChild(node));
  pages.appendChild(page);
  const b=document.createElement("button");b.type="button";b.className="portal-menu-button";b.dataset.pageTarget=item.name;
  const icon=document.createElement("span");icon.className="portal-menu-icon";
  const iconKey=String(item.name||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const iconSvg={
    students:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    tests:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3.5h6M8 11h8M8 15h5"/><path d="m14 17 1.5 1.5L19 15"/>',
    testcreator:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8"/><path d="M14 2v6h6M14 2l6 6"/><path d="M8 13h5M8 17h3"/><path d="m16 17 2 2 4-4"/>',
    notices:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    whatsapp:'<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5Z"/><path d="M8.5 9.2c.5 2.2 2.1 3.8 4.3 4.4l1.4-1.2 2 1c-.2 1.5-1.2 2.4-2.7 2.4-3.3-.5-5.7-2.9-6.2-6.2 0-1.2.8-2.1 2-2.3l1 2-1.8 1.9"/>',
    results:'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6" rx="1"/><rect x="12" y="8" width="3" height="10" rx="1"/><rect x="17" y="5" width="3" height="13" rx="1"/>',
    library:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
    study:'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13"/><path d="M3 18a3 3 0 0 1 3-3h2a4 4 0 0 1 4 4 4 4 0 0 1 4-4h2a3 3 0 0 1 3 3"/>',
    performance:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/>',
    profile:'<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    livecamera:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
    videos:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="m3 8 2-5 5 2 4-2 5 2 2 3"/><path d="m10 12 5 3-5 3z" fill="currentColor" stroke="none"/>',
    default:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'
  };
  let iconName="default";
  if(iconKey.includes("live"))iconName="livecamera";
  else if(iconKey.includes("student"))iconName="students";
  else if(iconKey.includes("test creator")||iconKey.includes("create test"))iconName="testcreator";
  else if(iconKey.includes("test"))iconName="tests";
  else if(iconKey.includes("notice"))iconName="notices";
  else if(iconKey.includes("whatsapp")||iconKey.includes("message"))iconName="whatsapp";
  else if(iconKey.includes("result"))iconName="results";
  else if(iconKey.includes("leaderboard")||iconKey.includes("performance"))iconName="performance";
  else if(iconKey.includes("material")||iconKey.includes("study"))iconName="study";
  else if(iconKey.includes("library"))iconName="library";
  else if(iconKey.includes("video")||iconKey.includes("reel"))iconName="videos";
  else if(iconKey.includes("profile")||iconKey.includes("account"))iconName="profile";
  icon.innerHTML='<svg class="real-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+iconSvg[iconName]+'</svg>';
  const label=document.createElement("span");label.className="portal-menu-label";label.textContent=item.label||item.name;
  b.append(icon,label);b.onclick=()=>activate(item.name);menu.appendChild(b);

  head.querySelector(".page-back").onclick=showHome;
 });
 const home=document.createElement("section");home.className="portal-home-screen";
 const homeTitle=document.createElement("div");homeTitle.className="portal-home-title";homeTitle.innerHTML='<span>ANVPS LEARNING PLATFORM</span><h2>Dashboard</h2>';
 home.append(homeTitle,menu);root.append(home,pages);
 function showHome(){home.hidden=false;pages.hidden=true;pages.querySelectorAll(".app-page").forEach(p=>p.classList.remove("active"));}
 function activate(name){home.hidden=true;pages.hidden=false;pages.querySelectorAll(".app-page").forEach(p=>p.classList.toggle("active",p.dataset.page===name));}
 showHome();
}

function bindLogout(){const b=$("logoutBtn");if(b)b.onclick=()=>signOut(auth).then(()=>location.reload());}

async function renderAdmin(user){
  const [students,tests,materials,videos,notices,attempts,homeSlides,liveSnap,questionSnap]=await Promise.all([getDocs(collection(db,"students")),getDocs(collection(db,"tests")),getDocs(collection(db,"materials")),getDocs(collection(db,"videos")),getDocs(collection(db,"notices")),getDocs(collection(db,"attempts")),getDocs(collection(db,"homeSlides")),getDoc(doc(db,"liveClasses","current")),getDocs(query(collection(db,"liveQuestions"),orderBy("createdAt","desc")))]);
  const pending=students.docs.filter(d=>d.data().status==="pending");
  const approved=students.docs.filter(d=>d.data().status==="approved");
  const testRows=tests.docs.map(d=>{const t=d.data(),hasAttempts=attempts.docs.some(a=>a.data().testId===d.id);return `<article class="test-row"><div class="test-row-main"><span class="test-tag">${escapeHtml(t.status||"draft")}</span><h4>${escapeHtml(t.title||"Untitled test")}</h4><p>${escapeHtml(t.className||"All Classes")} · ${escapeHtml(t.subject||"")} · ${Number(t.questionCount||t.questions?.length||0)} MCQs · ${Number(t.duration||0)} min</p><div class="item-actions"><button type="button" data-edit-test="${d.id}" ${hasAttempts?"disabled":""}>Edit</button><button type="button" data-delete-test="${d.id}">Delete</button></div></div><strong>${Number(t.totalMarks||0)} marks</strong></article>`;}).join("");
  showDashboard(shell("Admin Control Center","Students, MCQ tests and learning resources ko ek jagah manage karein",`
    <section class="admin-welcome"><div><span class="admin-kicker">ADMIN WORKSPACE</span><h2>Good to see you back.</h2><p>Manage your coaching platform with clarity.</p></div><div class="admin-avatar">A</div></section>
    <div class="dash-grid admin-stats">
      <div class="tile"><span class="stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg></span><b>${students.size}</b><span>Total students</span></div>
      <div class="tile"><span class="stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><b>${tests.size}</b><span>Tests created</span></div>
      <div class="tile"><span class="stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></span><b>${approved.length}</b><span>Approved students</span></div>
    </div>
    <div class="admin-layout">
      <section class="dash-card admin-main-card"><div class="section-heading"><div><span class="section-kicker">STUDENT MANAGEMENT</span><h3>Pending approvals</h3></div><span class="count-chip">${pending.length} waiting</span></div>
      ${pending.length?pending.map(d=>{const s=d.data();return `<div class="approval-row"><div class="student-avatar">${escapeHtml((s.name||"S").trim().charAt(0).toUpperCase())}</div><div class="approval-info"><b>${escapeHtml(s.name||"Student")}</b><p>${escapeHtml(s.className||"")} <span>·</span> ${escapeHtml(s.mobile||"")} <span>·</span> ${escapeHtml(s.email||"")}</p></div><button class="approve-btn" data-approve="${d.id}">Approve</button></div>`;}).join(""):`<div class="empty-state"><span>✓</span><b>All caught up</b><p>No pending student approvals.</p></div>`}
      </section>
      <section class="dash-card admin-main-card creator-card"><div class="section-heading"><div><span class="section-kicker">ASSESSMENT BUILDER</span><h3>Create an MCQ test</h3><p>Test details aur multiple-choice questions ek hi jagah banayein.</p></div><span class="creator-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></span></div>
        <form id="testForm" class="test-builder">
          <div class="builder-grid">
            <label>Test title<input id="testTitle" required maxlength="100" placeholder="e.g. Mathematics Unit Test"></label>
            <label>Class<select id="testClass" required><option value="">Select class</option><option value="All Classes">All Classes</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label>
            <label>Subject<input id="testSubject" required placeholder="e.g. Mathematics"></label>
            <label>Duration (minutes)<input id="testDuration" type="number" min="1" max="30" value="30" required></label>
            <label>Live start time<input id="testLiveFrom" type="datetime-local"></label>
            <label>Live end time<input id="testLiveUntil" type="datetime-local"></label>
            <label class="publish-field">Publish setting<select id="testPublish"><option value="draft">Save as draft</option><option value="now">Publish now</option></select></label>
          </div>
          <div class="question-toolbar"><div><h4>Questions <span id="questionCount">1</span></h4><p>Add question, four options and select the correct answer.</p></div><button type="button" class="add-question-btn" id="addQuestionBtn">＋ Add question</button></div>
          <div id="questionList" class="question-list"></div>
          <div class="builder-footer"><div><b id="totalMarksLabel">1 mark total</b><span>Each question is worth 1 mark</span></div><button class="save-test-btn" type="submit">Save test <span></span></button></div>
        </form><div id="testMessage" class="message" aria-live="polite"></div>
      </section>
    </div>
    <section class="dash-card admin-main-card admin-slide-manager"><div class="section-heading"><div><span class="section-kicker">HOMEPAGE DESIGN</span><h3>Home Page Slides</h3><p>Mobile Gallery se image select karein. Slides automatically rotate hongi.</p></div><span class="count-chip">${homeSlides.size} slides</span></div><form id="homeSlideForm" class="test-builder"><div class="builder-grid"><label>Slide title<input id="homeSlideTitle" maxlength="100" placeholder="e.g. Welcome to ANVPS"></label><label>Subtitle<input id="homeSlideSubtitle" maxlength="180" placeholder="Short supporting line"></label><label class="publish-field">Gallery se image select karein<input id="homeSlideFile" type="file" accept="image/*"><small>JPG, PNG ya WebP. Maximum 5 MB.</small></label><label>Google Drive image link paste karein<input id="homeSlideImage" type="url" placeholder="https://drive.google.com/file/d/..." ><small>Drive me General access: Anyone with the link → Viewer rakhein.</small></label><label>Button text (optional)<input id="homeSlideButton" maxlength="35" placeholder="Explore Learning Portal"></label><label>Button link (optional)<input id="homeSlideLink" placeholder="portal.html ya https://..."></label><label>Display order<input id="homeSlideOrder" type="number" min="0" value="${homeSlides.size}"></label></div><button class="save-test-btn" type="submit">＋ Add Home Page Slide</button><div id="homeSlideMessage" class="message"></div></form><div class="section-heading"><h3>Manage slides</h3></div>${homeSlides.docs.map((d,i)=>{const x=d.data();return '<div class="item home-slide-admin-row"><img class="slide-preview" src="'+escapeAttr(x.imageUrl||"")+'" alt="Slide preview" loading="lazy"><div class="home-slide-admin-info"><b>'+escapeHtml(x.title||"Homepage slide")+'</b><p>Order: '+Number(x.order||0)+' · '+(x.active?"Published":"Hidden")+'</p><label class="slide-replace-label">Replace image <input type="file" accept="image/*" data-replace-home-slide="'+d.id+'"></label></div><div class="item-actions"><button type="button" data-edit-home-slide="'+d.id+'">Edit</button><button type="button" data-move-home-slide="'+d.id+'" data-direction="up" '+(i===0?"disabled":"")+'>↑</button><button type="button" data-move-home-slide="'+d.id+'" data-direction="down" '+(i===homeSlides.size-1?"disabled":"")+'>↓</button><button type="button" data-toggle-home-slide="'+d.id+'">'+(x.active?"Hide":"Publish")+'</button><button type="button" data-delete-home-slide="'+d.id+'">Delete</button></div></div>';}).join("")||'<p>Abhi koi custom slide add nahi hui. Default banner dikhega.</p>'}</section><section class="dash-card admin-main-card"><div class="section-heading"><div><span class="section-kicker">NOTICE BOARD</span></span>NOTICE BOARD</span><h3>Publish a notice</h3><p>Notice sabhi students ya selected class ko dikhai degi.</p></div></div><form id="adminNoticeForm" class="test-builder"><div class="builder-grid"><label>Notice title<input id="adminNoticeTitle" required maxlength="100" placeholder="Notice heading"></label><label>Send to<select id="adminNoticeClass"><option value="all">All approved students</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label class="publish-field">Message<textarea id="adminNoticeBody" required rows="4" maxlength="1500" placeholder="Notice details"></textarea></label></div><button class="save-test-btn" type="submit">Publish notice</button></form><div id="adminNoticeMessage" class="message"></div><div class="section-heading"><h3>Existing notices</h3></div>${notices.docs.map(d=>{const n=d.data();return `<div class="item"><div><b>${escapeHtml(n.title||"Notice")}</b><p>${escapeHtml(n.targetClass||"all")} · ${escapeHtml(n.body||"")}</p></div><div class="item-actions"><button type="button" data-edit-notice="${d.id}">Edit</button><button type="button" data-delete-notice="${d.id}">Delete</button></div></div>`;}).join("")||"<p>No notices yet.</p>"}</section><section class="dash-card admin-main-card"><div class="section-heading"><div><span class="section-kicker">WHATSAPP CENTER</span><h3>Student notifications</h3><p>Manual WhatsApp opens a prepared message. Automatic sending requires Meta WhatsApp Business API.</p></div></div><div class="whatsapp-config-note">Bulk manual mode: select a class or individual students, prepare one message, then open each selected WhatsApp chat from the queue. Press Send in WhatsApp for each student. No automatic sending or API payment is used.</div><form id="waComposer" class="test-builder"><div class="builder-grid"><label>Send to<select id="waTargetClass"><option value="all">All approved students</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label>Message type<select id="waTemplate"><option value="custom">Custom message</option><option value="test">Test is live</option><option value="notice">Notice published</option></select></label><label class="publish-field">WhatsApp message<textarea id="waMessage" rows="4" maxlength="1500" required placeholder="Write the message to send"></textarea></label></div><button class="save-test-btn" type="submit">Prepare WhatsApp messages</button></form><div id="waRecipients" class="wa-recipients"><p>Select a class and prepare messages to see recipients.</p></div></section><section class="dash-card admin-main-card wa-group-card"><div class="section-heading"><div><span class="section-kicker">WHATSAPP GROUP CENTER</span><h3>Students Group Message</h3><p>Ek hi message poore WhatsApp group mein bhejne ke liye.</p></div></div><div class="wa-group-note">Message copy hoga aur aapka WhatsApp group khulega. Group mein message paste karke sirf ek baar Send dabana hoga. Website kisi group mein khud message send nahi karti.</div><form id="waGroupComposer" class="test-builder"><div class="builder-grid"><label class="publish-field">WhatsApp group invite link<input id="waGroupLink" type="url" inputmode="url" placeholder="https://chat.whatsapp.com/..." required></label><label>Message type<select id="waGroupTemplate"><option value="custom">Custom message</option><option value="test">Test is live</option><option value="notice">Notice published</option><option value="fee">Fee reminder</option></select></label><label class="publish-field">Group message<textarea id="waGroupMessage" rows="5" maxlength="2000" required placeholder="Yahan group ke liye message likhein..."></textarea></label></div><div class="wa-group-actions"><button type="button" id="waGroupCopy" class="wa-group-copy">Copy Message</button><button type="submit" class="wa-group-open">Copy & Open WhatsApp Group</button></div><p id="waGroupStatus" class="wa-group-status" aria-live="polite">Group invite link ek baar save kar dein. Agli baar browser mein yaad rahega.</p></form></section><section class="dash-card admin-main-card"><div class="section-heading"><div><span class="section-kicker">TEST SUBMISSIONS</span><h3>Grade & release results</h3><p>Answer Key se marks calculate karke result release karein.</p></div><span class="count-chip">${attempts.size} submissions</span></div>${attempts.docs.map(d=>{const a=d.data();return `<div class="item"><div><b>${escapeHtml(a.studentName||"Student")} · ${escapeHtml(a.testTitle||"Test")}</b><p>${escapeHtml(a.className||"")} · ${escapeHtml(a.status||"submitted")}</p></div><button data-grade-attempt="${d.id}">Grade & release</button></div>`;}).join("")||"<p>No submissions yet.</p>"}</section><section class="dash-card admin-main-card existing-tests"><div class="section-heading"><div><span class="section-kicker">YOUR ASSESSMENTS</span><h3>Existing tests</h3></div><span class="count-chip">${tests.size} total</span></div>${testRows||`<div class="empty-state"><span>▤</span><b>No tests created yet</b><p>Your saved MCQ tests will appear here.</p></div>`}</section>
    <section class="dash-card admin-main-card resource-summary"><div class="section-heading"><div><span class="section-kicker">LEARNING LIBRARY</span><h3>Upload study material</h3></div></div><form id="materialForm" class="test-builder"><div class="builder-grid"><label>Material title<input id="materialTitle" required maxlength="100"></label><label>Class<select id="materialClass"><option value="all">All Classes</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label>Subject<input id="materialSubject" required maxlength="60"></label><label class="publish-field">Google Drive share link<input id="materialUrl" type="url" required placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"></label><label class="publish-field">Description<textarea id="materialDescription" rows="3" maxlength="500"></textarea></label></div><button class="save-test-btn" type="submit">Publish material</button><div id="materialMessage" class="message"></div></form><div class="resource-counts"><div><b>${materials.size}</b><span>Study materials</span></div><div><b>${notices.size}</b><span>Notices</span></div></div><div class="section-heading"><h3>Uploaded materials</h3></div>${materials.docs.map(d=>{const m=d.data();return `<div class="item"><div><b>${escapeHtml(m.title||"Material")}</b><p>${escapeHtml(m.targetClass||"all")} · ${escapeHtml(m.subject||"")}</p></div><div class="item-actions"><button type="button" data-open-material="${d.id}">Open PDF</button><button type="button" data-edit-material="${d.id}">Edit</button><button type="button" data-delete-material="${d.id}">Remove</button></div></div>`;}).join("")||"<p>No materials published yet.</p>"}</section><section class="dash-card admin-main-card video-manager"><div class="section-heading"><div><span class="section-kicker">VIDEO LIBRARY</span><h3>Video Management</h3><p>Google Drive video link add karein. Student ke OPEN button se video seedha Google Drive mein khulegi. Students ko apni class ke videos hi dikhenge.</p></div><span class="count-chip">${videos.size} total</span></div><form id="videoForm" class="test-builder"><div class="builder-grid"><label>Video title<input id="videoTitle" required maxlength="100" placeholder="Video title"></label><label>Class<select id="videoClass"><option value="all">All Classes</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label><label>Subject<select id="videoSubject" required><option value="">Select subject</option><option>Maths</option><option>Science</option><option>English</option><option>Hindi</option><option>Social Science</option><option>Sanskrit</option><option>Computer</option><option>EVS</option><option>General Knowledge</option></select></label><label>Topic / Chapter<input id="videoTopic" required maxlength="100" placeholder="e.g. Fractions, Chapter 2"></label><label class="publish-field">Google Drive video link<input id="videoUrl" type="url" required placeholder="https://drive.google.com/file/d/FILE_ID/view"><small>Google Drive mein video ka Share link paste karein. General access ko Anyone with the link par set karein.</small></label><label class="publish-field">Description<textarea id="videoDescription" rows="3" maxlength="500"></textarea></label></div><button class="save-test-btn" type="submit">Publish video</button><div id="videoMessage" class="message"></div></form><div class="section-heading"><h3>Uploaded videos</h3></div>${videos.docs.map(d=>{const v=d.data();return '<div class="item"><div><b>'+escapeHtml(v.title||"Video")+'</b><p>'+escapeHtml(v.targetClass||"all")+' · '+escapeHtml(v.subject||"")+' · '+(v.active?"Published":"Unpublished")+'</p></div><div class="item-actions"><button type="button" data-edit-video="'+d.id+'">Edit</button><button type="button" data-toggle-video="'+d.id+'">'+(v.active?"Unpublish":"Publish")+'</button><button type="button" data-delete-video="'+d.id+'">Delete</button></div></div>';}).join("")||'<p>Abhi koi video add nahi hua hai.</p>'}</section>
  `));
  const adminRoot=$("dashboard"),adminLayout=adminRoot.querySelector(".admin-layout"),parts=adminLayout?[...adminLayout.children]:[];
  const overview=[adminRoot.querySelector(".admin-welcome"),adminRoot.querySelector(".admin-stats")].filter(Boolean);
  const approval=parts[0]?[parts[0]]:[],creator=parts[1]?[parts[1]]:[];
  const createStudentCard=document.createElement("section");
  createStudentCard.className="dash-card admin-main-card";
  createStudentCard.innerHTML=`
   <div class="section-heading"><div><span class="section-kicker">STUDENT MANAGEMENT</span><h3>Create Student Account</h3><p>Yahin se student ka email aur password banayein. Credentials student ko de sakte hain.</p></div></div>
   <form id="createStudentForm" class="test-builder">
    <div class="builder-grid">
     <label>Student name<input id="newStudentName" required maxlength="80" placeholder="Student ka poora naam"></label>
     <label>Class<select id="newStudentClass" required><option value="">Select class</option><option>Class 1</option><option>Class 2</option><option>Class 3</option><option>Class 4</option><option>Class 5</option><option>Class 6</option><option>Class 7</option><option>Class 8</option></select></label>
     <label>Student email<input id="newStudentEmail" type="email" required maxlength="254" placeholder="student@example.com" autocomplete="off"></label>
     <label>Password<div class="password-create-row"><input id="newStudentPassword" type="text" required minlength="6" maxlength="128" placeholder="Generate ya khud likhein"><button type="button" id="generateStudentPassword">Generate</button></div></label>
    </div>
    <button class="save-test-btn" id="createStudentSubmit" type="submit">＋ Create Student Account</button>
    <div id="createStudentMessage" class="message" aria-live="polite"></div>
   </form>
   <div id="createdStudentCredentials" class="dash-card" hidden></div>`;
  adminRoot.appendChild(createStudentCard);
  const classNames=Array.from({length:8},(_,i)=>"Class "+(i+1));
  const studentsManager=document.createElement("section");
  studentsManager.className="dash-card admin-main-card";
  const classCounts=classNames.map(c=>({name:c,count:students.docs.filter(d=>(d.data().className||"")===c).length}));
  studentsManager.innerHTML='<div class="section-heading"><div><span class="section-kicker">STUDENT MANAGEMENT</span><h3>Class-wise Student Management</h3><p>Class select karke students ko edit ya delete karein.</p></div><span class="count-chip">'+approved.length+' students</span></div><div class="dash-grid student-class-grid" style="display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px;visibility:visible!important">'+classCounts.map(c=>'<button type="button" class="tile student-class-tile" style="display:block!important;min-height:88px;padding:14px;text-align:left;visibility:visible!important" data-open-student-class="'+escapeAttr(c.name)+'"><b>'+escapeHtml(c.name)+'</b><span>'+c.count+' Students</span></button>').join("")+'</div><div id="studentClassDetail" class="student-class-detail" hidden></div>';
  adminRoot.appendChild(studentsManager);
  const liveAdminCard=document.createElement("section");
  liveAdminCard.className="dash-card admin-main-card live-class-admin";
  const liveData=liveSnap.exists()?liveSnap.data():{};
  liveAdminCard.innerHTML='<div class="section-heading"><div><span class="live-camera-icon"><svg class="live-camera-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg></span><span class="section-kicker">LIVE TEACHING</span><h3>Live Class Control</h3><p>YouTube Live link yahan add karein. Students ko video ANVPS portal ke andar dikhega.</p></div><span class="count-chip">'+(liveData.active?'LIVE':'OFFLINE')+'</span></div><form id="liveClassForm" class="test-builder"><div class="builder-grid"><label>Class title<input id="liveClassTitle" maxlength="100" required placeholder="e.g. Class 8 Science Live"></label><label>Students<select id="liveClassTarget"><option value="all">All approved students</option>'+Array.from({length:8},(_,i)=>'<option>Class '+(i+1)+'</option>').join('')+'</select></label><label class="publish-field">YouTube Live URL<input id="liveClassUrl" type="url" required placeholder="https://www.youtube.com/live/..."><small>Live stream Public ya Unlisted ho aur embedding allowed ho.</small></label></div><button class="save-test-btn" type="submit">Save Live Class Details</button><button class="save-test-btn" type="button" id="liveClassToggle">'+(liveData.active?'Stop Live Class':'Start Live Class')+'</button><div id="liveClassMessage" class="message"></div></form><div class="section-heading"><div><h3>Student Questions</h3><p>Sirf Admin ko dikhte hain. Naye sawal ke liye Refresh karein.</p></div><button type="button" id="refreshLiveQuestions">Refresh</button></div><div id="liveQuestionList">'+(questionSnap.empty?'<p>Abhi koi sawal nahi aaya.</p>':questionSnap.docs.map(d=>{const q=d.data();return '<article class="item"><div><b>'+escapeHtml(q.studentName||'Student')+' · '+escapeHtml(q.className||'')+'</b><p>'+escapeHtml(q.message||'')+'</p><small>'+((q.createdAt?.toDate?q.createdAt.toDate():new Date()).toLocaleString('en-IN'))+'</small></div></article>';}).join(''))+'</div>';
  adminRoot.appendChild(liveAdminCard);
  if(liveData.title)$("liveClassTitle").value=liveData.title;
  if(liveData.targetClass)$("liveClassTarget").value=liveData.targetClass;
  if(liveData.youtubeUrl)$("liveClassUrl").value=liveData.youtubeUrl;
  liveAdminCard.querySelector("#liveClassForm").addEventListener("submit",async ev=>{ev.preventDefault();const msg=$("liveClassMessage");try{const title=$("liveClassTitle").value.trim(),youtubeUrl=$("liveClassUrl").value.trim();if(!videoEmbedUrl(youtubeUrl))throw Error("Valid YouTube Live link paste karein.");await setDoc(doc(db,"liveClasses","current"),{title,youtubeUrl,targetClass:$("liveClassTarget").value,active:liveData.active===true,updatedAt:serverTimestamp(),updatedBy:user.uid},{merge:true});msg.textContent="Live Class details save ho gayi.";msg.className="message success";}catch(err){msg.textContent=err.message;msg.className="message error";}});
  liveAdminCard.querySelector("#liveClassToggle").addEventListener("click",async()=>{const msg=$("liveClassMessage");try{const title=$("liveClassTitle").value.trim(),youtubeUrl=$("liveClassUrl").value.trim();if(!title||!videoEmbedUrl(youtubeUrl))throw Error("Pehle title aur valid YouTube Live URL save karein.");const next=!liveData.active;await setDoc(doc(db,"liveClasses","current"),{title,youtubeUrl,targetClass:$("liveClassTarget").value,active:next,updatedAt:serverTimestamp(),updatedBy:user.uid},{merge:true});msg.textContent=next?"Live Class start ho gayi.":"Live Class band kar di gayi.";msg.className="message success";await renderAdmin(user);}catch(err){msg.textContent=err.message;msg.className="message error";}});
  liveAdminCard.querySelector("#refreshLiveQuestions").addEventListener("click",()=>renderAdmin(user));
  const cards=[...adminRoot.querySelectorAll(".dash-card.admin-main-card")];
  const cardByHeading=(heading)=>cards.find(card=>card.querySelector("h3")?.textContent.trim()===heading);
  const homeSlideManager=cardByHeading("Home Page Slides"),notice=cardByHeading("Publish a notice"),whatsapp=cardByHeading("Student notifications"),groupCardNode=adminRoot.querySelector(".wa-group-card"),grading=cardByHeading("Grade & release results"),videoManager=cardByHeading("Video Management");
  const testsPage=adminRoot.querySelector(".existing-tests"),library=adminRoot.querySelector(".resource-summary");
  if(adminLayout)adminLayout.remove();
  mountPageNavigation([{name:"Overview",nodes:overview},{name:"Create Student Account",nodes:[createStudentCard]},{name:"Home Page Slides",nodes:homeSlideManager?[homeSlideManager]:[]},{name:"Students",nodes:[studentsManager]},{name:"Test Creator",nodes:creator},{name:"Notices",nodes:notice?[notice]:[]},{name:"WhatsApp",nodes:whatsapp?[whatsapp]:[]},{name:"WhatsApp Group",nodes:groupCardNode?[groupCardNode]:[]},{name:"Results",nodes:grading?[grading]:[]},{name:"Tests",nodes:testsPage?[testsPage]:[]},{name:"Library",nodes:library?[library]:[]},{name:"Videos",nodes:videoManager?[videoManager]:[]},{name:"Live Class",nodes:[liveAdminCard]}]);
  bindLogout();
  const studentsPage=studentsManager.closest(".app-page");
  studentsManager.querySelectorAll("[data-open-student-class]").forEach(tile=>tile.addEventListener("click",()=>{
    const className=tile.dataset.openStudentClass;
    const rows=students.docs.filter(d=>(d.data().className||"")===className);
    const dashboardRoot=$("dashboard");
    if(!dashboardRoot||!studentsPage)return;
    dashboardRoot.querySelectorAll(".student-class-detail-page").forEach(p=>p.remove());
    studentsPage.classList.remove("active");
    const detailPage=document.createElement("section");
    detailPage.className="app-page active student-class-detail-page";
    detailPage.style.cssText="position:fixed!important;inset:0!important;z-index:99999!important;display:block!important;visibility:visible!important;opacity:1!important;overflow-y:auto!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-height:100dvh!important;margin:0!important;padding:18px 16px 40px!important;background:#f5f6fb!important;";
    detailPage.dataset.page="class-"+className.toLowerCase().replace(/[^a-z0-9]+/g,"-");
    detailPage.innerHTML='<div class="class-detail-shell"><div class="class-detail-top"><button type="button" class="page-back" id="backToClassList">← Back to Classes</button><span>STUDENT MANAGEMENT</span></div><header class="class-detail-heading"><h2>'+escapeHtml(className)+' Students</h2><p>Class-wise student records</p></header><section class="class-detail-card"><div class="class-detail-summary"><div><span class="section-kicker">'+escapeHtml(className)+'</span><h3>Student List</h3><p>Students ke records yahan manage karein.</p></div><span class="count-chip">'+rows.length+' students</span></div><div class="class-detail-list">'+
      (rows.map(d=>{const st=d.data();return '<article class="class-student-row"><div class="class-student-info"><b>'+escapeHtml(st.name||"Student")+'</b><p>'+escapeHtml(st.email||"")+'</p><small>'+escapeHtml(st.mobile||"")+'</small></div><div class="class-student-actions"><button type="button" data-edit-student="'+d.id+'">Edit</button><button type="button" data-delete-student="'+d.id+'">Delete</button></div></article>';}).join("")||'<p class="empty-state">Is class mein abhi koi student nahi hai.</p>')+'</div></section></div>';
    const shell=detailPage.querySelector(".class-detail-shell");
    shell.style.cssText="width:100%;max-width:760px;margin:0 auto;padding:8px 0 32px;box-sizing:border-box;color:#20263a;";
    detailPage.style.cssText="position:fixed!important;inset:0!important;z-index:99999!important;display:block!important;visibility:visible!important;opacity:1!important;overflow-y:auto!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-height:100dvh!important;margin:0!important;padding:16px!important;background:#f5f6fb!important;";
    detailPage.querySelector(".class-detail-top").style.cssText="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:4px 0 22px;";
    detailPage.querySelector(".class-detail-top span").style.cssText="font-size:11px;letter-spacing:2px;font-weight:800;color:#d77855;";
    detailPage.querySelector(".class-detail-heading").style.cssText="display:block!important;margin:0 0 18px!important;padding:0!important;";
    detailPage.querySelector(".class-detail-heading h2").style.cssText="font-size:26px;line-height:1.25;margin:0 0 5px;font-weight:800;color:#20263a;";
    detailPage.querySelector(".class-detail-heading p").style.cssText="margin:0;color:#7b8291;font-size:13px;";
    detailPage.querySelector(".class-detail-card").style.cssText="display:block!important;background:#fff;border:1px solid #e9ebf1;border-radius:18px;padding:18px 16px;box-shadow:0 8px 24px #203d7409;";
    detailPage.querySelector(".class-detail-summary").style.cssText="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:0 0 14px;padding:0 0 14px;border-bottom:1px solid #edf0f5;";
    detailPage.querySelector(".class-detail-summary h3").style.cssText="font-size:19px;margin:4px 0;color:#20263a;";
    detailPage.querySelector(".class-detail-summary p").style.cssText="font-size:12px;margin:0;color:#7b8291;";
    detailPage.querySelectorAll(".class-student-row").forEach(row=>{
      row.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 0;border-bottom:1px solid #edf0f5;min-width:0;";
      const info=row.querySelector(".class-student-info");info.style.cssText="flex:1;min-width:0;overflow-wrap:anywhere;";
      const name=info.querySelector("b");name.style.cssText="display:block;font-size:14px;color:#20263a;margin:0 0 4px;";
      const email=info.querySelector("p");email.style.cssText="font-size:11px;line-height:1.45;color:#737b8b;margin:0 0 3px;overflow-wrap:anywhere;";
      const mobile=info.querySelector("small");mobile.style.cssText="font-size:11px;color:#737b8b;";
      const actions=row.querySelector(".class-student-actions");actions.style.cssText="display:flex;flex-direction:row;flex:none;gap:6px;align-items:center;";
      actions.querySelectorAll("button").forEach(btn=>btn.style.cssText="border:0;border-radius:9px;padding:9px 11px;background:#edf2ff;color:#d66e4c;font-size:12px;font-weight:700;min-height:36px;");
    });
    if(window.innerWidth<420)detailPage.querySelectorAll(".class-student-row").forEach(row=>{row.style.alignItems="flex-start";row.style.gap="8px";row.querySelector(".class-student-actions").style.gap="4px";row.querySelectorAll("button").forEach(btn=>btn.style.padding="8px 9px");});
    dashboardRoot.appendChild(detailPage);
    window.scrollTo({top:0,behavior:"instant"});
    detailPage.querySelector("#backToClassList").onclick=()=>{detailPage.remove();studentsPage.classList.add("active");window.scrollTo({top:0,behavior:"smooth"});};
    detailPage.querySelectorAll("[data-edit-student]").forEach(btn=>btn.onclick=async()=>{
      const id=btn.dataset.editStudent,d=students.docs.find(x=>x.id===id);if(!d)return;
      const st=d.data();
      const name=prompt("Student name:",st.name||"");if(name===null)return;
      const mobile=prompt("Mobile number:",st.mobile||"");if(mobile===null)return;
      const fatherName=prompt("Father / Guardian name:",st.fatherName||"");if(fatherName===null)return;
      const nextClass=prompt("Class (Class 1 to Class 8):",st.className||className);if(nextClass===null)return;
      if(!name.trim()||!classNames.includes(nextClass.trim()))return alert("Valid student name aur class enter karein.");
      try{await setDoc(doc(db,"students",id),{name:name.trim(),mobile:mobile.trim(),fatherName:fatherName.trim(),className:nextClass.trim(),updatedAt:serverTimestamp()},{merge:true});await renderAdmin(user);}
      catch(e){alert("Student update nahi hua: "+(e.message||"Error"));}
    });
    detailPage.querySelectorAll("[data-delete-student]").forEach(btn=>btn.onclick=async()=>{
      const uid=btn.dataset.deleteStudent,d=students.docs.find(x=>x.id===uid);if(!d)return;
      const st=d.data();if(!confirm("Kya "+(st.name||"is student")+" ka login account aur profile permanently delete karna hai?"))return;
      btn.disabled=true;btn.textContent="Deleting…";
      try{
        const token=await user.getIdToken(true);
        const response=await fetch("https://divine-dream-d3e5anvps-student-account-api.anmolkashyap6768.workers.dev/delete-student",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({uid})});
        const result=await response.json();
        if(!response.ok||!result.success)throw new Error(result.error||"Student delete nahi hua.");
        await renderAdmin(user);
      }catch(e){alert(e.message||"Student delete nahi hua.");btn.disabled=false;btn.textContent="Delete";}
    });
  }));
  const createStudentForm=$("createStudentForm");
  const createStudentMessage=(text,type="")=>{const el=$("createStudentMessage");if(el){el.textContent=text;el.className="message "+type;}};
  $("generateStudentPassword")?.addEventListener("click",()=>{
    const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$";
    const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);
    $("newStudentPassword").value=Array.from(bytes,b=>alphabet[b%alphabet.length]).join("");
  });
  createStudentForm?.addEventListener("submit",async e=>{
    e.preventDefault();
    const btn=$("createStudentSubmit"),credentialBox=$("createdStudentCredentials");
    const name=$("newStudentName").value.trim(),className=$("newStudentClass").value,email=$("newStudentEmail").value.trim().toLowerCase(),password=$("newStudentPassword").value;
    if(!name||!className||!email||password.length<6){createStudentMessage("Sabhi details bharein. Password kam se kam 6 characters ka hona chahiye.","error");return;}
    btn.disabled=true;btn.textContent="Creating account…";createStudentMessage("Student account banaya ja raha hai…");
    if(credentialBox){credentialBox.hidden=true;credentialBox.innerHTML="";}
    try{
      const idToken=await user.getIdToken(true);
      const response=await fetch("https://divine-dream-d3e5anvps-student-account-api.anmolkashyap6768.workers.dev/create-student",{
        method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+idToken},
        body:JSON.stringify({name,className,email,password})
      });
      const result=await response.json();
      if(!response.ok||!result.success)throw new Error(result.error||"Account create nahi ho paya.");
      createStudentMessage("Student account successfully create ho gaya. Credentials neeche diye gaye hain.","success");
      if(credentialBox){
        credentialBox.hidden=false;
        credentialBox.innerHTML='<h3>Student Login Credentials</h3><p><b>Name:</b> '+escapeHtml(name)+'</p><p><b>Class:</b> '+escapeHtml(className)+'</p><p><b>Email:</b> '+escapeHtml(email)+'</p><p><b>Password:</b> <strong id="createdStudentPassword"></strong></p><p class="resource-note">Is password ko student ko surakshit tareeke se dein. Dobara yahan display nahi hoga.</p><button type="button" id="copyStudentCredentials" class="save-test-btn">Copy Login Details</button>';
        $("createdStudentPassword").textContent=password;
        $("copyStudentCredentials").onclick=()=>navigator.clipboard?.writeText("ANVPS LEARNING PLATFORM Login\nName: "+name+"\nClass: "+className+"\nEmail: "+email+"\nPassword: "+password).then(()=>createStudentMessage("Login details copied.","success")).catch(()=>createStudentMessage("Copy nahi hua. Details manually copy karein.","error"));
      }
      createStudentForm.reset();
    }catch(err){createStudentMessage(err?.message||"Account create nahi ho paya.","error");}
    finally{btn.disabled=false;btn.textContent="＋ Create Student Account";}
  });
  const homeSlideForm=$("homeSlideForm");
  const slideMessage=(message,type="")=>{const el=$("homeSlideMessage");if(el){el.textContent=message;el.className="message "+type;}};
  const uploadSlideImage=async(file)=>{
    if(!file||!file.type.startsWith("image/"))throw Error("Image file select karein.");
    if(file.size>5*1024*1024)throw Error("Image 5 MB se chhoti honi chahiye.");
    const clean=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path="home-slides/"+user.uid+"/"+Date.now()+"-"+clean,target=storageRef(storage,path);
    await uploadBytes(target,file,{contentType:file.type});return {imageUrl:await getDownloadURL(target),storagePath:path};
  };
  if(homeSlideForm)homeSlideForm.onsubmit=async ev=>{
    ev.preventDefault();const btn=homeSlideForm.querySelector('[type="submit"]');
    try{const file=$("homeSlideFile").files[0],url=$("homeSlideImage").value.trim();if(!file&&!url)throw Error("Google Drive image link paste karein ya Gallery se image select karein.");
      let imageData={};if(file)imageData=await uploadSlideImage(file);else{const direct=driveImageUrl(url);if(!direct)throw Error("Valid Google Drive image link ya direct image URL dalein.");imageData={imageUrl:direct,sourceUrl:url};}
      btn.disabled=true;btn.textContent="Uploading slide…";
      await setDoc(doc(collection(db,"homeSlides")),{title:$("homeSlideTitle").value.trim(),subtitle:$("homeSlideSubtitle").value.trim(),...imageData,buttonText:$("homeSlideButton").value.trim(),buttonUrl:$("homeSlideLink").value.trim()||"portal.html",order:Number($("homeSlideOrder").value||0),active:true,createdBy:user.uid,createdAt:serverTimestamp()});await renderAdmin(user);
    }catch(e){slideMessage(e.message||"Slide add nahi hui.","error");btn.disabled=false;btn.textContent="＋ Add Home Page Slide";}
  };
  document.querySelectorAll("[data-edit-home-slide]").forEach(b=>b.onclick=async()=>{const d=homeSlides.docs.find(x=>x.id===b.dataset.editHomeSlide);if(!d)return;const x=d.data(),title=prompt("Slide title:",x.title||"");if(title===null)return;const subtitle=prompt("Subtitle:",x.subtitle||"");if(subtitle===null)return;const buttonText=prompt("Button text (blank = no button):",x.buttonText||"");if(buttonText===null)return;const buttonUrl=prompt("Button link:",x.buttonUrl||"portal.html");if(buttonUrl===null)return;try{await setDoc(doc(db,"homeSlides",d.id),{title,subtitle,buttonText,buttonUrl:buttonUrl||"portal.html"},{merge:true});await renderAdmin(user);}catch(e){alert(e.message||"Slide update nahi hui.");}});
  document.querySelectorAll("[data-replace-home-slide]").forEach(inp=>inp.onchange=async()=>{const file=inp.files[0];if(!file)return;try{const d=homeSlides.docs.find(x=>x.id===inp.dataset.replaceHomeSlide);if(!d)return;const next=await uploadSlideImage(file);await setDoc(doc(db,"homeSlides",d.id),next,{merge:true});const old=d.data().storagePath;if(old){try{await deleteObject(storageRef(storage,old));}catch{}}await renderAdmin(user);}catch(e){alert(e.message||"Image replace nahi hui.");inp.value="";}});
  document.querySelectorAll("[data-move-home-slide]").forEach(b=>b.onclick=async()=>{const ordered=[...homeSlides.docs].sort((x,y)=>Number(x.data().order||0)-Number(y.data().order||0)),index=ordered.findIndex(x=>x.id===b.dataset.moveHomeSlide),next=index+(b.dataset.direction==="up"?-1:1);if(index<0||next<0||next>=ordered.length)return;const x=ordered[index],y=ordered[next],xo=Number(x.data().order||index),yo=Number(y.data().order||next);await Promise.all([setDoc(doc(db,"homeSlides",x.id),{order:yo},{merge:true}),setDoc(doc(db,"homeSlides",y.id),{order:xo},{merge:true})]);await renderAdmin(user);});
  document.querySelectorAll("[data-toggle-home-slide]").forEach(b=>b.onclick=async()=>{const d=homeSlides.docs.find(x=>x.id===b.dataset.toggleHomeSlide);if(!d)return;await setDoc(doc(db,"homeSlides",d.id),{active:!d.data().active},{merge:true});await renderAdmin(user);});
  document.querySelectorAll("[data-delete-home-slide]").forEach(b=>b.onclick=async()=>{if(!confirm("Is homepage slide ko delete karein?"))return;const d=homeSlides.docs.find(x=>x.id===b.dataset.deleteHomeSlide);if(!d)return;await deleteDoc(doc(db,"homeSlides",d.id));if(d.data().storagePath){try{await deleteObject(storageRef(storage,d.data().storagePath));}catch{}}await renderAdmin(user);});
  const waGroupForm=$("waGroupComposer");
  if(waGroupForm){
    const linkInput=$("waGroupLink"),messageInput=$("waGroupMessage"),status=$("waGroupStatus"),template=$("waGroupTemplate");
    try{linkInput.value=localStorage.getItem("anmolWaGroupInvite")||"";}catch{}
    const templates={
      test:"Namaste sabhi students, ANVPS LEARNING PLATFORM par aapki class ke liye naya test LIVE ho gaya hai. Kripya login karke Live Tests section check karein. - ANVPS LEARNING PLATFORM",
      notice:"Namaste sabhi students, ANVPS LEARNING PLATFORM par naya notice publish hua hai. Kripya login karke Notices section check karein. - ANVPS LEARNING PLATFORM",
      fee:"Namaste parents, kripya apne bachche ki pending tuition fee jald jama kar dein. Dhanyavaad. - ANVPS LEARNING PLATFORM"
    };
    template.onchange=()=>{if(templates[template.value])messageInput.value=templates[template.value];};
    const validGroupUrl=()=>{try{const u=new URL(linkInput.value.trim());return u.protocol==="https:"&&u.hostname==="chat.whatsapp.com";}catch{return false;}};
    const copyGroupMessage=async()=>{
      const body=messageInput.value.trim();
      if(!body){status.textContent="Pehle message likhein.";return false;}
      try{await navigator.clipboard.writeText(body);}
      catch{messageInput.focus();messageInput.select();const ok=document.execCommand("copy");if(!ok){status.textContent="Message copy nahi hua. Text ko manually copy karein.";return false;}}
      status.textContent="Message copy ho gaya. Ab WhatsApp group mein paste karein.";
      return true;
    };
    $("waGroupCopy").onclick=copyGroupMessage;
    waGroupForm.onsubmit=async ev=>{
      ev.preventDefault();
      if(!validGroupUrl()){status.textContent="Sahi WhatsApp group invite link dalein (chat.whatsapp.com wala).";return;}
      try{localStorage.setItem("anmolWaGroupInvite",linkInput.value.trim());}catch{}
      const copied=await copyGroupMessage();if(!copied)return;
      const opened=window.open(linkInput.value.trim(),"_blank","noopener");
      if(!opened)window.location.href=linkInput.value.trim();
      status.textContent="Group khol diya gaya hai. Message paste karein aur Send dabayein.";
    };
  }
  const waForm=$("waComposer");
  if(waForm){
    const waTemplate=$("waTemplate"), waMessage=$("waMessage"), waRecipients=$("waRecipients");
    let preparedRecipients=[], queueIndexes=[], queuePosition=0;
    waTemplate.onchange=()=>{
      if(waTemplate.value==="test") waMessage.value="Namaste Student, ANVPS LEARNING PLATFORM par aapki class ke liye naya test LIVE ho gaya hai. Kripya login karke Live Tests section check karein. - ANVPS LEARNING PLATFORM";
      else if(waTemplate.value==="notice") waMessage.value="Namaste Student, ANVPS LEARNING PLATFORM par aapke liye naya notice publish hua hai. Kripya login karke Notices section check karein. - ANVPS LEARNING PLATFORM";
    };
    const renderQueueState=()=>{
      const selected=[...waRecipients.querySelectorAll("[data-wa-select]:checked")].map(el=>Number(el.dataset.waSelect));
      queueIndexes=selected; queuePosition=0;
      const count=$("waSelectedCount"), next=$("waOpenNext"), reset=$("waResetQueue");
      if(count)count.textContent=selected.length+" student(s) selected";
      if(next){next.disabled=!selected.length;next.textContent=selected.length?"Open next WhatsApp (1/"+selected.length+")":"Select students first";}
      if(reset)reset.disabled=!selected.length;
    };
    waForm.onsubmit=ev=>{
      ev.preventDefault();
      const target=$("waTargetClass").value, body=waMessage.value.trim();
      if(!body){alert("Please write a message first.");return;}
      const recipients=approved.map(d=>({id:d.id,...d.data()})).filter(st=>target==="all"||st.className===target);
      preparedRecipients=recipients.map(st=>{
        const digits=String(st.mobile||"").replace(/\D/g,"");
        return {...st,phone:digits,valid:/^\d{10}$/.test(digits)};
      });
      const valid=preparedRecipients.filter(st=>st.valid);
      const missing=preparedRecipients.length-valid.length;
      const prepared=valid.map(st=>{
        const personalized=body.replace(/\bStudent\b/g,st.name||"Student")+"\n\nANVPS LEARNING PLATFORM: https://anmolcoaching01.github.io/Anmol-Coaching-Center/portal.html";
        return {...st,url:"https://wa.me/91"+st.phone+"?text="+encodeURIComponent(personalized)};
      });
      preparedRecipients=prepared;
      const list=prepared.map((st,i)=>
        '<div class="item wa-bulk-row"><label class="wa-select-label"><input type="checkbox" data-wa-select="'+i+'" checked><span><b>'+escapeHtml(st.name||"Student")+'</b><small>'+escapeHtml(st.className||"")+' · '+escapeHtml(st.mobile||"")+'</small></span></label><a class="wa-link" target="_blank" rel="noopener" href="'+escapeAttr(st.url)+'">Open</a></div>'
      ).join("");
      waRecipients.innerHTML=(prepared.length?
        '<div class="wa-bulk-toolbar"><div><b>'+prepared.length+' valid student(s)</b><p>Select who should receive this message.</p></div><div class="wa-select-actions"><button type="button" id="waSelectAll">Select all</button><button type="button" id="waClearSelection">Clear</button></div></div><div class="wa-queue-toolbar"><span id="waSelectedCount">'+prepared.length+' student(s) selected</span><div><button type="button" id="waResetQueue">Reset queue</button><button type="button" class="save-test-btn" id="waOpenNext">Open next WhatsApp (1/'+prepared.length+')</button></div></div><div class="wa-bulk-list">'+list+'</div>'
        :"<p>No approved students with valid 10-digit mobile numbers found for this selection.</p>")+
        (missing?'<p class="resource-note">'+missing+' student(s) skipped because a valid 10-digit mobile number is missing.</p>':"")+
        (prepared.length?'<p class="resource-note">WhatsApp chats open one at a time. Press Send in WhatsApp, return here, then open the next chat. The website cannot confirm whether you pressed Send.</p>':"");
      queueIndexes=prepared.map((_,i)=>i);queuePosition=0;
      $("waSelectAll")?.addEventListener("click",()=>{waRecipients.querySelectorAll("[data-wa-select]").forEach(el=>el.checked=true);renderQueueState();});
      $("waClearSelection")?.addEventListener("click",()=>{waRecipients.querySelectorAll("[data-wa-select]").forEach(el=>el.checked=false);renderQueueState();});
      waRecipients.querySelectorAll("[data-wa-select]").forEach(el=>el.addEventListener("change",renderQueueState));
      $("waResetQueue")?.addEventListener("click",()=>{renderQueueState();});
      $("waOpenNext")?.addEventListener("click",()=>{
        const selected=[...waRecipients.querySelectorAll("[data-wa-select]:checked")].map(el=>Number(el.dataset.waSelect));
        if(!selected.length){alert("Pehle students select karein.");return;}
        if(queuePosition>=selected.length){alert("Selected students ke WhatsApp chats sab open ho chuke hain. Agar kisi ko dobara bhejna hai to Reset queue dabayein.");return;}
        const student=preparedRecipients[selected[queuePosition]];
        const opened=window.open(student.url,"_blank");
        if(!opened)window.location.href=student.url;
        queuePosition++;
        const count=$("waSelectedCount"),next=$("waOpenNext");
        if(count)count.textContent=queuePosition+" of "+selected.length+" chat(s) opened";
        if(next)next.textContent=queuePosition<selected.length?"Open next WhatsApp ("+(queuePosition+1)+"/"+selected.length+")":"All selected chats opened";
      });
      renderQueueState();
    };
  }
  document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent="Approving…";try{await setDoc(doc(db,"students",b.dataset.approve),{status:"approved",approvedAt:serverTimestamp(),approvedBy:user.uid},{merge:true});await renderAdmin(user);}catch(err){b.disabled=false;b.textContent="Approve";alert(err.message);}});
  const list=$("questionList");
  let questionIndex=0,editingTestId=null;
  function addQuestion(){
    const index=questionIndex++;
    const card=document.createElement("section");card.className="question-card";card.dataset.questionIndex=String(index);
    card.innerHTML=`<div class="question-card-head"><label class="question-prompt"><span class="question-number">Question ${index+1}</span><span class="question-field-label">Question text</span><textarea class="q-text" rows="3" required maxlength="500" placeholder="Yahan poora question likhein…"></textarea></label><button type="button" class="remove-question" aria-label="Remove question" title="Remove question">×</button></div><div class="option-grid">${[0,1,2,3].map(n=>`<label class="option-field"><span>Option ${String.fromCharCode(65+n)}</span><input class="q-option" data-option="${n}" required maxlength="250" placeholder="Enter option ${String.fromCharCode(65+n)}"></label>`).join("")}</div><label class="correct-answer">Correct answer<select class="q-correct"><option value="0">Option A</option><option value="1">Option B</option><option value="2">Option C</option><option value="3">Option D</option></select></label>`;
    card.querySelector(".remove-question").onclick=()=>{if(list.children.length===1){message("testMessage","Kam se kam ek question hona zaroori hai.","error");return;}card.remove();refreshQuestionLabels();};
    list.appendChild(card);refreshQuestionLabels();card.querySelector(".q-text").focus();
  }
  function refreshQuestionLabels(){[...list.children].forEach((el,i)=>{el.querySelector(".question-number").textContent="Question "+(i+1);});$("questionCount").textContent=String(list.children.length);$("totalMarksLabel").textContent=list.children.length+" "+(list.children.length===1?"mark":"marks")+" total";}
  $("addQuestionBtn").onclick=addQuestion;addQuestion();
  $("testForm").onsubmit=async e=>{
    e.preventDefault();const btn=e.submitter||$("testForm").querySelector('[type="submit"]');
    try{
      const cards=[...list.querySelectorAll(".question-card")];
      const questions=cards.map((card,i)=>({question:card.querySelector(".q-text").value.trim(),options:[...card.querySelectorAll(".q-option")].map(x=>x.value.trim()),correctAnswer:Number(card.querySelector(".q-correct").value),marks:1,order:i+1}));
      if(!questions.length||questions.some(q=>!q.question||q.options.length!==4||q.options.some(x=>!x)))throw new Error("Har question aur uske chaaron options bharein.");
      if(questions.some(q=>new Set(q.options).size!==4))throw new Error("Ek question ke chaaron options alag-alag hone chahiye.");
      btn.disabled=true;btn.textContent="Saving…";
      const mode=$("testPublish").value,liveFromValue=$("testLiveFrom").value,liveUntilValue=$("testLiveUntil").value,liveFrom=liveFromValue?new Date(liveFromValue):null,liveUntil=liveUntilValue?new Date(liveUntilValue):null;
      if(mode==="now"&&(!liveFrom||!liveUntil||!Number.isFinite(liveFrom.getTime())||!Number.isFinite(liveUntil.getTime())||liveUntil<=liveFrom))throw new Error("Publish karne ke liye Live start aur end time sahi bharein.");
      if(mode==="now"&&liveUntil-liveFrom>24*60*60*1000)throw new Error("Ek test ka Live schedule 24 ghante se zyada nahi ho sakta.");
      const testRef=editingTestId?doc(db,"tests",editingTestId):doc(collection(db,"tests"));const answerKey=questions.map(q=>q.correctAnswer);const safeQuestions=questions.map(({correctAnswer,...q})=>q);const payload={title:$("testTitle").value.trim(),className:$("testClass").value==="All Classes"?"":$("testClass").value,subject:$("testSubject").value.trim(),duration:Math.min(30,Number($("testDuration").value)),status:mode==="now"?"published":"draft",publishAt:mode==="now"?liveFrom:null,liveFrom:mode==="now"?liveFrom:null,liveUntil:mode==="now"?liveUntil:null,questions:safeQuestions,questionCount:questions.length,totalMarks:questions.length,updatedAt:serverTimestamp()};if(!editingTestId){payload.createdBy=user.uid;payload.createdAt=serverTimestamp();}await setDoc(testRef,payload,{merge:true});await setDoc(doc(db,"testKeys",testRef.id),{answerKey,createdBy:user.uid});editingTestId=null;
      message("testMessage",mode==="now"?"MCQ test publish ho gaya.":"MCQ test draft ke roop mein save ho gaya.","success");
      await renderAdmin(user);
    }catch(err){message("testMessage",err.message||"Test save nahi ho paya.","error");btn.disabled=false;btn.textContent="Save test ";}
  };
  const noticeForm=$("adminNoticeForm");let editingNoticeId=null;if(noticeForm)noticeForm.onsubmit=async ev=>{ev.preventDefault();const btn=noticeForm.querySelector('[type="submit"]');btn.disabled=true;try{const ref=editingNoticeId?doc(db,"notices",editingNoticeId):doc(collection(db,"notices"));await setDoc(ref,{title:$("adminNoticeTitle").value.trim(),body:$("adminNoticeBody").value.trim(),targetClass:$("adminNoticeClass").value,active:true,updatedAt:serverTimestamp(),...(editingNoticeId?{}:{createdBy:user.uid,createdAt:serverTimestamp()})},{merge:true});message("adminNoticeMessage",editingNoticeId?"Notice updated.":"Notice published successfully.","success");await renderAdmin(user);}catch(err){message("adminNoticeMessage",err.message,"error");btn.disabled=false;}};
  document.querySelectorAll("[data-edit-test]").forEach(b=>b.onclick=async()=>{try{const id=b.dataset.editTest,tSnap=await getDoc(doc(db,"tests",id)),kSnap=await getDoc(doc(db,"testKeys",id));if(!tSnap.exists()||!kSnap.exists())throw Error("Test ya answer key nahi mila.");const t=tSnap.data(),key=kSnap.data().answerKey||[];editingTestId=id;$("testTitle").value=t.title||"";$("testClass").value=t.className||"All Classes";$("testSubject").value=t.subject||"";$("testDuration").value=Math.min(30,Number(t.duration||30));const local=v=>{const d=v?.toDate?v.toDate():v?new Date(v):null;return d&&Number.isFinite(d.getTime())?new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16):"";};$("testLiveFrom").value=local(t.liveFrom);$("testLiveUntil").value=local(t.liveUntil);$("testPublish").value=t.status==="published"?"now":"draft";list.innerHTML="";(t.questions||[]).forEach((q,i)=>{addQuestion();const c=list.lastElementChild;c.querySelector(".q-text").value=q.question||"";c.querySelectorAll(".q-option").forEach((o,j)=>o.value=q.options?.[j]||"");c.querySelector(".q-correct").value=String(key[i]??0);});refreshQuestionLabels();$("testForm").scrollIntoView({behavior:"smooth",block:"start"});$("testForm").querySelector('[type="submit"]').textContent="Update test";}catch(e){alert(e.message);}});
  document.querySelectorAll("[data-delete-test]").forEach(b=>b.onclick=async()=>{const id=b.dataset.deleteTest;if(!confirm("Is test ko permanently delete karein? Iske saath answer key, student attempts aur released results bhi delete ho jayenge."))return;try{b.disabled=true;const [attemptSnap,resultSnap]=await Promise.all([getDocs(query(collection(db,"attempts"),where("testId","==",id))),getDocs(query(collection(db,"results"),where("testId","==",id)))]);const related=[...attemptSnap.docs,...resultSnap.docs];await Promise.all([...related.map(d=>deleteDoc(d.ref)),deleteDoc(doc(db,"testKeys",id)),deleteDoc(doc(db,"tests",id))]);await renderAdmin(user);}catch(e){b.disabled=false;alert("Delete nahi hua: "+e.message);}});
  document.querySelectorAll("[data-edit-notice]").forEach(b=>b.onclick=async()=>{const snap=await getDoc(doc(db,"notices",b.dataset.editNotice));if(!snap.exists())return alert("Notice nahi mili.");const n=snap.data();editingNoticeId=b.dataset.editNotice;$("adminNoticeTitle").value=n.title||"";$("adminNoticeBody").value=n.body||"";$("adminNoticeClass").value=n.targetClass||"all";noticeForm.querySelector('[type="submit"]').textContent="Update notice";noticeForm.scrollIntoView({behavior:"smooth",block:"start"});});
  document.querySelectorAll("[data-delete-notice]").forEach(b=>b.onclick=async()=>{if(!confirm("Is notice ko delete karein?"))return;try{await deleteDoc(doc(db,"notices",b.dataset.deleteNotice));await renderAdmin(user);}catch(e){alert("Delete nahi hua: "+e.message);}});
  const materialForm=$("materialForm");let editingMaterialId=null;
  if(materialForm)materialForm.onsubmit=async ev=>{ev.preventDefault();const btn=materialForm.querySelector('[type="submit"]');try{
    const url=$("materialUrl").value.trim();
    let parsed;try{parsed=new URL(url);}catch{throw Error("Valid GitHub Pages PDF link paste karein.");}
    if(parsed.protocol!=="https:"||!["drive.google.com","docs.google.com"].includes(parsed.hostname))throw Error("Sirf Google Drive ka HTTPS share link use karein.");
    if(!/\/file\/d\/[a-zA-Z0-9_-]+/.test(parsed.pathname)&&parsed.hostname==="drive.google.com")throw Error("Google Drive ka File share link paste karein.");
    btn.disabled=true;btn.textContent=editingMaterialId?"Updating…":"Publishing…";
    const ref=editingMaterialId?doc(db,"materials",editingMaterialId):doc(collection(db,"materials"));
    await setDoc(ref,{title:$("materialTitle").value.trim(),subject:$("materialSubject").value.trim(),description:$("materialDescription").value.trim(),targetClass:$("materialClass").value,url,active:true,updatedAt:serverTimestamp(),...(editingMaterialId?{}:{createdBy:user.uid,createdAt:serverTimestamp()})},{merge:true});
    await renderAdmin(user);
  }catch(e){message("materialMessage",e.message||"Material save nahi hua.","error");btn.disabled=false;btn.textContent=editingMaterialId?"Update material":"Publish material";}};
  document.querySelectorAll("[data-open-material]").forEach(b=>b.onclick=()=>{const m=materials.docs.find(d=>d.id===b.dataset.openMaterial)?.data();if(m?.url)window.open(m.url,"_blank","noopener");});
  document.querySelectorAll("[data-edit-material]").forEach(b=>b.onclick=()=>{const m=materials.docs.find(d=>d.id===b.dataset.editMaterial)?.data();if(!m)return alert("Material nahi mila.");editingMaterialId=b.dataset.editMaterial;$("materialTitle").value=m.title||"";$("materialClass").value=m.targetClass||"all";$("materialSubject").value=m.subject||"";$("materialUrl").value=m.url||"";$("materialDescription").value=m.description||"";materialForm.querySelector('[type="submit"]').textContent="Update material";materialForm.scrollIntoView({behavior:"smooth",block:"start"});});
  document.querySelectorAll("[data-delete-material]").forEach(b=>b.onclick=async()=>{if(!confirm("Is material ko Student Portal se remove karein? GitHub par PDF file bani rahegi."))return;try{await deleteDoc(doc(db,"materials",b.dataset.deleteMaterial));await renderAdmin(user);}catch(e){alert("Remove nahi hua: "+e.message);}});
  const videoForm=$("videoForm");let editingVideoId=null;
  if(videoForm)videoForm.onsubmit=async ev=>{ev.preventDefault();const btn=videoForm.querySelector('[type="submit"]');try{const url=$("videoUrl").value.trim();if(!driveFileId(url))throw Error("Valid Google Drive video link paste karein.");btn.disabled=true;btn.textContent=editingVideoId?"Updating…":"Publishing…";const ref=editingVideoId?doc(db,"videos",editingVideoId):doc(collection(db,"videos"));await setDoc(ref,{title:$("videoTitle").value.trim(),targetClass:$("videoClass").value,subject:$("videoSubject").value.trim(),topic:$("videoTopic").value.trim(),url,description:$("videoDescription").value.trim(),active:true,updatedAt:serverTimestamp(),...(editingVideoId?{}:{createdBy:user.uid,createdAt:serverTimestamp()})},{merge:true});await renderAdmin(user);}catch(e){message("videoMessage",e.message||"Video save nahi hua.","error");btn.disabled=false;btn.textContent=editingVideoId?"Update video":"Publish video";}};
  document.querySelectorAll("[data-edit-video]").forEach(b=>b.onclick=()=>{const v=videos.docs.find(d=>d.id===b.dataset.editVideo)?.data();if(!v)return alert("Video nahi mila.");editingVideoId=b.dataset.editVideo;$("videoTitle").value=v.title||"";$("videoClass").value=v.targetClass||"all";$("videoSubject").value=v.subject||"";$("videoTopic").value=v.topic||"";$("videoUrl").value=v.url||"";$("videoDescription").value=v.description||"";videoForm.querySelector('[type="submit"]').textContent="Update video";videoForm.scrollIntoView({behavior:"smooth",block:"start"});});
  document.querySelectorAll("[data-toggle-video]").forEach(b=>b.onclick=async()=>{try{const v=videos.docs.find(d=>d.id===b.dataset.toggleVideo)?.data();if(!v)return;await setDoc(doc(db,"videos",b.dataset.toggleVideo),{active:!v.active,updatedAt:serverTimestamp()},{merge:true});await renderAdmin(user);}catch(e){alert("Status update nahi hua: "+e.message);}});
  document.querySelectorAll("[data-delete-video]").forEach(b=>b.onclick=async()=>{if(!confirm("Video ko platform se delete karein? Google Drive ki original file delete nahi hogi."))return;try{await deleteDoc(doc(db,"videos",b.dataset.deleteVideo));await renderAdmin(user);}catch(e){alert("Video delete nahi hua: "+e.message);}});
  document.querySelectorAll("[data-grade-attempt]").forEach(btn=>btn.onclick=async()=>{try{btn.disabled=true;const snap=await getDoc(doc(db,"attempts",btn.dataset.gradeAttempt));if(!snap.exists())throw new Error("Submission not found.");const a=snap.data();const keySnap=await getDoc(doc(db,"testKeys",a.testId));if(!keySnap.exists())throw new Error("Answer key missing.");const key=keySnap.data().answerKey||[];const testSnap=await getDoc(doc(db,"tests",a.testId));if(!testSnap.exists())throw new Error("Test details missing.");const questions=testSnap.data().questions||[];const answers=a.answers||[];const breakdown=questions.map((q,i)=>{const selected=Number.isInteger(Number(answers[i]))?Number(answers[i]):-1;const correct=Number(key[i]??-1);const maxMarks=Number(q.marks??1);const isCorrect=selected>=0&&selected===correct;return {number:i+1,question:q.question||"",options:q.options||[],selectedAnswer:selected,correctAnswer:correct,selectedText:selected>=0?(q.options||[])[selected]||"Invalid option":"Not answered",correctText:(q.options||[])[correct]||"Not available",marksAwarded:isCorrect?maxMarks:0,maxMarks,status:isCorrect?"correct":selected<0?"unanswered":"incorrect"};});const score=breakdown.reduce((sum,q)=>sum+q.marksAwarded,0),total=breakdown.reduce((sum,q)=>sum+q.maxMarks,0),correctCount=breakdown.filter(q=>q.status==="correct").length,incorrectCount=breakdown.filter(q=>q.status==="incorrect").length,unansweredCount=breakdown.filter(q=>q.status==="unanswered").length,percentage=total?Number((score/total*100).toFixed(2)):0;await setDoc(doc(db,"results",btn.dataset.gradeAttempt),{studentId:a.studentId,studentName:a.studentName,testId:a.testId,testTitle:a.testTitle,score,total,percentage,correctCount,incorrectCount,unansweredCount,breakdown,released:true,gradedBy:user.uid,gradedAt:serverTimestamp()});await setDoc(doc(db,"attempts",btn.dataset.gradeAttempt),{status:"graded",score,total},{merge:true});alert("Result released: "+score+"/"+total+" ("+percentage+"%)");await renderAdmin(user);}catch(err){btn.disabled=false;alert(err.message);}});
}
studentForm.addEventListener("submit",async e=>{e.preventDefault();const btn=$("studentLoginBtn");message("studentMessage","");try{requireConfig();setBusy(btn,true,"Signing in…");const email=$("studentEmail").value.trim();const password=$("studentPassword").value;const cred=await signInWithEmailAndPassword(auth,email,password);const token=await cred.user.getIdTokenResult(true);if(isAdminAccount(cred.user,token.claims)){await signOut(auth);throw new Error("Admin account se Student Portal mein login nahi kar sakte.");}const studentSnap=await getDoc(doc(db,"students",cred.user.uid));if(!studentSnap.exists()){await signOut(auth);throw new Error("Student account abhi register nahi hai. School/Admin se sampark karein.");}await routeUser(cred.user);}catch(err){message("studentMessage",err?.message||"Student login nahi ho paya. Email aur password check karein.","error");}finally{setBusy(btn,false,"");}});
const ADMIN_EMAIL="anmolkashyap6768@gmail.com";
function isAdminAccount(user,claims={}){return claims.admin===true||String(user?.email||"").toLowerCase()===ADMIN_EMAIL;}
let adminLoginInProgress=false;
window.__ANMOL_ADMIN_HANDLER_READY__=true;
adminForm.addEventListener("submit",async e=>{e.preventDefault();const btn=adminForm.querySelector("button");message("adminMessage","");adminLoginInProgress=true;try{requireConfig();setBusy(btn,true,"Verifying…");const cred=await signInWithEmailAndPassword(auth,$("adminEmail").value.trim(),$("adminPassword").value);const token=await cred.user.getIdTokenResult(true);if(!isAdminAccount(cred.user,token.claims)){await signOut(auth);throw new Error("Is email ko Admin ke roop mein allow nahi kiya gaya hai.");}await renderAdmin(cred.user);}catch(err){message("adminMessage",err?.message||"Admin login nahi ho paya. Email/password aur Firebase permissions check karein.","error");}finally{adminLoginInProgress=false;setBusy(btn,false,"");}});

async function routeUser(user){const token=await user.getIdTokenResult(true);if(isAdminAccount(user,token.claims)){await renderAdmin(user);return;}const snap=await getDoc(doc(db,"students",user.uid));if(!snap.exists()){await signOut(auth);throw new Error("Student profile nahi mila. Registration dobara karein.");}const data=snap.data();if(data.status!=="approved"){showDashboard(shell("Profile under review","Aapki details Admin ko bhej di gayi hain.",`<div class="dash-card"><span class="pill">PENDING APPROVAL</span><h3>Namaste, ${escapeHtml(data.name||"Student")}!</h3><p>Admin approval milne ke baad aapke tests aur study material yahan dikhne lagenge. Is page ko baad mein dobara open karein.</p></div>`));bindLogout();return;}await renderStudent(user,data);}
async function renderStudent(user,data){
 const readSection=async(label,promise)=>{try{return await promise;}catch(err){console.error("Student portal read failed:",label,err);throw new Error(label+" load nahi hua: "+(err.message||"Firebase permission error"));}};
 const [ts,ms,vs,ns,rs,as,liveSnap]=await Promise.all([readSection("Tests",getDocs(query(collection(db,"tests"),where("status","==","published")))),readSection("Study Material",getDocs(query(collection(db,"materials"),where("active","==",true)))),readSection("Videos",getDocs(query(collection(db,"videos"),where("active","==",true),where("targetClass","in",[data.className,"all"])))),readSection("Notices",getDocs(query(collection(db,"notices"),where("active","==",true)))),readSection("Results",getDocs(query(collection(db,"results"),where("studentId","==",user.uid),where("released","==",true)))),readSection("Attempts",getDocs(query(collection(db,"attempts"),where("studentId","==",user.uid)))),getDoc(doc(db,"liveClasses","current")).catch(err=>{console.warn("Live class is not currently readable:",err);return null;})]);
 const now=Date.now(),allTests=ts.docs.map(d=>({id:d.id,...d.data()})),tests=allTests.filter(t=>{const start=t.liveFrom?(t.liveFrom.toDate?t.liveFrom.toDate().getTime():new Date(t.liveFrom).getTime()):(t.publishAt?(t.publishAt.toDate?t.publishAt.toDate().getTime():new Date(t.publishAt).getTime()):0);const end=t.liveUntil?(t.liveUntil.toDate?t.liveUntil.toDate().getTime():new Date(t.liveUntil).getTime()):Infinity;return !!t.liveFrom&&!!t.liveUntil&&start<=now&&now<end&&(!t.className||t.className===data.className);}),attemptMap=new Map(as.docs.map(d=>[d.data().testId,{id:d.id,...d.data()}])),done=new Set([...attemptMap.entries()].filter(([,a])=>a.status!=="inProgress").map(([id])=>id)),mats=ms.docs.map(d=>d.data()).filter(m=>!m.targetClass||m.targetClass==="all"||m.targetClass===data.className),videos=vs.docs.map(d=>({id:d.id,...d.data()})),news=ns.docs.map(d=>d.data()).filter(n=>!n.targetClass||n.targetClass==="all"||n.targetClass===data.className),scores=rs.docs.map(d=>({id:d.id,...d.data()}));
 for(const aDoc of as.docs){const a=aDoc.data();if(a.status!=="inProgress")continue;const t=allTests.find(x=>x.id===a.testId);if(!t||!a.startedAt)continue;const started=a.startedAt.toMillis?a.startedAt.toMillis():new Date(a.startedAt).getTime(),end=t.liveUntil?(t.liveUntil.toDate?t.liveUntil.toDate().getTime():new Date(t.liveUntil).getTime()):Infinity,deadline=Math.min(started+Math.min(30,Number(t.duration||30))*60000,end);if(now>=deadline){await setDoc(doc(db,"attempts",aDoc.id),{status:"submitted",submittedAt:serverTimestamp(),autoSubmitted:true},{merge:true});done.add(a.testId);}}
 function home(){const visibleTests=tests.filter(t=>{const end=t.liveUntil?(t.liveUntil.toDate?t.liveUntil.toDate().getTime():new Date(t.liveUntil).getTime()):0;return Date.now()<end;});showDashboard(shell("Welcome, "+escapeHtml(data.name),escapeHtml(data.className)+" · Student Dashboard",'<div class="student-dashboard-profile"><div class="student-dashboard-avatar">' + (data.photoURL ? '<img src="'+escapeAttr(data.photoURL)+'" alt="Student profile picture">' : '<span>'+escapeHtml((data.name||"S").trim().charAt(0).toUpperCase())+'</span>') + '</div><div><span class="student-profile-kicker">STUDENT PROFILE</span><h2>'+escapeHtml(data.name||"Student")+'</h2><p>'+escapeHtml(data.className||"")+'</p></div></div><div class="dash-grid"><div class="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H5a2 2 0 0 0-2 2v13h18V7a2 2 0 0 0-2-2h-4"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8 13 2 2 5-5"/></svg><b>'+visibleTests.length+'</b><span>Available tests</span></div><div class="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><b>'+mats.length+'</b><span>Study materials</span></div><div class="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/></svg><b>'+scores.length+'</b><span>Released results</span></div></div><div class="dash-card"><h3>Live Tests</h3>'+(visibleTests.map(t=>'<div class="item"><div><b>'+escapeHtml(t.title||"Test")+'</b><p>'+escapeHtml(t.subject||"")+' · '+Number(t.questionCount||0)+' MCQs · '+Number(t.duration||30)+' min</p></div>'+(done.has(t.id)?'<span class="pill">SUBMITTED</span>':'<button data-start-test="'+t.id+'">'+(attemptMap.has(t.id)?'Resume Test':'Start Test')+'</button>')+'</div>').join("")||'<p>Abhi koi test live nahi hai.</p>')+'</div><div class="dash-card student-materials"><div class="video-list-heading"><div><span class="video-list-kicker">ANVPS STUDY LIBRARY</span><h3>Study Material Subjects</h3><p>Select a subject to view its PDFs and notes</p></div><span class="video-list-count">'+mats.length+' Materials</span></div><div class="student-video-subject-list student-material-subject-list">'+(mats.length?[...new Set(mats.map(m=>(m.subject||"Other").trim()||"Other"))].sort((a,b)=>a.localeCompare(b)).map((subject,index)=>'<button type="button" class="student-video-subject-card" data-material-subject="'+index+'"><span class="student-video-subject-icon">▤</span><span class="student-video-subject-info"><b>'+escapeHtml(subject)+'</b><small>'+mats.filter(m=>(m.subject||"Other").trim()==subject).length+' PDFs / Notes</small></span><span class="student-video-subject-arrow">›</span></button>').join(""):'<p>Abhi study material upload nahi hua hai.</p>')+'</div><div class="student-video-subject-detail student-material-subject-detail" hidden></div></div><div class="dash-card student-videos"><div class="video-list-heading"><div><span class="video-list-kicker">ANMOL VIDEO LIBRARY</span><h3>Video Subjects</h3><p>Select a subject to view its lessons</p></div><span class="video-list-count">'+videos.length+' Videos</span></div><div class="student-video-subject-list">'+(videos.length?[...new Set(videos.map(v=>(v.subject||"Other").trim()||"Other"))].sort((a,b)=>a.localeCompare(b)).map((subject,index)=>'<button type="button" class="student-video-subject-card" data-video-subject="'+index+'"><span class="student-video-subject-icon">▶</span><span class="student-video-subject-info"><b>'+escapeHtml(subject)+'</b><small>'+videos.filter(v=>(v.subject||"Other").trim()==subject).length+' Videos</small></span><span class="student-video-subject-arrow">›</span></button>').join(""):'<p>Abhi aapki class ke liye koi video publish nahi hua hai.</p>')+'</div><div class="student-video-subject-detail" hidden></div></div><div class="dash-card"><h3>My Results</h3>'+(scores.map(r=>{const total=Number(r.total||0),score=Number(r.score||0),percentage=Number(r.percentage??(total?score/total*100:0));const breakdown=Array.isArray(r.breakdown)?r.breakdown:[];const details=breakdown.length?breakdown.map(q=>'<article class="result-question"><div class="result-question-top"><b>Question '+Number(q.number||0)+'</b><span class="result-status '+escapeAttr(q.status||"")+'">'+(q.status==="correct"?"Correct":q.status==="incorrect"?"Incorrect":"Not answered")+'</span></div><h4>'+escapeHtml(q.question||"Question")+'</h4><p><strong>Your answer:</strong> '+escapeHtml(q.selectedText||"Not answered")+'</p><p><strong>Correct answer:</strong> '+escapeHtml(q.correctText||"Not available")+'</p><div class="result-marks">'+Number(q.marksAwarded||0)+' / '+Number(q.maxMarks||0)+' marks</div></article>').join(""):'<p class="result-old-note">Is purane result ke liye question-wise details save nahi hui thi. Naye released results mein poora analysis dikhega.</p>';return '<article class="student-result-card" data-result-card="'+escapeAttr(r.id||"")+'"><div class="result-card-heading"><div><span class="result-label">TEST RESULT</span><h4>'+escapeHtml(r.testTitle||"Test")+'</h4></div><strong class="result-percentage">'+percentage.toFixed(2)+'%</strong></div><div class="result-summary-grid"><div><b>'+score+' / '+total+'</b><span>Total marks</span></div><div><b>'+Number(r.correctCount??breakdown.filter(q=>q.status==="correct").length)+'</b><span>Correct</span></div><div><b>'+Number(r.incorrectCount??breakdown.filter(q=>q.status==="incorrect").length)+'</b><span>Incorrect</span></div><div><b>'+Number(r.unansweredCount??breakdown.filter(q=>q.status==="unanswered").length)+'</b><span>Unanswered</span></div></div><div class="result-actions"><button type="button" data-result-toggle="'+escapeAttr(r.id||"")+'">View question details</button><button type="button" data-result-print="'+escapeAttr(r.id||"")+'">Print / Save PDF</button></div><div class="student-result-detail" hidden><h4>Question-wise analysis</h4>'+details+'</div></article>';}).join("")||'<p>Admin result release karega, tab yahan score dikhega.</p>')+'</div><div class="dash-card"><h3>Notices</h3>'+(news.map(n=>'<div class="notice-item"><b>'+escapeHtml(n.title||"Notice")+'</b><p>'+escapeHtml(n.body||"")+'</p></div>').join("")||'<p>Koi nayi notice nahi hai.</p>')+'</div>'));const videoSubjects=[...new Set(videos.map(v=>(v.subject||"Other").trim()||"Other"))].sort((a,b)=>a.localeCompare(b));const subjectList=document.querySelector(".student-video-subject-list"),subjectDetail=document.querySelector(".student-video-subject-detail");if(subjectList&&subjectDetail){subjectList.querySelectorAll("[data-video-subject]").forEach(btn=>btn.addEventListener("click",()=>{const subject=videoSubjects[Number(btn.dataset.videoSubject)];const rows=videos.filter(v=>(v.subject||"Other").trim()==subject);subjectList.hidden=true;subjectDetail.hidden=false;subjectDetail.innerHTML='<button type="button" class="student-video-back">‹ All Subjects</button><h4 class="student-video-detail-title">'+escapeHtml(subject)+'</h4>'+rows.map(v=>{const openUrl=videoOpenUrl(v.url);return '<article class="video-list-row"><div class="video-list-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5Z"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/></svg></div><div class="video-list-details"><b>'+escapeHtml(v.title||"Lesson video")+'</b><p>'+escapeHtml(v.topic||"General topic")+' · '+escapeHtml(v.targetClass||data.className)+'</p>'+(v.description?'<span>'+escapeHtml(v.description)+'</span>':'')+'</div>'+(openUrl?'<a class="video-open-link" href="'+escapeAttr(videoEmbedUrl(v.url)||openUrl)+'" target="_blank" rel="noopener noreferrer">PLAY VIDEO</a>':'<span class="video-open-disabled">Unavailable</span>')+'</article>';}).join("")+'<p class="student-video-total">'+rows.length+' videos in '+escapeHtml(subject)+'</p>';subjectDetail.querySelector(".student-video-back").addEventListener("click",()=>{subjectDetail.hidden=true;subjectList.hidden=false;});}));}const materialSubjects=[...new Set(mats.map(m=>(m.subject||"Other").trim()||"Other"))].sort((a,b)=>a.localeCompare(b));const materialSubjectList=document.querySelector(".student-material-subject-list"),materialSubjectDetail=document.querySelector(".student-material-subject-detail");if(materialSubjectList&&materialSubjectDetail){materialSubjectList.querySelectorAll("[data-material-subject]").forEach(btn=>btn.addEventListener("click",()=>{const subject=materialSubjects[Number(btn.dataset.materialSubject)];const rows=mats.filter(m=>(m.subject||"Other").trim()==subject);materialSubjectList.hidden=true;materialSubjectDetail.hidden=false;materialSubjectDetail.innerHTML='<button type="button" class="student-video-back">‹ All Subjects</button><h4 class="student-video-detail-title">'+escapeHtml(subject)+'</h4>'+rows.map(m=>'<div class="item"><div><b>'+escapeHtml(m.title||"Study material")+'</b><p>'+escapeHtml(m.description||"PDF / Notes")+'</p></div><button type="button" data-material-url="'+escapeAttr(m.url||"")+'">Open PDF</button></div>').join("")+'<p class="student-video-total">'+rows.length+' PDFs / Notes in '+escapeHtml(subject)+'</p>';materialSubjectDetail.querySelector(".student-video-back").addEventListener("click",()=>{materialSubjectDetail.hidden=true;materialSubjectList.hidden=false;});materialSubjectDetail.querySelectorAll("[data-material-url]").forEach(openBtn=>openBtn.addEventListener("click",()=>{if(openBtn.dataset.materialUrl)window.open(openBtn.dataset.materialUrl,"_blank","noopener");}));}));}const profileCard=document.createElement("section");
 profileCard.className="dash-card student-profile-card";
 profileCard.innerHTML='<div class="section-heading"><div><span class="section-kicker">STUDENT ACCOUNT</span><h3>My Profile</h3><p>Apni profile picture yahan lagayein.</p></div></div><div class="student-photo-editor"><div class="student-photo-preview">' + (data.photoURL ? '<img id="profilePhotoPreview" src="'+escapeAttr(data.photoURL)+'" alt="Profile picture">' : '<span id="profilePhotoInitial">'+escapeHtml((data.name||"S").trim().charAt(0).toUpperCase())+'</span>') + '</div><div class="student-photo-controls"><label class="student-photo-picker">📷 Choose Profile Picture<input id="profilePhotoFile" type="file" accept="image/png,image/jpeg,image/webp"></label><small>JPG, PNG ya WebP · Maximum 2 MB</small><div id="profilePhotoMessage" class="message" aria-live="polite"></div></div></div><form id="studentProfileForm" class="test-builder"><div class="builder-grid"><label>Student name<input id="profileName" required maxlength="80" value="'+escapeAttr(data.name||"")+'"></label><label>Class (Admin managed)<input value="'+escapeAttr(data.className||"")+'" disabled></label><label>Email (Admin managed)<input type="email" value="'+escapeAttr(data.email||user.email||"")+'" disabled></label><label>Mobile number<input id="profileMobile" type="tel" maxlength="15" value="'+escapeAttr(data.mobile||"")+'" placeholder="Mobile number"></label><label>Father / Guardian name<input id="profileFatherName" maxlength="80" value="'+escapeAttr(data.fatherName||"")+'" placeholder="Father / Guardian name"></label><label>Date of birth<input id="profileDob" type="date" value="'+escapeAttr(data.dob||"")+'"></label><label class="publish-field">Address<textarea id="profileAddress" rows="3" maxlength="300" placeholder="Your address">'+escapeHtml(data.address||"")+'</textarea></label></div><button class="save-test-btn" type="submit">Save Profile</button><div id="studentProfileMessage" class="message" aria-live="polite"></div></form>';
 document.querySelector("#dashboard")?.appendChild(profileCard);
 const photoInput=profileCard.querySelector("#profilePhotoFile");if(photoInput)photoInput.addEventListener("change",async()=>{const file=photoInput.files?.[0];if(!file)return;const photoMsg=$("profilePhotoMessage");if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>2*1024*1024){photoMsg.textContent="JPG, PNG ya WebP image 2 MB se chhoti select karein.";photoMsg.className="message error";photoInput.value="";return;}photoMsg.textContent="Photo upload ho rahi hai…";photoMsg.className="message";try{const path="profile-pictures/"+user.uid+"/avatar",target=storageRef(storage,path);await uploadBytes(target,file,{contentType:file.type});const photoURL=await getDownloadURL(target);await setDoc(doc(db,"students",user.uid),{photoURL,updatedAt:serverTimestamp()},{merge:true});data={...data,photoURL};const preview=profileCard.querySelector(".student-photo-preview");preview.innerHTML='<img id="profilePhotoPreview" src="'+escapeAttr(photoURL)+'" alt="Profile picture">';const dashAvatar=document.querySelector(".student-dashboard-avatar");if(dashAvatar)dashAvatar.innerHTML='<img src="'+escapeAttr(photoURL)+'" alt="Student profile picture">';photoMsg.textContent="Profile picture save ho gayi.";photoMsg.className="message success";}catch(err){photoMsg.textContent=err.message||"Photo upload nahi hui. Firebase Storage rules check karein.";photoMsg.className="message error";}finally{photoInput.value="";}});
 profileCard.querySelector("#studentProfileForm").addEventListener("submit",async ev=>{
   ev.preventDefault();const btn=profileCard.querySelector('[type="submit"]'),msg=$("studentProfileMessage");
   const profile={name:$("profileName").value.trim(),mobile:$("profileMobile").value.trim(),fatherName:$("profileFatherName").value.trim(),dob:$("profileDob").value,address:$("profileAddress").value.trim()};
   if(!profile.name){msg.textContent="Student name required hai.";msg.className="message error";return;}
   btn.disabled=true;btn.textContent="Saving…";
   try{await setDoc(doc(db,"students",user.uid),{...profile,updatedAt:serverTimestamp()},{merge:true});msg.textContent="Profile successfully update ho gayi.";msg.className="message success";data={...data,...profile};}
   catch(e){msg.textContent=e.message||"Profile save nahi hui.";msg.className="message error";}
   finally{btn.disabled=false;btn.textContent="Save Profile";}
 });
 const feeCard=document.createElement("section");feeCard.className="dash-card student-fee-card";feeCard.innerHTML='<div class="student-fee-heading"><div><span class="student-fee-kicker">STUDENT SERVICES</span><h3>Fee Payment</h3><p>अपनी मासिक फीस का भुगतान QR Code से करें।</p></div><strong>₹350</strong></div><div class="student-fee-tabs"><button type="button" class="active" data-student-fee-tab="details">① Student Details</button><button type="button" data-student-fee-tab="payment">② Pay by QR</button></div><div class="student-fee-panel active" data-student-fee-panel="details"><label>विद्यार्थी का नाम<input id="portalFeeName" maxlength="70" placeholder="अपना पूरा नाम लिखें"></label><label>कक्षा<select id="portalFeeClass"><option value="">कक्षा चुनें</option><option value="Class 1">Class 1</option><option value="Class 2">Class 2</option><option value="Class 3">Class 3</option><option value="Class 4">Class 4</option><option value="Class 5">Class 5</option><option value="Class 6">Class 6</option><option value="Class 7">Class 7</option><option value="Class 8">Class 8</option></select></label><label>किस महीने की फीस?<select id="portalFeeMonth"><option value="">महीना चुनें</option><option>January</option><option>February</option><option>March</option><option>April</option><option>May</option><option>June</option><option>July</option><option>August</option><option>September</option><option>October</option><option>November</option><option>December</option></select></label><div class="student-fee-price"><span>Monthly tuition fee</span><b>₹350</b></div><p class="student-fee-note">WhatsApp खुलने के बाद भुगतान का स्क्रीनशॉट उसी चैट में अटैच करके भेजें।</p><button type="button" class="student-fee-primary" id="portalFeeContinue">Continue to QR Payment</button></div><div class="student-fee-panel student-fee-qr" data-student-fee-panel="payment" hidden><span class="student-fee-kicker">SCAN & PAY</span><h4>UPI Payment QR</h4><p>किसी भी UPI ऐप से QR Code स्कैन करें।</p><img src="qr-code.webp?v=2" alt="UPI payment QR code"><strong class="student-fee-qr-price">₹350</strong><p>One month tuition fee</p><p class="student-fee-note">भुगतान करने से पहले राशि ₹350 जाँच लें। भुगतान का स्क्रीनशॉट लेकर WhatsApp पर भेजें।</p><button type="button" class="student-fee-primary" id="portalFeeSend">Send Details on WhatsApp</button><button type="button" class="student-fee-secondary" data-student-fee-tab="details">← Edit Student Details</button></div>';const feeGuideCard=document.createElement("section");feeGuideCard.className="dash-card student-fee-guide";feeGuideCard.innerHTML='<span class="student-fee-kicker">QUICK HELP</span><h3>Payment Guide</h3><p>मासिक फीस जमा करने के लिए इन चार आसान चरणों का पालन करें।</p><div class="student-fee-step"><b>01</b><div><strong>अपनी जानकारी भरें</strong><p>Fee Payment पेज पर विद्यार्थी का नाम, कक्षा और फीस का महीना चुनें।</p></div></div><div class="student-fee-step"><b>02</b><div><strong>QR Code स्कैन करें</strong><p>अपने पसंदीदा UPI ऐप से Student Portal में दिया गया QR Code स्कैन करें।</p></div></div><div class="student-fee-step"><b>03</b><div><strong>₹350 का भुगतान करें</strong><p>भुगतान करने से पहले राशि जाँच लें और भुगतान पूरा करें।</p></div></div><div class="student-fee-step"><b>04</b><div><strong>WhatsApp पर स्क्रीनशॉट भेजें</strong><p>Send Details on WhatsApp दबाएँ। खुली हुई चैट में पेमेंट स्क्रीनशॉट अटैच करके Send करें।</p></div></div><div class="student-fee-warning"><b>ध्यान दें:</b> WhatsApp पर संदेश भेजने से भुगतान अपने आप सत्यापित नहीं होता। फीस की पुष्टि भुगतान जाँचने के बाद की जाएगी।</div><button type="button" class="student-fee-primary" id="portalGuidePay">Go to Fee Payment</button>';const existingStudentCards=[...document.querySelectorAll("#dashboard .dash-card")];existingStudentCards[existingStudentCards.length-1]?.after(feeCard,feeGuideCard);const feeName=document.getElementById("portalFeeName"),feeClass=document.getElementById("portalFeeClass");if(feeName)feeName.value=data.name||"";if(feeClass){feeClass.value=data.className||"";if(!feeClass.value&&data.className)feeClass.add(new Option(data.className,data.className));feeClass.value=data.className||"";}document.querySelectorAll("[data-student-fee-tab]").forEach(btn=>btn.addEventListener("click",()=>{const tab=btn.dataset.studentFeeTab;document.querySelectorAll("[data-student-fee-tab]").forEach(b=>b.classList.toggle("active",b.dataset.studentFeeTab===tab));document.querySelectorAll("[data-student-fee-panel]").forEach(p=>{p.hidden=p.dataset.studentFeePanel!==tab;p.classList.toggle("active",!p.hidden);});}));document.getElementById("portalFeeContinue")?.addEventListener("click",()=>{if(!feeName?.value.trim()||!feeClass?.value||!document.getElementById("portalFeeMonth")?.value){alert("कृपया विद्यार्थी का नाम, कक्षा और महीना भरें।");return;}document.querySelector('[data-student-fee-tab="payment"]')?.click();});document.getElementById("portalFeeSend")?.addEventListener("click",()=>{const n=feeName.value.trim(),c=feeClass.value,m=document.getElementById("portalFeeMonth").value;if(!n||!c||!m){alert("कृपया नाम, कक्षा और महीना भरें।");document.querySelector('[data-student-fee-tab="details"]')?.click();return;}const msg='नमस्ते ANVPS LEARNING PLATFORM!%0A%0Aमासिक फीस भुगतान की जानकारी:%0Aविद्यार्थी का नाम: '+encodeURIComponent(n)+'%0Aकक्षा: '+encodeURIComponent(c)+'%0Aमहीना: '+encodeURIComponent(m)+'%0Aफीस: ₹350%0A%0Aमैंने QR Code से भुगतान किया है। भुगतान का स्क्रीनशॉट इसी चैट में भेज रहा/रही हूँ। कृपया पुष्टि करें।';window.open('https://wa.me/919756201099?text='+msg,'_blank','noopener');});document.getElementById("portalGuidePay")?.addEventListener("click",()=>document.querySelector("#dashboard .portal-dashboard-menu .portal-menu-button[data-page-target='Fee Payment']")?.click());const liveCard=document.createElement("section");liveCard.className="dash-card student-live-class-card";
  const liveInfo=liveSnap?.exists()?liveSnap.data():{};
  const liveAllowed=liveInfo.active===true&&(liveInfo.targetClass==="all"||liveInfo.targetClass===data.className);
  liveCard.innerHTML=liveAllowed?'<div class="section-heading"><div><span class="live-camera-icon"><svg class="live-camera-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg></span><span class="section-kicker">ANVPS LIVE CLASS</span><h3>'+escapeHtml(liveInfo.title||"Live Class")+'</h3><p>Live video isi Student Portal mein dekhein.</p></div><span class="pill">LIVE NOW</span></div><div class="live-video-frame"><iframe src="'+escapeAttr(videoEmbedUrl(liveInfo.youtubeUrl)||"")+'" title="ANVPS Live Class" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div><form id="liveQuestionForm" class="test-builder"><label>Apna sawal bhejein<textarea id="liveQuestionText" rows="3" maxlength="800" required placeholder="Teacher se apna sawal yahan poochhein..."></textarea></label><button class="save-test-btn" type="submit">Send Question</button><div id="liveQuestionMessage" class="message" aria-live="polite"></div></form>':'<div class="section-heading"><div><span class="live-camera-icon"><svg class="live-camera-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg></span><span class="section-kicker">ANVPS LIVE CLASS</span><h3>Live Class</h3><p>Abhi aapki class ke liye koi live class nahi chal rahi hai.</p></div></div>';
  if(liveAllowed)liveCard.querySelector("#liveQuestionForm").addEventListener("submit",async ev=>{ev.preventDefault();const btn=liveCard.querySelector('[type="submit"]'),msg=$("liveQuestionMessage"),value=$("liveQuestionText").value.trim();if(!value)return;btn.disabled=true;try{await setDoc(doc(collection(db,"liveQuestions")),{studentId:user.uid,studentName:data.name||user.email||"Student",className:data.className||"",liveId:"current",message:value,createdAt:serverTimestamp()});$("liveQuestionText").value="";msg.textContent="Aapka sawal Admin ko bhej diya gaya hai.";msg.className="message success";}catch(err){msg.textContent="Sawal nahi bheja gaya: "+err.message;msg.className="message error";}finally{btn.disabled=false;}});
  feeGuideCard.after(liveCard);
  const studentCards=[...document.querySelectorAll("#dashboard .dash-card")];mountPageNavigation([{name:"Overview",nodes:[]},{name:"My Tests",nodes:[studentCards[0]]},{name:"Study Material",nodes:[studentCards[1]]},{name:"My Videos",nodes:[studentCards[2]]},{name:"My Results",nodes:[studentCards[3]]},{name:"Notices",nodes:[studentCards[4]]},{name:"My Profile",nodes:[studentCards[5]]},{name:"Fee Payment",nodes:[feeCard]},{name:"Payment Guide",nodes:[feeGuideCard]},{name:"Live Class",nodes:[liveCard]}]);bindLogout();document.querySelectorAll("[data-result-toggle]").forEach(b=>b.onclick=()=>{const card=b.closest(".student-result-card"),detail=card?.querySelector(".student-result-detail");if(!detail)return;detail.hidden=!detail.hidden;b.textContent=detail.hidden?"View question details":"Hide question details";});document.querySelectorAll("[data-result-print]").forEach(b=>b.onclick=()=>{const card=b.closest(".student-result-card");if(!card)return;document.querySelector(".portal-home-screen")?.setAttribute("hidden","");const pages=document.querySelector("#dashboard .app-pages"),resultPage=pages?.querySelector('.app-page[data-page="My Results"]');if(pages&&resultPage){pages.hidden=false;pages.querySelectorAll(".app-page").forEach(p=>p.classList.toggle("active",p===resultPage));}document.querySelectorAll(".student-result-card").forEach(c=>c.classList.remove("print-target"));card.classList.add("print-target");card.querySelector(".student-result-detail")?.removeAttribute("hidden");document.body.classList.add("print-student-result");window.print();window.onafterprint=()=>{document.body.classList.remove("print-student-result");card.classList.remove("print-target");};});document.querySelectorAll("[data-start-test]").forEach(b=>b.onclick=()=>startTest(b.dataset.startTest));document.querySelectorAll("[data-material-url]").forEach(b=>b.onclick=()=>{if(b.dataset.materialUrl)window.open(b.dataset.materialUrl,"_blank","noopener");});
 // OPEN buttons use the original Google Drive file link directly.
 async function startTest(id){
 const t=tests.find(x=>x.id===id),qs=t&&t.questions||[];if(!t||!qs.length)return alert("Is test mein questions available nahi hain.");
 if(done.has(id))return alert("Aap ye test pehle submit kar chuke hain.");
 const testEnd=t.liveUntil?(t.liveUntil.toDate?t.liveUntil.toDate().getTime():new Date(t.liveUntil).getTime()):Infinity;
 if(Date.now()>=testEnd)return alert("Test ka samay samapt ho gaya hai.");
 const attemptId=id+"_"+user.uid,attemptRef=doc(db,"attempts",attemptId);let snap=await getDoc(attemptRef),attempt=snap.exists()?snap.data():null;
 if(attempt&&attempt.status!=="inProgress")return alert("Aap ye test pehle submit kar chuke hain.");
 if(!attempt){await setDoc(attemptRef,{studentId:user.uid,studentName:data.name,className:data.className,testId:id,testTitle:t.title||"Test",answers:qs.map(()=>-1),status:"inProgress",startedAt:serverTimestamp(),createdAt:serverTimestamp()});snap=await getDoc(attemptRef);attempt=snap.data();}
 const startedAt=attempt.startedAt?.toMillis?attempt.startedAt.toMillis():Date.now(),personalEnd=startedAt+Math.min(30,Number(t.duration||30))*60000,hardEnd=Math.min(personalEnd,testEnd);
 if(Date.now()>=hardEnd){await setDoc(attemptRef,{status:"submitted",submittedAt:serverTimestamp(),autoSubmitted:true},{merge:true});done.add(id);alert("Test ka samay samapt. Attempt auto-submit kar diya gaya.");return home();}
 let finished=false,clock=null,saving=Promise.resolve();const fmt=n=>String(Math.floor(Math.max(0,n)/60)).padStart(2,"0")+":"+String(Math.max(0,n)%60).padStart(2,"0");
 showDashboard(shell(escapeHtml(t.title||"MCQ Test"),escapeHtml(t.subject||"")+" · Maximum 30 minutes",'<div class="test-live-head"><span class="pill">TEST IN PROGRESS</span><strong id="studentTestTimer"></strong></div><p class="resource-note">Test ko beech mein band na karein. Samay khatam hote hi available answers submit ho jayenge.</p><form id="studentAttemptForm">'+qs.map((q,i)=>'<section class="dash-card"><span class="section-kicker">QUESTION '+(i+1)+' / '+qs.length+'</span><h3>'+escapeHtml(q.question||"")+'</h3><div class="student-options">'+(q.options||[]).map((o,k)=>'<label><input type="radio" name="answer'+i+'" value="'+k+'" '+(Number(attempt.answers?.[i])===k?'checked':'')+'><span><b>'+String.fromCharCode(65+k)+'.</b> '+escapeHtml(o)+'</span></label>').join("")+'</div></section>').join("")+'<button class="save-test-btn" type="submit">Submit Test</button></form>'));
 const form=$("studentAttemptForm");
 async function submit(auto){if(finished)return;finished=true;if(clock)clearInterval(clock);const answers=qs.map((q,i)=>{const v=form.querySelector('input[name="answer'+i+'"]:checked');return v?Number(v.value):-1;});try{await saving;await setDoc(attemptRef,{answers,submittedAt:serverTimestamp(),autoSubmitted:auto,status:"submitted"},{merge:true});done.add(id);alert(auto?"Time over. Test automatically submitted.":"Test successfully submitted.");home();}catch(err){finished=false;alert("Submit nahi hua: "+err.message);}}
 form.addEventListener("change",ev=>{if(ev.target.matches('input[type="radio"]')){const i=Number(ev.target.name.replace("answer","")),v=Number(ev.target.value);attempt.answers[i]=v;saving=saving.then(()=>setDoc(attemptRef,{answers:attempt.answers},{merge:true})).catch(err=>alert("Answer save nahi hua: "+err.message));}});
 form.onsubmit=ev=>{ev.preventDefault();if(Date.now()>=hardEnd)submit(true);else if(confirm("Kya aap test submit karna chahte hain?"))submit(false);};
 const tick=()=>{const personalLeft=Math.ceil((personalEnd-Date.now())/1000),el=$("studentTestTimer");if(el)el.textContent=fmt(personalLeft);if(Date.now()>=hardEnd)submit(true);};
 tick();clock=setInterval(tick,1000);
 window.onbeforeunload=ev=>{if(!finished){ev.preventDefault();ev.returnValue="Test abhi chal raha hai.";}};
}
}
 home();
}

function videoEmbedUrl(url){
 try{
  const u=new URL(url);
  if(u.protocol!=="https:")return "";
  const host=u.hostname.toLowerCase();
  if(["youtu.be","www.youtube.com","youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(host)){
   let id="";
   if(host==="youtu.be")id=u.pathname.split("/").filter(Boolean)[0]||"";
   else id=u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/)?.[1]||"";
   return /^[A-Za-z0-9_-]{6,}$/.test(id)?"https://www.youtube-nocookie.com/embed/"+id:"";
  }
  if(["drive.google.com","docs.google.com"].includes(host)){
   const parts=u.pathname.split("/"),i=parts.indexOf("file");
   const id=(i>=0&&parts[i+1]==="d"&&parts[i+2])||u.searchParams.get("id")||"";
   return id?"https://drive.google.com/file/d/"+encodeURIComponent(id)+"/preview":"";
  }
  return "";
 }catch{return "";}
}
function videoOpenUrl(url){
 const id=driveFileId(url);
 if(id)return "https://drive.google.com/file/d/"+encodeURIComponent(id)+"/view?usp=sharing";
 try{const u=new URL(url);if(u.protocol==="https:"&&["youtube.com","www.youtube.com","youtu.be","m.youtube.com"].includes(u.hostname.toLowerCase()))return u.href;}catch{}
 return "";
}
function driveFileId(url){
 try{
  const u=new URL(url);
  if(u.protocol!=="https:"||!["drive.google.com","docs.google.com"].includes(u.hostname))return "";
  const parts=u.pathname.split("/");
  const i=parts.indexOf("file");
  if(i>=0&&parts[i+1]==="d"&&parts[i+2])return parts[i+2];
  const id=u.searchParams.get("id");
  return id||"";
 }catch{return "";}
}
function driveImageUrl(url){
 try{
  const u=new URL(String(url||"").trim());if(u.protocol!=="https:")return "";
  const host=u.hostname.toLowerCase();
  if(host==="drive.google.com"||host==="docs.google.com"){
   const parts=u.pathname.split("/");let id="";
   const i=parts.indexOf("d");if(i>=0&&parts[i+1])id=parts[i+1];
   id=id||u.searchParams.get("id")||"";
   if(!/^[A-Za-z0-9_-]{10,}$/.test(id))return "";
   return "https://drive.google.com/thumbnail?id="+encodeURIComponent(id)+"&sz=w2000";
  }
  return u.href;
 }catch{return "";}
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}function escapeAttr(s){return escapeHtml(s);}
onAuthStateChanged(auth,async user=>{if(!user){if(loginScreen)loginScreen.classList.remove("hidden");const dashboard=$("dashboard");if(dashboard)dashboard.classList.add("hidden");return;}if(loginScreen)loginScreen.classList.add("hidden");if(!adminLoginInProgress){try{await routeUser(user);}catch(e){if(loginScreen)loginScreen.classList.remove("hidden");message(isAdminAccount(user)?"adminMessage":"studentMessage",e.message||"Login failed.","error");}}});
window.__ANMOL_PORTAL_READY__=true;
