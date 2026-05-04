const express=require("express");
const mysql=require("mysql2");
const cors=require("cors");

const app=express();
app.use(cors());
app.use(express.json());

const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"admin",
    database:"traffic_db"
});

db.connect(err=>{
    if(err) throw err;
    console.log("MySQL Connected");
});

app.post("/save",(req,res)=>{
    let {north,south,east,west,green}=req.body;
    db.query(
        "INSERT INTO traffic_log(north,south,east,west,green_signal) VALUES (?,?,?,?,?)",
        [north,south,east,west,green],
        ()=>res.send("saved")
    );
});

app.get("/data",(req,res)=>{
    db.query("SELECT * FROM traffic_log",(err,result)=>{
        res.json(result);
    });
});

app.listen(3000,()=>console.log("Server running"));