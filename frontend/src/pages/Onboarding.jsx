import React, { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../App";

const Onboarding = () => {

  const { user, onboardingStep, setOnboardingStep } = useContext(UserContext);
  const navigate = useNavigate();

  const role = user?.role;   // ← FIX: read role from context

  const step = onboardingStep || 1;

  const [resume,setResume] = useState(null);
  const [experience,setExperience] = useState("");
  const [workMode,setWorkMode] = useState("");

  const [accountType,setAccountType] = useState("");
  const [address,setAddress] = useState("");
  const [phoneVerified,setPhoneVerified] = useState(false);
  const [businessDoc,setBusinessDoc] = useState(null);

  const progress = (step/5)*100;


  const nextStep = async () => {

    const newStep = step + 1;

    setOnboardingStep(newStep);

    try{
      await axios.post("/onboarding/update",{
        email:user.email,
        step:newStep
      });
    }catch{}

    if(newStep >= 5){

      if(role==="worker"){
        navigate("/worker/dashboard");
      }

      if(role==="employer"){
        navigate("/employer/dashboard");
      }

    }

  };


  const prevStep = () =>{
    setOnboardingStep(step-1);
  };


/* ---------- STEP 1 ---------- */

const Step1 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Welcome to SWAYAM
</h2>

<div className="bg-gray-100 p-4 rounded-xl mb-6">

<p><b>Name:</b> {user?.name}</p>
<p><b>Email:</b> {user?.email}</p>
<p><b>Role:</b> {role}</p>

</div>

<p className="text-gray-600 mb-6">
Let's complete a quick setup to activate your account.
</p>

<div className="flex justify-end">

<button
onClick={nextStep}
className="bg-orange-600 text-white px-6 py-2 rounded-lg"
>
Start Setup →
</button>

</div>

</>
);


/* ---------- WORKER STEP 2 ---------- */

const WorkerStep2 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Resume & Experience
</h2>

<input
type="file"
onChange={(e)=>setResume(e.target.files[0])}
className="mb-4"
/>

<textarea
placeholder="Brief work experience..."
className="w-full border rounded-lg p-3"
value={experience}
onChange={(e)=>setExperience(e.target.value)}
/>

<Buttons/>

</>
);


/* ---------- WORKER STEP 3 ---------- */

const WorkerStep3 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Select Work Mode
</h2>

<div
onClick={()=>setWorkMode("static")}
className={`border p-5 rounded-xl mb-4 cursor-pointer ${
workMode==="static"?"border-orange-500":""
}`}
>
🏠 Static
<p className="text-sm text-gray-500">
Work from fixed location
</p>
</div>

<div
onClick={()=>setWorkMode("dynamic")}
className={`border p-5 rounded-xl cursor-pointer ${
workMode==="dynamic"?"border-orange-500":""
}`}
>
🚗 Dynamic
<p className="text-sm text-gray-500">
Travel based jobs
</p>
</div>

<Buttons/>

</>
);


/* ---------- WORKER STEP 4 ---------- */

const WorkerStep4 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Verification
</h2>

<div className="space-y-4">

<div className="border p-4 rounded-lg flex justify-between">
Phone OTP
<span className="text-green-600">✓ Verified</span>
</div>

<div className="border p-4 rounded-lg flex justify-between">
Government ID
<span className="text-green-600">✓ Verified</span>
</div>

<div className="border p-4 rounded-lg flex justify-between">
Safety Agreement
<span className="text-green-600">✓ Accepted</span>
</div>

</div>

<Buttons/>

</>
);


/* ---------- EMPLOYER STEP 2 ---------- */

const EmployerStep2 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Account Type
</h2>

<div
onClick={()=>setAccountType("personal")}
className={`border p-5 rounded-xl mb-4 cursor-pointer ${
accountType==="personal"?"border-orange-500":""
}`}
>
👤 Personal
<p className="text-sm text-gray-500">
Hire workers occasionally
</p>
</div>

<div
onClick={()=>setAccountType("organization")}
className={`border p-5 rounded-xl cursor-pointer ${
accountType==="organization"?"border-orange-500":""
}`}
>
🏢 Organization
<p className="text-sm text-gray-500">
Hiring for company
</p>
</div>

<Buttons/>

</>
);


/* ---------- EMPLOYER STEP 3 ---------- */

const EmployerStep3 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Confirm Address
</h2>

<input
type="text"
placeholder="Enter business address"
className="w-full border rounded-lg p-3"
value={address}
onChange={(e)=>setAddress(e.target.value)}
/>

<Buttons/>

</>
);


/* ---------- EMPLOYER STEP 4 ---------- */

const EmployerStep4 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Phone Verification
</h2>

<button
onClick={()=>setPhoneVerified(true)}
className="border rounded-lg p-4 w-full"
>
{phoneVerified ? "✓ Phone Verified" : "Verify Phone"}
</button>

<Buttons/>

</>
);


/* ---------- EMPLOYER STEP 5 ---------- */

const EmployerStep5 = ()=>(
<>
<h2 className="text-2xl font-semibold mb-6">
Business Verification
</h2>

<input
type="file"
onChange={(e)=>setBusinessDoc(e.target.files[0])}
/>

<Buttons/>

</>
);


/* ---------- BUTTONS ---------- */

const Buttons = ()=>(
<div className="flex justify-between mt-8">

{step>1 && (

<button
onClick={prevStep}
className="border px-5 py-2 rounded-lg"
>
← Back
</button>

)}

<button
onClick={nextStep}
className="bg-orange-600 text-white px-6 py-2 rounded-lg"
>
Continue →
</button>

</div>
);


/* ---------- STEP RENDER ---------- */

const renderStep = ()=>{

if(step===1) return <Step1/>

if(role==="worker"){

if(step===2) return <WorkerStep2/>
if(step===3) return <WorkerStep3/>
if(step===4) return <WorkerStep4/>

}

if(role==="employer"){

if(step===2) return <EmployerStep2/>
if(step===3) return <EmployerStep3/>
if(step===4) return <EmployerStep4/>
if(step===5) return <EmployerStep5/>

}

return <div>Loading...</div>

}


return(

<div className="min-h-screen bg-gray-50 flex items-center justify-center">

<div className="bg-white p-10 rounded-2xl shadow-md w-[700px]">

<p className="text-gray-500 mb-2">
Step {step} of 5
</p>

<div className="w-full bg-gray-200 h-2 rounded mb-8">

<div
className="bg-orange-500 h-2 rounded"
style={{width:`${progress}%`}}
/>

</div>

{renderStep()}

</div>

</div>

)

};

export default Onboarding;