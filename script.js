let traffic = { north:0, south:0, east:0, west:0 };

function addTraffic(){
    traffic.north=Math.floor(Math.random()*10);
    traffic.south=Math.floor(Math.random()*10);
    traffic.east=Math.floor(Math.random()*10);
    traffic.west=Math.floor(Math.random()*10);
    updateUI();
}

function updateUI(){
    renderCars();
}

function renderCars(){
    ["north","south","east","west"].forEach(dir=>{
        let c=document.getElementById("cars-"+dir);
        c.innerHTML="";
        for(let i=0;i<traffic[dir];i++){
            let car=document.createElement("div");
            car.className="car";
            car.style.top=(i*12)+"px";
            c.appendChild(car);
        }
    });
}

function startSystem(){
    let maxRoad=Object.keys(traffic).reduce((a,b)=>traffic[a]>traffic[b]?a:b);
    setGreen(maxRoad);
}

function setGreen(direction){

    ["north","south","east","west"].forEach(d=>{
        let lights=document.getElementById("signal-"+d).children;
        for(let l of lights) l.classList.remove("active");
        lights[1].classList.add("active"); // yellow
    });

    setTimeout(()=>{
        setSignal(direction);
        moveCars(direction);
        startCountdown(direction,5);
        updateStats(direction);

        fetch("http://localhost:3000/save",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({...traffic,green:direction})
        });

        traffic[direction]=Math.max(0,traffic[direction]-5);
        updateUI();
    },1000);
}

function setSignal(direction){
    ["north","south","east","west"].forEach(d=>{
        let lights=document.getElementById("signal-"+d).children;
        for(let l of lights) l.classList.remove("active");
        lights[0].classList.add("active");
    });

    let lights=document.getElementById("signal-"+direction).children;
    lights[0].classList.remove("active");
    lights[2].classList.add("active");
}

function moveCars(direction){
    let cars=document.getElementById("cars-"+direction).children;

    for(let car of cars){
        if(direction==="north") car.style.transform="translateY(40px)";
        if(direction==="south") car.style.transform="translateY(-40px)";
        if(direction==="east") car.style.transform="translateX(-40px)";
        if(direction==="west") car.style.transform="translateX(40px)";
    }
}

function startCountdown(dir,time){
    let t=time;
    let i=setInterval(()=>{
        document.getElementById("timer-"+dir).innerText=t;
        t--;
        if(t<0) clearInterval(i);
    },1000);
}

function updateStats(dir){
    let total=traffic.north+traffic.south+traffic.east+traffic.west;
    document.getElementById("stats").innerText=
        `Total Cars: ${total} | Active: ${dir}`;
}

function loadData(){
    fetch("http://localhost:3000/data")
    .then(res=>res.json())
    .then(data=>{
        let tb=document.querySelector("#dataTable tbody");
        tb.innerHTML="";
        data.forEach(r=>{
            tb.innerHTML+=`<tr>
            <td>${r.id}</td><td>${r.north}</td><td>${r.south}</td>
            <td>${r.east}</td><td>${r.west}</td>
            <td>${r.green_signal}</td><td>${r.created_at}</td></tr>`;
        });
    });
}

function loadChart(){
    fetch("http://localhost:3000/data")
    .then(res=>res.json())
    .then(data=>{
        new Chart(document.getElementById("trafficChart"),{
            type:'line',
            data:{
                labels:data.map(d=>d.id),
                datasets:[
                    {label:'North',data:data.map(d=>d.north)},
                    {label:'South',data:data.map(d=>d.south)},
                    {label:'East',data:data.map(d=>d.east)},
                    {label:'West',data:data.map(d=>d.west)}
                ]
            }
        });
    });
}