const course={
  title:"Computational Methods",
  revisionVideo:"", 
  topics:[
    {title:"Topic 1: LSP and iterative Methods",
      video:"https://www.youtube.com/embed/JlVrun_fnPk?si=c0F6MsSLPWNYSDCJ",
      exercise:{instruction:"Pay attention to the following exersises.",images:['./images/lsp_example.png','./images/jacobi_example.png','./images/gs_example.png']},
      homework:{image:"./images/lsp_example.png",Q:["Question 1: Attach the solution for question 1.",
        "Question 2: Attach the solution for question 2."]},
    {title:"Topic 2: Polynomial interpolation",
      video:"https://www.youtube.com/embed/HVxoZhospzE?si=Fhs291hu1HWP2AwQ",
      exercise:{instruction:"Pay attention to the following exersises.",images:['./images/polynomial_example.png','./images/lagrange_example.png','./images/Newton_example.png']},
       homework:{image:"./images/lsp_example.png",Q:["Question 1: Attach the solution for question 1.",
        "Question 2: Attach the solution for question 2."]},
    {title:"Topic 3: Best approximation",
      video:"https://www.youtube.com/embed/-IAXva06dNY?si=Fl9_RWa5PvRqjugf",
     exercise:{instruction:"Pay attention to the following exersises.",images:['./images/laguerre_example.jpg']},
       homework:{image:"./images/lsp_example.png",Q:["Question 1: Attach the solution for question 1.",
        "Question 2: Attach the solution for question 2."]},
  ]
};

const $=id=>document.getElementById(id), DB_NAME="cmPhotos", STORE="photos", SESSION_KEY="cmStudentSession", KEY_SECTION="cmStudentSection", PROGRESS_KEY="cmStudentProgress";
let student="",section="",pages=[],pageIndex=0,db;
const b64bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

const sections=["3c","3d"];
const students = [["Abebe","kebe"],["Adane", "helen"]];

async function loadStudentList(studentsFile) {
  const response = await fetch(studentsFile);
  const list = await response.json();
  return  list;  
}
async function populateStudents(fn,i) {
  const std = await loadStudentList(fn+".json"); 
  const data = typeof std === 'string' ? JSON.parse(std) : std;
  students[i]=[];
  data.forEach(n =>{students[i].push(n.name)});
}
  
sections.forEach((sec,i) => {
  const option = new Option(sec);
  $("studSection").add(option);

  populateStudents(sec,i);
});

$("studSection").addEventListener("change", (event) => {
    const selectedValue = event.target.value;
    section = event.target.options[event.target.selectedIndex].text;
    studList=students[sections.indexOf(section)];
    $("studentName").innerHTML = "";;
    studList.forEach(name => {
      const option = new Option(name, name.toLowerCase());
      $("studentName").add(option);
    });
});  

function openDB(){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open(DB_NAME,1);
    r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:"id"});
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  }

function allPhotos(){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE,"readonly").objectStore(STORE).getAll();
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  }

function putPhoto(x){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE,"readwrite").objectStore(STORE).put(x);
    r.onsuccess=resolve;r.onerror=()=>reject(r.error);});
  }

function removePhoto(id){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE,"readwrite").objectStore(STORE).delete(id);
    r.onsuccess=resolve;r.onerror=()=>reject(r.error);});
  }

function buildPages(){
  pages=[{type:"revision",title:"Last class revision and algorithm to a code"}];
  course.topics.forEach((t,i)=>pages.push(
    {type:"video",topic:i,title:t.title+" - Video"},
    {type:"exercise",topic:i,title:t.title+" - Class exercise"},
    {type:"homework",topic:i,title:t.title+" - Homework"}));
  pages.push({type:"summary",title:"Final summary"});
}

function saveProgress(){
  localStorage.setItem(PROGRESS_KEY,JSON.stringify({pageIndex}));
}

$("startLesson").onclick=async()=>{
  student=$("studentName").value;
  section=$("studSection").value;
  if(!student){
    $("rosterMessage").textContent="Please choose your name.";
    return;
  }
  const old=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");
  if(old&&old.student!==student){
    $("rosterMessage").textContent="Another student session is saved in this browser. Reset it before starting a different student.";
    return;
  }
  localStorage.setItem(SESSION_KEY,JSON.stringify({student}));
  localStorage.setItem(KEY_SECTION,JSON.stringify({section}));
  $("studentSelection").hidden=true
  await startApp();
};

async function startApp(){
  const saved=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");
  if(!saved)
    return;
  student=saved.student;
  $("lesson").hidden=false;
  $("studentLabel").textContent="Student: "+student;
  $("studentSelection").hidden=true
  db=await openDB();
  buildPages();
  const p=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"{}");
  pageIndex=Math.min(Math.max(p.pageIndex||0,0),pages.length-1);
  renderPage();
}

$("backButton").onclick=()=>{
  if(pageIndex>0){
    pageIndex--;
    saveProgress();
    renderPage();
  }
};

$("nextButton").onclick=()=>{
  if(pageIndex<pages.length-1){
    pageIndex++;
    saveProgress();
    renderPage();
  }
};

$("finishButton").onclick=makeWord;

function video(url){
  return url?`
 <iframe class="video" src="${escapeHTML(url)}" title="Lesson video" allowfullscreen></iframe>`:"<p>Video missing.</p>";
  
  //<a href="${escapeHTML(url)}" allowfullscreen>click here to be redirected to the video</a>
}

function image(path,alt=""){
  const img = document.createElement('img');
    img.src = path;
    img.alt = alt;
    //img.width = 700;
    img.style.width = "99%";
    img.style.height = "auto"; 
  return img
}

function escapeHTML(s){
  return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

async function renderPage(){
  const p=pages[pageIndex];
  $("pageTitle").textContent=p.title;
  $("pageContent").innerHTML="";
  $("homeworkArea").hidden=true;
  $("finishButton").hidden=true;
  $("nextButton").hidden=pageIndex===pages.length-1;
  $("backButton").hidden=pageIndex===0;
  $("progressLabel").textContent=`Page ${pageIndex+1} of ${pages.length}`;
  $("progressBar").style.width=`${(pageIndex+1)/pages.length*100}%`;
  if(p.type==="revision")
    $("pageContent").innerHTML=video(course.revisionVideo);
  if(p.type==="video")
    $("pageContent").innerHTML=video(course.topics[p.topic].video);
  if(p.type==="exercise"){
    $("pageContent").textContent=course.topics[p.topic].exercise.instuction; 
    let exs=course.topics[p.topic].exercise.images;
    const fragment = document.createDocumentFragment();
    exs.forEach(i => {
      fragment.appendChild(image(i))
      fragment.appendChild(document.createElement('br'));
     fragment.appendChild(document.createElement('hr'));
    fragment.appendChild(document.createElement('br'));
    });
      
    $("pageContent").appendChild(fragment);
  }
  
  if(p.type==="homework"){ 
    $("homeworkArea").hidden=false;
    let hw=course.topics[p.topic].homework.image;
    $("pageContent").appendChild(image(hw));
    
    await renderHomework(p.topic); 
  }
  
  if(p.type==="summary"){
    const photos=(await allPhotos()).filter(x=>x.student===student);
    $("pageContent").innerHTML=`<p>Well done, ${escapeHTML(student)}. You have reached the end of the lesson.</p>
    <p>uploaded Homeworks: <b>${photos.length}/5</b></p>
    <p>Generate your Word document below, then upload it to Google Classroom.</p>`;
    $("finishButton").hidden=false;
  }
}

async function renderHomework(t){
  const target=$("questionList");
  target.innerHTML="";
  let hwq=course.topics[t].homework.Q
  for(let q=0;q<hwq.length;q++){
    const section=document.createElement("div");
    section.className="question";
    const question=document.createElement("p");
    question.textContent=course.topics[t].homework[q];
    section.append(question);
    const input=document.createElement("input");
    input.type="file";
    input.accept="image/*";
    input.multiple=true;
    input.capture="environment";
    section.append(input);
    const previews=document.createElement("div");
    previews.className="photo-list";
    section.append(previews);
    input.onchange=async()=>{
      for(const file of Array.from(input.files||[])){
        if(file.type.startsWith("image/"))
          await putPhoto(
        {id:student+"|"+t+"|"+q+"|"+crypto.randomUUID(),
        student,
        section,
        topic:t,
        question:q,
        name:file.name,blob:file})
        ;}
      input.value="";
      showPhotos(t,q,previews);};
      await showPhotos(t,q,previews);
      target.append(section);
    }
}

async function showPhotos(t,q,target){
  target.innerHTML="";
  (await allPhotos()).filter(x=>x.student===student&&x.topic===t&&x.question===q).forEach(photo=>{
    const wrap=document.createElement("div");
    wrap.className="photo-item";
    const img=document.createElement("img"),url=URL.createObjectURL(photo.blob);
    img.src=url;
    img.alt=photo.name;
    img.onload=()=>URL.revokeObjectURL(url);
    const btn=document.createElement("button");
    btn.textContent="Remove";
    btn.onclick=async()=>{
      await removePhoto(photo.id);
      showPhotos(t,q,target);
    };
    wrap.append(img,btn);
    target.append(wrap);});
  }

function dimensions(blob){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(blob),img=new Image();
    img.onload=()=>{resolve({w:img.naturalWidth,h:img.naturalHeight});
    URL.revokeObjectURL(url);};
    img.onerror=reject;
    img.src=url;});
  }

async function makeWord(){
  const status=$("statusMessage"),button=$("finishButton");
  if(!window.docx){
    status.textContent="Word export library did not load. Check your internet connection.";
    return;
  }
  button.disabled=true;
  status.textContent="Preparing Word document...";
  try{
    const {Document,Packer,Paragraph,TextRun,HeadingLevel,ImageRun}=
    window.docx,photos=(await allPhotos()).filter(x=>x.student===student),
    content=[new Paragraph({text:course.title,heading:HeadingLevel.TITLE}),
      new Paragraph({children:[new TextRun({text:"Student: ",bold:true}),
        new TextRun(student)]}),
      new Paragraph({children:[new TextRun({text:"Section: ",bold:true}),
        new TextRun(section)]}),
        new Paragraph({text:"Homework submission"})];
    for(let t=0;t<course.topics.length;t++){
      content.push(new Paragraph({
        text:course.topics[t].title,
        heading:HeadingLevel.HEADING_1}));
      for(let q=0;q<course.topics[t].homework.length;q++){
        content.push(new Paragraph({
          text:course.topics[t].homework[q],
          heading:HeadingLevel.HEADING_2}));
          const found=photos.filter(x=>x.topic===t&&x.question===q);
          if(!found.length)
            content.push(new Paragraph({
            text:"No photograph attached."}));
          for(const photo of found){
            const d=await dimensions(photo.blob),scale=Math.min(1,520/d.w,650/d.h);
            content.push(new Paragraph({
              children:[new ImageRun({
                data:new Uint8Array(await photo.blob.arrayBuffer()),
                transformation:{width:Math.round(d.w*scale)
                  ,height:Math.round(d.h*scale)}})]}));
          }
        }
    }
    const doc=new Document({sections:[{children:content}]});
    const blob=await Packer.toBlob(doc);
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;
    a.download=student.replace(/[^a-z0-9_-]/gi,"_")+"_"+section+"_Computational_Methods.docx";
    a.click();
    URL.revokeObjectURL(url);
    status.textContent="Word document generated. Upload it to Google Classroom.";
  }catch(e){
    console.error(e);
    status.textContent="Could not generate the Word document. Please try again.";}
    finally{
      button.disabled=false;
    }
  }
// Restore the saved session after a refresh. The student selector remains locked.
(async()=>{
  const saved=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");
  if(saved&&saved.student)await startApp();})();

