const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
const path=require("path");
const multer = require("multer");
const XLSX = require("xlsx");

const upload = multer({ dest: "uploads/" });

const app=express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/mrcetDB")
.then(()=>console.log("MongoDB Connected"));

app.use(express.static(path.join(__dirname,"../frontend")));

app.get("/",(req,res)=>{
 res.sendFile(path.join(__dirname,"../frontend/index.html"));
});

const User = mongoose.model("User",{
  name:String,
  userId:{ type:String, unique:true },
  password:String,
  role:String
});

const Event = mongoose.model("Event",{
  name:String,
  date:String,
  venue:String,
  createdBy:String,      // creator volunteer
  managers:[String]      // other allowed volunteers
});

const Registration = mongoose.model("Registration",{eventId:String,studentId:String});

const Review = mongoose.model("Review",{
  eventId:String,
  studentId:String,
  reviewText:String
});

const Suggestion = mongoose.model("Suggestion",{
  eventId:String,
  studentId:String,
  suggestionText:String,
  status:{
    type:String,
    default:"new"   // new | sent | approved | rejected
  }
});


app.post("/signup", async(req,res)=>{

  const {name,userId,password} = req.body;

  const exists = await User.findOne({userId});
  if(exists){
    return res.status(400).json({message:"User exists"});
  }

  const user = await User.create({
    name,
    userId,
    password,
    role:"student"   // force role
  });

  res.json(user);
});

app.post("/adminCreateUser", async(req,res)=>{
  const {name,userId,password,role} = req.body;
  if(role!=="faculty" && role!=="volunteer"){
    return res.status(400).json({message:"Invalid role"});
  }
  const exists = await User.findOne({userId});
  if(exists){
    return res.status(400).json({message:"User exists"});
  }
  const user = await User.create({
    name,
    userId,
    password,
    role
  });
  res.json(user);
});

app.post("/bulkUpload", upload.single("file"), async(req,res)=>{
  const workbook = XLSX.readFile(req.file.path);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet);
  await User.insertMany(data);
  res.json({message:"Bulk users created"});

});



app.post("/login", async(req,res)=>{
  const {userId,password} = req.body;
  try{
    const user = await User.findOne({ userId });
    if(!user){
      return res.status(401).json({message:"Invalid credentials"});
    }
    // check password
    if(user.password !== password){
      return res.status(401).json({message:"Invalid credentials"});
    }
    // send full user data
    res.json({
      name: user.name,
      userId: user.userId,
      role: user.role
    });
  }catch(err){
    console.log(err);
    res.status(500).json({message:"Server error"});
  }
});


app.put("/changePassword", async(req,res)=>{

  const {userId,oldPassword,newPassword} = req.body;

  const user = await User.findOne({
    userId,
    password:oldPassword
  });

  if(!user){

    return res.status(400).json({
      message:"Invalid old password"
    });

  }

  user.password = newPassword;

  await user.save();

  res.json({message:"Password updated"});

});


app.post("/events", async(req,res)=>{
  const {name,date,venue,createdBy,managers} = req.body;
  const event = await Event.create({
    name,
    date,
    venue,
    createdBy,
    managers
  });
  res.json(event);
});


app.get("/events",async(req,res)=>{
 const events=await Event.find();
 res.json(events);
});

app.get("/registrations/:eventId", async(req,res)=>{
  const regs = await Registration.find({
    eventId:req.params.eventId
  });
  const studentIds = regs.map(r => r.studentId);
  const students = await User.find({
    userId: { $in: studentIds }
  });
  res.json(students);
});

app.post("/register", async(req,res)=>{

  const {eventId,studentId} = req.body;
  const exists = await Registration.findOne({eventId,studentId});
  if(exists){
    return res.status(400).json({message:"Already registered"});
  }
  const reg = await Registration.create({eventId,studentId});

  res.json(reg);

});
app.delete("/cancelRegistration", async(req,res)=>{
  const {eventId,studentId}=req.body;

  await Registration.findOneAndDelete({
    eventId,
    studentId
  });

  res.json({message:"Cancelled"});
});


app.get("/volunteerReviews/:volId", async(req,res)=>{
  const volId = req.params.volId;
  const events = await Event.find({
    $or:[
      {createdBy:volId},
      {managers:volId}
    ]
  });
  const eventIds = events.map(e=>e._id);
  const reviews = await Review.find({
    eventId:{ $in:eventIds }
  });
  res.json({events,reviews});
});

app.post("/reviews", async(req,res)=>{
  const {eventId,studentId,reviewText} = req.body;
  const review = await Review.create({
    eventId,
    studentId,
    reviewText
  });
  res.json(review);
});

app.get("/volunteerSuggestions/:volId", async(req,res)=>{
  const volId = req.params.volId;
  const events = await Event.find({
    $or:[
      {createdBy:volId},
      {managers:volId}
    ]
  });
  const eventMap={};
  events.forEach(e=>{
    eventMap[e._id.toString()] = e.name;
  });
  const suggestions = await Suggestion.find({
    eventId:{ $in:Object.keys(eventMap) },
    status:"new"
  });
  const result = suggestions.map(s=>({
    ...s._doc,
    eventName:eventMap[s.eventId]
  }));
  res.json(result);
});

app.put("/sendSuggestion/:id", async(req,res)=>{
  await Suggestion.findByIdAndUpdate(req.params.id,{
    status:"sent"
  });
  res.json({message:"Sent to faculty"});
});

app.delete("/rejectSuggestion/:id", async(req,res)=>{
  await Suggestion.findByIdAndDelete(req.params.id);
  res.json({message:"Rejected"});
});

app.get("/approvalRequests", async(req,res)=>{
  const requests = await Suggestion.find({
    status:"sent"
  });
  res.json(requests);
});


app.post("/suggestions", async(req,res)=>{
  const {eventId,studentId,suggestionText} = req.body;
  const suggestion = await Suggestion.create({
    eventId,
    studentId,
    suggestionText
  });
  res.json(suggestion);
});


app.get("/studentEvents/:studentId", async(req,res)=>{
  const studentId = req.params.studentId;
  // registered events
  const regs = await Registration.find({ studentId });
  const eventIds = regs.map(r => r.eventId);
  // reviews by student
  const reviews = await Review.find({ studentId });
  const reviewedIds = reviews.map(r => r.eventId.toString());
  const events = await Event.find({
    _id: { $in:eventIds }
  });
  // attach reviewed flag
  const result = events.map(e => ({
    ...e._doc,
    reviewed: reviewedIds.includes(e._id.toString())
  }));
  res.json(result);
});

app.get("/eventsForStudent/:studentId", async(req,res)=>{
  const studentId = req.params.studentId;
  const today = new Date();
  const events = await Event.find();
  const regs = await Registration.find({ studentId });
  const registeredIds = regs.map(r => r.eventId.toString());
  // filter expired events
  const filtered = events.filter(e=>{
    const eventDate = new Date(e.date);
    const expireDate = new Date(eventDate);
    expireDate.setDate(expireDate.getDate()+1);
    // show only if NOT expired
    return today <= expireDate;
  });
  const result = filtered.map(e=>({
    ...e._doc,
    registered: registeredIds.includes(
      e._id.toString()
    )
  }));
  res.json(result);
});

app.get("/volunteerApprovalRequests/:volId", async(req,res)=>{

  const volId = req.params.volId;

  // get events volunteer manages
  const events = await Event.find({
    $or:[
      {createdBy:volId},
      {managers:volId}
    ]
  });

  const eventMap = {};

  events.forEach(e=>{
    eventMap[e._id.toString()] = e.name;
  });

  // get suggestions for those events
  const suggestions = await Suggestion.find({
    eventId:{ $in:Object.keys(eventMap) },
    status:{ $in:["sent","approved","rejected"] }
  });

  const result = suggestions.map(s=>({

    ...s._doc,

    eventName:eventMap[s.eventId]

  }));

  res.json(result);

});


app.get("/eventReport/:eventId", async(req,res)=>{
  const eventId = req.params.eventId;
  const event = await Event.findById(eventId);
  if(!event){
    return res.status(404).json({message:"Event not found"});
  }
  const regs = await Registration.find({eventId});
  const reviews = await Review.find({eventId});
  res.json({
    eventName:event.name,
    totalStudents:regs.length,
    reviews
  });
});

app.get("/reportEvents", async(req,res)=>{
  const events = await Event.find();
  res.json(events);
});

app.get("/facultyApprovalRequests", async(req,res)=>{
  const suggestions = await Suggestion.find({
    status:"sent"
  });
  const events = await Event.find();
  const eventMap = {};
  events.forEach(e=>{
    eventMap[e._id.toString()] = e.name;
  });
  const result = suggestions.map(s => ({
    ...s._doc,
    eventName:eventMap[s.eventId]
  }));
  res.json(result);
});

app.put("/approveSuggestion/:id", async(req,res)=>{
  await Suggestion.findByIdAndUpdate(req.params.id,{
    status:"approved"
  });
  res.json({message:"Approved"});
});

app.put("/rejectFacultySuggestion/:id", async(req,res)=>{
  await Suggestion.findByIdAndUpdate(req.params.id,{
    status:"rejected"
  });
  res.json({message:"Rejected"});
});


app.delete("/events/:id", async(req,res)=>{
  await Event.findByIdAndDelete(req.params.id);
  res.json({message:"Event deleted"});
});

app.listen(5000,()=>console.log("http://localhost:5000"));
