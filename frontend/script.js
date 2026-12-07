const API = "http://localhost:5000";
let currentUser = null;
// const studentId = currentUser.userId;

/* =================================================
   LOGIN ↔ SIGNUP SWITCH
================================================= */

function showMessage(text,type="success"){
  const msg=document.getElementById("uiMessage");
  msg.innerText=text;
  msg.className="ui-message "+type;
  msg.classList.remove("hidden");

  setTimeout(()=>{
    msg.classList.add("hidden");
  },2500);
}

function showSignup() {
  document.getElementById("loginCard").classList.add("hidden");
  document.getElementById("signupCard").classList.remove("hidden");
}

function showLogin() {
  document.getElementById("signupCard").classList.add("hidden");
  document.getElementById("loginCard").classList.remove("hidden");
}

/* =================================================
   SIGNUP
================================================= */

async function signup(){
  const name = document.getElementById("signupName").value.trim();
  const userId = document.getElementById("signupId").value.trim();
  const password = document.getElementById("signupPass").value;
  const role = document.getElementById("signupRole").value;
  if(!name || !userId || !password){
    showMessage("Fill all fields","error");
    return;
  }
  /* ===== PASSWORD VALIDATION ===== */
  if(password.length < 8){
    showMessage("Password must be at least 8 characters long","error");
    return;
  }
  const res = await fetch(API+"/signup",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({
      name,
      userId,
      password,
      role
    })
  });
  if(!res.ok){
    showMessage("Registered successfully!","error");

    return;
  }
  showMessage("Registered successfully");
}

/* =================================================
   LOGIN
================================================= */
async function login(){
  try{
    const userId = document.getElementById("regId").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    if(!userId || !password){
      showMessage("Fill all fields","error");
      return;
    }
    const res = await fetch("http://localhost:5000/login",{
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body:JSON.stringify({
        userId,
        password,
        role
      })
    });
    if(!res.ok){
      showMessage("Invalid credentials","error");
      return;
    }
    const data = await res.json();
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");
    currentUser = data;
    document.getElementById("usernameDisplay").innerText = data.name;

    loadDashboard(data.role);
  }catch(err){
    console.log(err);
    showMessage("Login error","error");
  }
}

/* =================================================
   DASHBOARD ACTIONS
================================================= */

function loadDashboard(role) {
  const title = document.getElementById("roleTitle");
  const container = document.getElementById("actionsContainer");
  container.innerHTML = "";
  title.innerText = role.toUpperCase()+" DASHBOARD";
  let actions=[];
  /* ===== STUDENT ===== */
  if(role==="student"){
    actions=[
      {name:"Register Events",icon:"fa-calendar-check",page:showRegisterPage},
      {name:"Give Reviews",icon:"fa-star",page:showReviewPage},
      {name:"Suggestions",icon:"fa-lightbulb",page:showSuggestionPage}
    ];
  }
  /* ===== VOLUNTEER ===== */
if(role==="volunteer"){
  actions=[
    {name:"Create Event",icon:"fa-plus-circle",page:showCreateEventPage},
    {name:"Manage Registrations",icon:"fa-users",page:showManagePage},
    {name:"View Reviews",icon:"fa-star",page:showVolunteerReviews},
    {name:"View Suggestions",icon:"fa-lightbulb",page:showVolunteerSuggestions},
    {name:"Request Approval",icon:"fa-paper-plane",page:showApprovalPage}
  ];
}
  /* ===== FACULTY ===== */
  if(role==="faculty"){
    actions=[
      {name:"Approve Events",icon:"fa-check-circle",page:showFacApprovalPage},
      {name:"Monitor Events",icon:"fa-eye",page:showMonitorPage},
      {name:"Reports",icon:"fa-chart-bar",page:showReportPage}
    ];
  }
  if(role==="admin"){
    actions=[
      {name:"Create Faculty",icon:"fa-user-plus",page:showCreateFaculty},
      {name:"Create Volunteer",icon:"fa-user-plus",page:showCreateVolunteer},
      {name:"Bulk Upload Users",icon:"fa-file-upload",page:showBulkUpload}
      ];
  }


  actions.forEach(a=>{
    const btn=document.createElement("button");
    btn.className="action-card";
    btn.innerHTML=`<i class="fa-solid ${a.icon}"></i> ${a.name}`;
    btn.onclick=a.page;
    container.appendChild(btn);
  });
}

/* =================================================
   PAGE LOADER
================================================= */
function loadPage(html){
  const modal = document.getElementById("globalModal");
  const body = document.getElementById("modalBody");
  body.innerHTML = html;
  modal.classList.remove("hidden");
}
function closeModal(){
  document.getElementById("globalModal").classList.add("hidden");
}

function openProfileModal(){
  loadPage(`
    <h3>User Profile</h3>
    <p><strong>Name:</strong> ${currentUser.name}</p>
    <p><strong>ID:</strong> ${currentUser.userId}</p>
    <p><strong>Role:</strong> ${currentUser.role}</p>
    <hr>
    <button class="btn"
      onclick="openChangePassword()">
      Change Password
    </button>
    <br><br>
    <button class="btn logout-btn"
      onclick="logoutUser()">
      Logout
    </button>
  `);
}

function openChangePassword(){

  loadPage(`

    <h3>Change Password</h3>

    <input id="oldPass"
      type="password"
      placeholder="Current Password">

    <input id="newPass"
      type="password"
      placeholder="New Password">

    <button class="btn"
      onclick="changePassword()">

      Update Password

    </button>

  `);

}

async function changePassword(){

  const oldPass =
    document.getElementById("oldPass").value;

  const newPass =
    document.getElementById("newPass").value;

  if(!oldPass || !newPass){

    showMessage("Fill all fields","error");
    return;

  }

  if(newPass.length < 8){

    showMessage("Password must be 8+ chars","error");
    return;

  }

  const res = await fetch(API+"/changePassword",{

    method:"PUT",

    headers:{ "Content-Type":"application/json" },

    body:JSON.stringify({

      userId:currentUser.userId,

      oldPassword:oldPass,

      newPassword:newPass

    })

  });

  if(!res.ok){

    showMessage("Old password incorrect","error");
    return;

  }

  showMessage("Password updated");

  closeModal();

}


/* =================================================
   Admin PAGES
================================================= */

function showCreateFaculty(){
  loadPage(`
    <h3>Create Faculty</h3>
    <input id="facName" placeholder="Name">
    <input id="facId" placeholder="Faculty ID">
    <input id="facPass" type="password" placeholder="Password">
    <button class="btn" onclick="createUser('faculty')">
      Create Faculty
    </button>
  `);
}

function showCreateVolunteer(){
  loadPage(`
    <h3>Create Volunteer</h3>
    <input id="facName" placeholder="Name">
    <input id="facId" placeholder="Volunteer ID">
    <input id="facPass" type="password" placeholder="Password">
    <button class="btn" onclick="createUser('volunteer')">
      Create Volunteer
    </button>
  `);
}

async function createUser(role){
  const name=document.getElementById("facName").value.trim();
  const userId=document.getElementById("facId").value.trim();
  const password=document.getElementById("facPass").value;
  if(!name||!userId||!password){
    showMessage("Fill all fields","error");
    return;
  }
  const res=await fetch(API+"/adminCreateUser",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({ name,userId,password,role })
  });
  if(!res.ok){
    showMessage("Error creating user","error");
    return;
  }
  showMessage(role+" created successfully");
}

function showBulkUpload(){

  loadPage(`

    <h3>Bulk Upload Users</h3>

    <input type="file" id="bulkFile">

    <button class="btn" onclick="uploadFile()">
      Upload
    </button>

  `);

}
async function uploadFile(){
  const fileInput = document.getElementById("bulkFile");
  if(!fileInput){
    showMessage("File input not found","error");
    return;
  }
  if(fileInput.files.length === 0){
    showMessage("Please select file","error");
    return;
  }
  const file = fileInput.files[0];
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(API+"/bulkUpload",{
    method:"POST",
    body:formData
  });

  if(!res.ok){
    showMessage("Upload failed","error");
    return;
  }
  showMessage("Users uploaded successfully");
  closeModal();
}



/* =================================================
   STUDENT PAGES
================================================= */

async function showRegisterPage(){
  const studentId = currentUser.userId;

  const res =
    await fetch(API+"/eventsForStudent/"+studentId);
  const events = await res.json();
  if(events.length === 0){
    loadPage(`<h3>No events yet</h3>`);
    return;
  }
  let list = events.map(e => `
    <div class="review-row">
      <div class="review-info">
        <strong>${e.name}</strong><br>
        ${e.date}
      </div>
      ${
        e.registered
        ?
        `<button class="btn cancel-btn"
          onclick="cancelRegistration('${e._id}')">
          Cancel
        </button>`
        :
        `<button class="btn"
          onclick="registerStudent('${e._id}')">
          Register
        </button>`
      }
    </div>
  `).join("");
  loadPage(`<h3>Available Events</h3>${list}`);
}

async function registerStudent(eventId){
  const studentId = currentUser.userId;
  const res = await fetch(API+"/register",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({
      eventId,
      studentId
    })
  });
  if(!res.ok){
    showMessage("Registration failed","error");
    return;
  }
  showMessage("Registered successfully!");
  showRegisterPage();
}

async function showReviewPage(){
  const studentId = currentUser.userId;
  const res = await fetch(API+"/studentEvents/"+studentId);
  const events = await res.json();
  if(events.length === 0){
    loadPage(`<h3>No events available for review</h3>`);
    return;
  }
  const today = new Date();
  let list = events.map(e=>{
  const enabled = today >= new Date(e.date);
  return `
    <div class="review-row">
      <div class="review-info">
        <strong>${e.name}</strong><br>
        <span>${e.date}</span>
      </div>
      ${
        e.reviewed
        ?
        `<span class="reviewed-badge">✓ Reviewed</span>`
        :
        `<button class="btn"
           ${!enabled ? "disabled" : ""}
           onclick="openReviewPopup('${e._id}','${e.name}','${e.date}')">
           Review
         </button>`
      }
    </div>
  `;
}).join("");
  loadPage(`<h3>Select Event to Review</h3>${list}`);
}

function openReviewPopup(id,name,date){
  loadPage(`
    <h3>${name}</h3>
    <p>${date}</p>
    <textarea id="reviewText"
      class="textA"
      placeholder="Write review..."></textarea>
    <button class="btn"
      onclick="submitReview('${id}')">
      Post Review
    </button>
  `);
}

async function submitReview(eventId){
  const studentId = currentUser.userId;
  const text =
    document.getElementById("reviewText").value.trim();
  if(!text){
    showMessage("Write something","error");
    return;
  }
  const res = await fetch(API+"/reviews",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({
      eventId,
      studentId,
      reviewText:text
    })
  });
  if(!res.ok){
    showMessage("Error saving review","error");
    return;
  }
  showMessage("Review submitted");
  // reload list automatically
  showReviewPage();
}

async function showSuggestionPage(){
  const studentId = currentUser.userId;
  const res =
    await fetch(API+"/studentEvents/"+studentId);
  const events = await res.json();
  if(events.length === 0){
    loadPage(`<h3>No events available</h3>`);
    return;
  }
  const today = new Date();
  let list = events.map(e=>{
    const eventDate = new Date(e.date);
    // remove after event + 1 day
    const expireDate = new Date(eventDate);
    expireDate.setDate(expireDate.getDate()+1);
    const allowed = today <= expireDate;
    if(!allowed) return "";
    return `
      <div class="review-row">

        <div class="review-info">
          <strong>${e.name}</strong><br>
          ${e.date}
        </div>

        <button class="btn"
          onclick="openSuggestionPopup('${e._id}','${e.name}')">

          Suggest

        </button>

      </div>
    `;

  }).join("");

  loadPage(`<h3>Submit Suggestion</h3>${list}`);

}

function openSuggestionPopup(eventId,name){

  loadPage(`

    <h3>${name}</h3>

    <textarea id="suggestText"
      class="textA"
      placeholder="Write suggestion..."></textarea>

    <button class="btn"
      onclick="sendSuggestion('${eventId}')">

      Submit Suggestion

    </button>

  `);

}

async function sendSuggestion(eventId){

  const studentId = currentUser.userId;


  const text =
    document.getElementById("suggestText").value.trim();

  if(!text){

    showMessage("Write something","error");
    return;

  }

  const res = await fetch(API+"/suggestions",{

    method:"POST",

    headers:{ "Content-Type":"application/json" },

    body:JSON.stringify({

      eventId,
      studentId,
      suggestionText:text

    })

  });

  if(!res.ok){
    showMessage("Error saving suggestion","error");
    return;
  }
  showMessage("Suggestion submitted");
  // return to list (NOT removed)
  showSuggestionPage();

}

async function cancelRegistration(eventId){
  const studentId = currentUser.userId;

  try{
    const res = await fetch(API+"/cancelRegistration",{
      method:"DELETE",
      headers:{ "Content-Type":"application/json" },
      body:JSON.stringify({
        eventId,
        studentId
      })
    });

    if(!res.ok){
      showMessage("Unable to cancel registration","error");
      return;
    }

    showMessage("Registration cancelled","success");

    // refresh UI
    showRegisterPage();

  }catch(err){

    console.log(err);
    showMessage("Server error","error");

  }
}


/* =================================================
   VOLUNTEER
================================================= */
function showCreateEventPage(){
  loadPage(`
    <h3>Create Event</h3>

    <div class="form-group">
      <label>Event Name</label>
      <input id="eventName">
    </div>

    <div class="form-group">
      <label>Date</label>
      <input id="eventDate" type="date">
    </div>

    <div class="form-group">
      <label>Venue</label>
      <input id="eventVenue">
    </div>
    <div class="form-group">
      <label>Additional Volunteer IDs (comma separated)</label>
      <input id="managerIds" placeholder="vol1,vol2">
    </div>
    <button onclick="createNewEvent()">Create Event</button>

  `);

}

async function showManagePage(){

  const userId = currentUser.userId;
  const res = await fetch(API+"/events");

  const events = await res.json();

  const allowed = events.filter(e =>
  e.createdBy === userId ||
  (e.managers && e.managers.includes(userId))
  );

  if(allowed.length === 0){

    loadPage(`<h3>No events you can manage</h3>`);
    return;

  }

  let rows = allowed.map(e => `
    <div class="event-row">
      <div>
        <strong>${e.name}</strong><br>
        ${e.date} | ${e.venue}
      </div>
      <div class="event-actions">
        <button onclick="viewRegistrations('${e._id}')">View Students</button>
        <button onclick="deleteEvent('${e._id}')">Delete</button>
      </div>
    </div>
  `).join("");

  loadPage(`<h3>Manage Events</h3>${rows}`);

}


async function deleteEvent(id){
  const confirmDelete = confirm("Delete this event?");
  if(!confirmDelete) return;
  const res = await fetch(API+"/events/"+id,{
    method:"DELETE"
  });
  if(!res.ok){
    showMessage("Error deleting event","error");
    return;
  }
  showMessage("Event deleted successfully");
  showManagePage(); // reload list
}

async function viewRegistrations(eventId){
  try{
    const res = await fetch(API+"/registrations/"+eventId);
    const students = await res.json();
    if(students.length === 0){
      loadPage(`<h3>No students registered yet</h3>`);
      return;
    }
    let list = students.map(s => `
      <li class="student-row">
        <span class="student-name">${s.name}</span>
        <span class="student-id">${s.userId}</span>
      </li>
    `).join("");
    loadPage(`
      <h3>Registered Students</h3>
      <ul class="student-list">${list}</ul>
    `);
  }catch(err){
    console.error(err);
    showMessage("Error loading students","error");
  }
}

async function createNewEvent(){

  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value.trim();
  const venue = document.getElementById("eventVenue").value.trim();
  const managerInput =
    document.getElementById("managerIds").value.trim();

  /* ===== VALIDATION ===== */

  if(!name || !date || !venue){

    showMessage("Please fill all required fields","error");
    return;

  }

  const managers = managerInput
    ? managerInput.split(",").map(v => v.trim())
    : [];

  const createdBy = currentUser.userId;

  try{

    const res = await fetch(API+"/events",{

      method:"POST",

      headers:{ "Content-Type":"application/json" },

      body:JSON.stringify({
        name,
        date,
        venue,
        createdBy,
        managers
      })

    });

    if(!res.ok){

      showMessage("Error creating event","error");
      return;

    }

    /* ===== SUCCESS ===== */

    closeModal();   // ← now guaranteed to run

    showMessage("Event Created Successfully!","success");

  }catch(err){

    console.log(err);

    showMessage("Server error","error");

  }
}

async function showVolunteerReviews(){
  const volId = currentUser.userId;

  const res = await fetch(API+"/volunteerReviews/"+volId);
  const data = await res.json();
  if(data.reviews.length === 0){
    loadPage(`<h3>No reviews yet</h3>`);
    return;
  }
  let list = data.reviews.map(r => {
    const event = data.events.find(e => e._id === r.eventId);
    return `
      <div class="review-row">
        <div>
          <strong>${event ? event.name : "Event"}</strong><br>
          ${r.reviewText}
        </div>
      </div>
    `;
  }).join("");
  loadPage(`<h3>Event Reviews</h3>${list}`);
}


async function showVolunteerSuggestions(){
  const volId = currentUser.userId;
  const res = await fetch(API+"/volunteerSuggestions/"+volId);
  const data = await res.json();
  if(data.length === 0){
    loadPage(`<h3>No suggestions</h3>`);
    return;
  }
  let list = data.map(s=>`
    <div class="review-row">
      <div>
        <strong>${s.eventName}</strong><br>
        ${s.suggestionText}
      </div>
      <div>
        <button onclick="sendToFaculty('${s._id}')">
          Send
        </button>
        <button onclick="rejectSuggestion('${s._id}')">
          Reject
        </button>
      </div>
    </div>
  `).join("");
  loadPage(`<h3>Suggestions</h3>${list}`);
}

async function sendToFaculty(id){
  await fetch(API+"/sendSuggestion/"+id,{
    method:"PUT"
  });
  showVolunteerSuggestions();
}

async function rejectSuggestion(id){
  await fetch(API+"/rejectSuggestion/"+id,{
    method:"DELETE"
  });
  showVolunteerSuggestions();
}

async function showApprovalPage(){
  const volId = currentUser.userId;
  const res = await fetch(API+"/volunteerApprovalRequests/"+volId);
  const data = await res.json();
  if(data.length === 0){
    loadPage(`<h3>No approval requests</h3>`);
    return;
  }
  let list = data.map(s=>`
    <div class="review-row">
      <div>
        <strong>${s.eventName}</strong><br>
        ${s.suggestionText}
      </div>
      <div class="status-badge">
        ${getStatusLabel(s.status)}
      </div>
    </div>
  `).join("");
  loadPage(`<h3>Approval Requests</h3>${list}`);
}

function getStatusLabel(status){
  if(status==="sent") return "PENDING";
  if(status==="approved") return "ACCEPTED";
  if(status==="rejected") return "REJECTED";
}


/* =================================================
   FACULTY
================================================= */

async function showFacApprovalPage(){

  const res = await fetch(API+"/facultyApprovalRequests");
  const data = await res.json();

  if(data.length === 0){
    loadPage(`<h3>No approval requests</h3>`);
    return;
  }

  let list = data.map(s=>`

    <div class="review-row">

      <div>

        <strong>${s.eventName}</strong><br>

        ${s.suggestionText}

      </div>

      <div>

        <button class="btn"
          onclick="approveSuggestion('${s._id}')">

          Accept

        </button>

        <button class="btn"
          onclick="rejectSuggestionFaculty('${s._id}')">

          Reject

        </button>

      </div>

    </div>

  `).join("");

  loadPage(`<h3>Approval Requests</h3>${list}`);
}

async function approveSuggestion(id){
  await fetch(API+"/approveSuggestion/"+id,{
    method:"PUT"
  });
  showApprovalPage();
}

async function rejectSuggestionFaculty(id){
  await fetch(API+"/rejectFacultySuggestion/"+id,{
    method:"PUT"
  });
  showFacApprovalPage();   // ← correct refresh
}


async function viewEventStudents(eventId){
  const res = await fetch(API+"/registrations/"+eventId);
  const students = await res.json();
  if(students.length === 0){
    loadPage(`<h3>No students registered</h3>`);
    return;
  }
  let list = students.map(s=>`
    <div class="student-row">
      <span class="student-name">${s.name}</span>
      <span class="student-id">${s.userId}</span>
    </div>
  `).join("");
  loadPage(`
    <h3>Registered Students</h3>
    ${list}
  `);
}


async function showMonitorPage(){
  const res = await fetch(API+"/events");
  const events = await res.json();
  const today = new Date();
  const currentEvents = events.filter(e=>{
    const eventDate = new Date(e.date);
    const expireDate = new Date(eventDate);
    expireDate.setDate(expireDate.getDate()+1);
    return today <= expireDate;
  });
  if(currentEvents.length === 0){
    loadPage(`<h3>No active events</h3>`);
    return;
  }
  let list = currentEvents.map(e=>`
    <div class="review-row">
      <div>
        <strong>${e.name}</strong><br>
        ${e.date} | ${e.venue}
      </div>
      <button onclick="viewEventStudents('${e._id}')">
        View Students
      </button>
    </div>
  `).join("");
  loadPage(`<h3>Current Events</h3>${list}`);
}

async function showReportPage(){
  const res=await fetch(API+"/reportEvents");
  const events=await res.json();
  if(events.length===0){
    loadPage(`<h3>No events available</h3>`);
    return;
  }
  let list=events.map(e=>`
    <div class="review-row">
      <div>
        <strong>${e.name}</strong><br>
        ${e.date}
      </div>
      <button onclick="openEventReport('${e._id}')">
        View Report
      </button>
    </div>
  `).join("");
  loadPage(`<h3>Reports</h3>${list}`);
}

async function openEventReport(eventId){
  const res=await fetch(API+"/eventReport/"+eventId);
  const data=await res.json();
  let reviewsHtml = data.reviews.length
  ? data.reviews.map(r=>`
      <div class="review-row">${r.reviewText}</div>
    `).join("")
  : "<p>No reviews</p>";
  loadPage(`
    <h3>${data.eventName}</h3>
    <p><strong>Total Students:</strong> ${data.totalStudents}</p>
    <h4>Reviews</h4>
    ${reviewsHtml}
  `);
}


/* =================================================
   LOGOUT
================================================= */

function logoutUser(){
  /* ===== CLOSE MODAL ===== */
  const modal = document.getElementById("globalModal");
  if(modal){
    modal.classList.add("hidden");
    document.getElementById("modalBody").innerHTML = "";
  }
  /* ===== SWITCH SCREENS ===== */
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("loginPage").classList.remove("hidden");
  /* ===== CLEAR USER INFO ===== */
  document.getElementById("usernameDisplay").innerText = "";
  document.getElementById("actionsContainer").innerHTML = "";
  document.getElementById("roleTitle").innerText = "";
  /* ===== CLEAR LOGIN FIELDS ===== */
  document.getElementById("regId").value = "";
  document.getElementById("password").value = "";
  document.getElementById("role").selectedIndex = 0;
}

