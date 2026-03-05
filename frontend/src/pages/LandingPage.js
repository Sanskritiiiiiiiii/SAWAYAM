import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API } from "../App";

import WorkerImage from "../assets/Women-GigWorker.jpg";
import ProtectionImage from "../assets/protection.jpg";

import {
ShieldCheck,
ArrowRight,
BadgeCheck,
IndianRupee,
MapPin,
Clock,
ChevronLeft,
ChevronRight
} from "lucide-react";

import Navbar from "../components/Navbar";
import { Button } from "../components/ui/button";

const LandingPage = () => {

const [jobs,setJobs] = useState([]);
const ribbonRef = useRef(null);
const posRef = useRef(0);
const animRef = useRef(null);


// -------- FETCH JOBS --------
useEffect(()=>{
axios.get(`${API}/jobs`)
.then(res=>setJobs(res.data))
.catch(()=>{});
},[]);


// -------- SMOOTH LOOP ANIMATION --------
const startAnim = ()=>{

const animate = ()=>{

posRef.current -= 0.4;

if(ribbonRef.current){

ribbonRef.current.style.transform =
`translateX(${posRef.current}px)`;

if(Math.abs(posRef.current) >= ribbonRef.current.scrollWidth/2){
posRef.current = 0;
}

}

animRef.current = requestAnimationFrame(animate);
};

animRef.current = requestAnimationFrame(animate);
};

const stopAnim = ()=>{
cancelAnimationFrame(animRef.current);
};


// -------- ARROW SCROLL --------
const manualScroll = (val)=>{
stopAnim();
posRef.current += val;
startAnim();
};


// -------- START --------
useEffect(()=>{
if(jobs.length>0){
startAnim();
}
return ()=>stopAnim();
},[jobs]);


return (

<div className="min-h-screen bg-[#FFFBF7]">

<Navbar/>

{/* HERO */}
<section className="py-20 md:py-28 bg-gradient-to-br from-orange-50 via-white to-teal-50">
<div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-12 gap-12 items-center">

<div className="lg:col-span-7">

<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold mb-6">
<ShieldCheck className="h-4 w-4"/>
Trusted Gig Marketplace
</div>

<h1 className="text-4xl md:text-6xl font-extrabold mb-6">
Find Nearby Jobs <br/>
<span className="text-[#EA580C]">Work Instantly</span>
</h1>

<p className="text-lg text-muted-foreground mb-8 max-w-xl">
Browse daily nearby gigs and start earning instantly.
</p>

{/* ✅ FIND WORK + HIRE WORKERS BUTTON */}
<div className="flex gap-4">

<Link to="/login?role=worker">
<Button className="btn-primary gap-2">
Find Work
<ArrowRight className="h-5 w-5"/>
</Button>
</Link>

<Link to="/login?role=employer">
<Button className="btn-secondary gap-2">
Hire Workers
<ArrowRight className="h-5 w-5"/>
</Button>
</Link>

</div>

</div>

<div className="lg:col-span-5">
<img src={WorkerImage} className="rounded-2xl shadow-2xl"/>
</div>

</div>
</section>



{/* JOB RIBBON */}
<section className="py-20 bg-white">

<div className="max-w-7xl mx-auto px-4 relative">

<h2 className="text-3xl md:text-4xl font-bold mb-10">
Nearby Jobs Available Now
</h2>

{/* LEFT */}
<button
onClick={()=>manualScroll(300)}
className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-3 rounded-full hover:scale-110 transition"
>
<ChevronLeft/>
</button>

{/* RIGHT */}
<button
onClick={()=>manualScroll(-300)}
className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg p-3 rounded-full hover:scale-110 transition"
>
<ChevronRight/>
</button>

<div className="overflow-hidden h-[320px]">

<div
ref={ribbonRef}
className="flex gap-6"
style={{width:"max-content"}}
>

{[...jobs,...jobs].map((job,index)=>(
<JobCard key={index} job={job}/>
))}

</div>

</div>

</div>

</section>



{/* SAFETY SECTION */}
<section className="py-24 bg-white">
<div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-16 items-center">

<img src={ProtectionImage} className="rounded-2xl shadow-2xl"/>

<div>
<h2 className="text-3xl md:text-4xl font-bold mb-6">
Every Job Comes With
<span className="text-[#EA580C]"> Built-In Protection</span>
</h2>

<p className="text-muted-foreground">
When you accept a job on SWAYAM, safety monitoring activates automatically
including SOS alerts and incident reporting support.
</p>
</div>

</div>
</section>



{/* CTA */}
<section className="py-20 bg-[#0F766E] text-center text-white">
<h2 className="text-3xl md:text-4xl font-bold mb-6">
Start Your Gig Journey Today
</h2>

<p className="text-lg mb-8">
Join thousands earning daily through nearby flexible gigs
</p>

<Link to="/login">
<Button className="bg-white text-[#0F766E] h-14 px-10 rounded-full font-bold text-lg">
Get Started
</Button>
</Link>
</section>

</div>
);
};

export default LandingPage;



// -------- JOB CARD --------
const JobCard = ({job}) => (

<div className="bg-[#FFF7ED] rounded-2xl p-6 shadow hover:shadow-xl transition min-w-[300px]">

<span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full flex items-center gap-1 mb-3 w-fit">
<BadgeCheck className="h-4 w-4"/>
Verified
</span>

<h3 className="text-lg font-semibold mb-3">
{job.title}
</h3>

<div className="text-sm space-y-2 mb-4">

<p className="flex items-center gap-2">
<IndianRupee className="h-4 w-4"/>
{job.salary || 500}
</p>

<p className="flex items-center gap-2">
<MapPin className="h-4 w-4"/>
{job.location || "Nearby"}
</p>

<p className="flex items-center gap-2">
<Clock className="h-4 w-4"/>
{job.start_time || "Today"}
</p>

</div>

<Button className="w-full btn-primary">
Accept Job
</Button>

</div>
);
