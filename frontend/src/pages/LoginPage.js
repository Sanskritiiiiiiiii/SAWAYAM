import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import WorkerImage from "../assets/Women-GigWorker.jpg";

import {
  ShieldCheck,
  User,
  Briefcase
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { UserContext, API } from "../App";
import { toast } from "sonner";
import { Toaster } from "../components/ui/sonner";

const LoginPage = () => {

  const [role, setRole] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const { login } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {

    if (isRegistering) {

      await axios.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: role
      });

      toast.success("Account created! Please login.");
      setIsRegistering(false);
      return;
    }

    const response = await axios.post("/auth/login", {
      email: formData.email,
      password: formData.password
    });

    localStorage.setItem("swayam_token", response.data.access_token);
    localStorage.setItem("swayam_user", JSON.stringify(response.data.user));

    login(response.data.user);

    toast.success("Logged in!");

    if (response.data.user.role === "worker") {
      navigate("/worker/dashboard");
    } else if (response.data.user.role === "employer") {
      navigate("/employer/dashboard");
    }

  } catch (error) {
    console.log(error.response?.data);
    toast.error("Login failed");
  }
};

  if (!role) {
    return (
      <div className="min-h-screen flex">

        <Toaster position="top-right" />

        <div className="hidden lg:flex w-1/2 bg-[#0F766E] text-white flex-col justify-center px-20">

          <div className="flex items-center gap-2 mb-6">
            <ShieldCheck className="h-8 w-8"/>
            <h1 className="text-2xl font-bold">SWAYAM</h1>
          </div>

          <h2 className="text-4xl font-bold mb-4">
            Work Safely. Earn Freely.
          </h2>

          <p className="text-lg opacity-90 mb-10">
            Join India's trusted gig platform where every job
            comes with built-in safety protection.
          </p>

          <img
            src={WorkerImage}
            alt="worker"
            className="rounded-2xl shadow-xl"
          />

        </div>

        <div className="flex w-full lg:w-1/2 items-center justify-center px-6">

          <div className="max-w-md w-full">

            <h2 className="text-3xl font-bold mb-2">
              Continue as
            </h2>

            <p className="text-muted-foreground mb-8">
              Choose your account type
            </p>

            <div className="space-y-5">

              <RoleCard
                icon={<User />}
                title="Worker"
                desc="Find safe verified gigs"
                onClick={() => setRole("worker")}
              />

              <RoleCard
                icon={<Briefcase />}
                title="Employer"
                desc="Hire trusted workers"
                onClick={() => setRole("employer")}
              />

            </div>

          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen flex">

      <Toaster position="top-right" />

      <div className="flex w-full items-center justify-center px-6">

        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl">

          <h2 className="text-2xl font-bold mb-2">
            {isRegistering ? "Create Account" : "Welcome Back"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            {isRegistering && (
              <FormField
                label="Full Name"
                value={formData.name}
                onChange={(val)=>setFormData({...formData,name:val})}
              />
            )}

            <FormField
              label="Email"
              type="email"
              value={formData.email}
              onChange={(val)=>setFormData({...formData,email:val})}
            />

            {isRegistering && (
              <FormField
                label="Phone"
                value={formData.phone}
                onChange={(val)=>setFormData({...formData,phone:val})}
              />
            )}

            <FormField
              label="Password"
              type="password"
              value={formData.password}
              onChange={(val)=>setFormData({...formData,password:val})}
            />

            <Button type="submit" className="btn-primary w-full">
              {isRegistering ? "Create Account" : "Login"}
            </Button>

          </form>

          {/* SWITCH BETWEEN LOGIN AND SIGNUP */}
          <p className="text-center text-sm mt-4">
            {isRegistering ? "Already have an account?" : "Don't have an account?"}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-teal-600 font-semibold ml-2"
            >
              {isRegistering ? "Login" : "Sign Up"}
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;

const RoleCard = ({icon,title,desc,onClick}) => (
  <div
    onClick={onClick}
    className="border rounded-xl p-6 cursor-pointer hover:shadow-md transition flex justify-between items-center"
  >
    <div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
    {icon}
  </div>
);

const FormField = ({label,type="text",value,onChange}) => (
  <div>
    <Label>{label}</Label>
    <Input
      type={type}
      value={value}
      onChange={(e)=>onChange(e.target.value)}
      className="h-12 bg-stone-50"
      required
    />
  </div>
);