import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import { UserContext, API } from "../App";
import Calendar from "../components/ui/calendar";

import {
  ShieldCheck,
  Activity,
  Star,
  Briefcase,
  Award,
  Clock
} from "lucide-react";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";

const Compliance = () => {

  const { user } = useContext(UserContext);

  const [stats, setStats] = useState({
    completed_jobs: 0,
    total_jobs: 0,
    in_progress: 0
  });

  const [date, setDate] = useState(new Date());
  const [jobDates, setJobDates] = useState([]);

  const fetchCompliance = async () => {
    try {
      const res = await axios.get(`${API}/dashboard/${user.email}`);
      setStats(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API}/jobs/history`, {
        params: { email: user.email }
      });

      setJobDates(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchCompliance();
    fetchJobs();
  }, [user]);

  const trustScore =
    stats.completed_jobs === 0
      ? 40
      : Math.min(100, 40 + stats.completed_jobs * 10);

  const completionRate =
    stats.total_jobs === 0
      ? 0
      : Math.round((stats.completed_jobs / stats.total_jobs) * 100);

  const radarData = [
    { subject: "Safety", value: 95 },
    { subject: "Punctuality", value: 90 },
    { subject: "Ratings", value: 88 },
    { subject: "Completion", value: completionRate }
  ];

  const trendData = [
    { month: "Jan", score: 72 },
    { month: "Feb", score: 80 },
    { month: "Mar", score: trustScore }
  ];

  const completedDates = jobDates
    .filter(j => j.status === "completed")
    .map(j => new Date(j.date));

  const upcomingDates = jobDates
    .filter(j => j.status === "upcoming")
    .map(j => new Date(j.date));

  return (
    <div className="min-h-screen bg-[#f5efe7]">

      <Navbar />

      {/* GRADIENT HEADER */}
      <div className="bg-gradient-to-r from-[#f6efe7] via-[#f1efe9] to-[#d7e6e7] py-12 mb-10">

        <div className="max-w-7xl mx-auto px-6">

          <p className="text-sm text-slate-600 mb-2">
            Worker Safety Intelligence
          </p>

          <h1 className="text-4xl font-bold text-slate-900">
            Trust & Safety Dashboard
          </h1>

          <p className="text-slate-600 mt-2">
            AI powered insights into worker reliability and safety history
          </p>

        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10">

        {/* TRUST HERO CARD */}

        <div className="bg-white/90 backdrop-blur-md border border-white/40 shadow-lg rounded-2xl p-8 mb-10 flex justify-between items-center">

          <div>

            <p className="text-sm text-slate-500 mb-1">
              AI Worker Safety Trust Score
            </p>

            <h2 className="text-5xl font-bold text-slate-900">
              {trustScore}
              <span className="text-lg text-slate-400"> /100</span>
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Based on job history, punctuality and employer feedback
            </p>

          </div>

          <ShieldCheck className="w-20 h-20 text-teal-600" />

        </div>

        {/* TRUST BREAKDOWN + CERTIFICATE */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <h3 className="font-semibold mb-5 text-slate-700">
              Trust Score Breakdown
            </h3>

            <ProgressRow icon={<ShieldCheck size={16}/>} label="Safety Record" value={95}/>
            <ProgressRow icon={<Clock size={16}/>} label="Punctuality" value={90}/>
            <ProgressRow icon={<Star size={16}/>} label="Employer Ratings" value={88}/>
            <ProgressRow icon={<Activity size={16}/>} label="Completion Rate" value={completionRate}/>

          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex justify-between items-center">

            <div>

              <p className="text-sm text-slate-500 mb-2">
                Worker Safety Certification
              </p>

              <h3 className="text-xl font-semibold text-slate-900">
                Verified Safe Worker
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Issued by SWAYAM Safety AI
              </p>

              <p className="text-xs text-slate-400 mt-1">
                Valid through 2026
              </p>

            </div>

            <Award className="w-12 h-12 text-teal-600"/>

          </div>

        </div>

        {/* ANALYTICS */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <h3 className="font-semibold mb-4 text-slate-700">
              Trust Analytics
            </h3>

            <ResponsiveContainer width="100%" height={260}>

              <RadarChart data={radarData}>

                <PolarGrid />

                <PolarAngleAxis dataKey="subject" />

                <Radar
                  name="Trust"
                  dataKey="value"
                  stroke="#14b8a6"
                  fill="#14b8a6"
                  fillOpacity={0.4}
                />

              </RadarChart>

            </ResponsiveContainer>

          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <h3 className="font-semibold mb-4 text-slate-700">
              Trust Score Trend
            </h3>

            <ResponsiveContainer width="100%" height={260}>

              <LineChart data={trendData}>

                <XAxis dataKey="month"/>
                <YAxis/>
                <Tooltip/>

                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#14b8a6"
                  strokeWidth={3}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* CALENDAR + AI */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <p className="font-semibold mb-4 text-slate-700">
              Work Timeline
            </p>

            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              showOutsideDays
              fixedWeeks
              className="w-full"
              modifiers={{
                completed: completedDates,
                upcoming: upcomingDates
              }}
              modifiersClassNames={{
                completed: "bg-green-500 text-white rounded-full",
                upcoming: "bg-blue-500 text-white rounded-full"
              }}
            />

            <div className="flex gap-6 mt-6 text-sm">

              <Legend color="bg-green-500" text="Completed Job"/>
              <Legend color="bg-blue-500" text="Upcoming Job"/>

            </div>

          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <p className="font-semibold mb-4 text-slate-700">
              AI Safety Assistant
            </p>

            <ActivityItem color="bg-green-500" text="Completed Safely - Feb 24"/>
            <ActivityItem color="bg-blue-500" text="Verified Employer - Feb 22"/>
            <ActivityItem color="bg-yellow-400" text="Late Completion - Feb 18"/>
            <ActivityItem color="bg-red-500" text="Safety Alert - Feb 15"/>

            <button
              onClick={() => (window.location.href = "/worker/sos")}
              className="mt-6 bg-red-500 text-white py-2 w-full rounded-lg hover:bg-red-600 transition"
            >
              Emergency SOS
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Compliance;


/* COMPONENTS */

const ProgressRow = ({ icon, label, value }) => (
  <div className="mb-4">

    <div className="flex justify-between text-sm mb-1">

      <span className="flex items-center gap-2 text-slate-600">
        {icon}
        {label}
      </span>

      <span className="text-slate-500">{value}%</span>

    </div>

    <div className="w-full bg-slate-200 rounded-full h-2">

      <div
        className="bg-teal-500 h-2 rounded-full"
        style={{ width: `${value}%` }}
      />

    </div>

  </div>
);

const ActivityItem = ({ color, text }) => (
  <div className="flex items-center gap-2 text-sm mb-2">
    <div className={`w-2 h-2 rounded-full ${color}`} />
    <p>{text}</p>
  </div>
);

const Legend = ({ color, text }) => (
  <div className="flex items-center gap-2">
    <span className={`w-3 h-3 rounded-full ${color}`}></span>
    {text}
  </div>
);

