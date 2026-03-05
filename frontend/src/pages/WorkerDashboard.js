import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { UserContext } from "../App";
import Navbar from "../components/Navbar";
import JobsMap from "../components/JobsMap";

import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import {
  Shield,
  Briefcase,
  Wallet,
  MapPin,
  Star,
  Sparkles,
  Target,
  AlertTriangle,
  X,
} from "lucide-react";

const WorkerDashboard = () => {

  const { user } = useContext(UserContext);

  const [stats, setStats] = useState({
    completed_jobs: 0,
    earnings: 0,
  });

  const [jobs, setJobs] = useState([]);
  const [badges, setBadges] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [safetyMode, setSafetyMode] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`/dashboard/${user.email}`);
      setStats(res.data || {});
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`/jobs/recommended`, {
        params: { email: user.email },
      });
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch {
      setJobs([]);
    }
  };

  const fetchBadges = async () => {
    try {
      const res = await axios.get(`/dashboard/badges`, {
        params: { email: user.email },
      });
      setBadges(Array.isArray(res.data) ? res.data : []);
    } catch {
      setBadges([]);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchStats();
    fetchJobs();
    fetchBadges();
  }, [user]);

  const trustScore =
    stats.completed_jobs === 0
      ? 40
      : Math.min(100, 40 + stats.completed_jobs * 10);

  const aiRecommendedJob = jobs.length > 0 ? jobs[0] : null;

  const goalTarget = 3;
  const goalProgress = Math.min(100, (stats.completed_jobs / goalTarget) * 100);

  const handleSOS = () => {
    alert("🚨 Emergency Alert Sent!");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-orange-50">

      <Navbar />

      <div className="max-w-7xl mx-auto px-8 py-10 space-y-12">

        {/* HERO */}

        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between">

          <div>

            <h1 className="text-3xl font-semibold text-gray-900">
              {getGreeting()}, {user?.name} 👋
            </h1>

            <p className="text-gray-500 mt-2 text-sm">
              You've completed{" "}
              <span className="font-medium text-gray-800">
                {stats.completed_jobs}
              </span>{" "}
              jobs and earned{" "}
              <span className="font-medium text-gray-800">
                ₹{stats.earnings}
              </span>
            </p>

            <div className="mt-3 inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">
              🔥 {stats.completed_jobs} job streak today
            </div>

          </div>

          <div className="flex gap-3 mt-5 md:mt-0">

            <button className="bg-teal-600 text-white px-4 py-2 rounded-lg shadow hover:shadow-lg transition">
              Find Jobs
            </button>

            <button className="border px-4 py-2 rounded-lg hover:bg-gray-100">
              Withdraw ₹{stats.earnings}
            </button>

          </div>

        </div>

        {/* STATS */}

<div className="grid grid-cols-1 md:grid-cols-3 gap-8">

{/* TRUST SCORE */}

<div className="group bg-white p-6 rounded-2xl shadow-md border border-gray-100 transition hover:shadow-xl hover:-translate-y-1">

<div className="flex items-center gap-3 mb-4">

<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition">
<Shield className="text-blue-600" size={18}/>
</div>

<h3 className="font-semibold text-gray-800">
Trust Score
</h3>

</div>

<div className="flex justify-center mt-4">

<div className="bg-gray-50 rounded-full p-4 shadow-inner">

<div style={{ width: 120 }}>
<CircularProgressbar
value={trustScore}
text={`${trustScore}`}
/>
</div>

</div>

</div>

<div className="border-t mt-4 pt-3 text-center">

<p className="text-green-600 text-sm font-medium">
⭐ Excellent Worker
</p>

<p className="text-xs text-gray-400">
Top reliability rating
</p>

</div>

</div>


{/* COMPLETED JOBS */}

<div className="group bg-white p-6 rounded-2xl shadow-md border border-gray-100 transition hover:shadow-xl hover:-translate-y-1">

<div className="flex items-center gap-3 mb-3">

<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition">
<Briefcase className="text-green-600" size={18}/>
</div>

<h3 className="font-semibold text-gray-800">
Completed Jobs
</h3>

</div>

<p className="text-4xl font-semibold text-gray-900">
{stats.completed_jobs}
</p>

<p className="text-sm text-gray-500 mt-2">
+2 this week
</p>

<div className="w-full bg-gray-200 h-2 rounded mt-3">

<div
className="bg-green-500 h-2 rounded"
style={{width: `${Math.min(100, stats.completed_jobs*10)}%`}}
/>

</div>

</div>


{/* EARNINGS */}

<div className="group bg-white p-6 rounded-2xl shadow-md border border-gray-100 transition hover:shadow-xl hover:-translate-y-1">

<div className="flex items-center gap-3 mb-3">

<div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition">
<Wallet className="text-purple-600" size={18}/>
</div>

<h3 className="font-semibold text-gray-800">
Total Earnings
</h3>

</div>

<p className="text-4xl font-semibold text-gray-900">
₹{stats.earnings}
</p>

<p className="text-green-600 text-sm mt-2">
+₹600 today
</p>

<p className="text-xs text-gray-400">
↑ Earnings increasing
</p>

</div>

</div>        

        {/* AI + GOAL */}

        <div className="grid md:grid-cols-2 gap-8">

          <div className="bg-gradient-to-br from-yellow-50 to-white p-6 rounded-2xl shadow-md border border-gray-100">

            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="text-yellow-500" size={20} />
              <h3 className="font-semibold">AI Recommended Job</h3>
            </div>

            {aiRecommendedJob && (
              <>
                <h4 className="font-semibold text-lg">
                  {aiRecommendedJob.title}
                </h4>

                <p className="text-green-600 font-medium mt-1">
                  ₹{aiRecommendedJob.pay}
                </p>

                <div className="flex items-center text-sm text-gray-500 gap-2 mt-2">
                  <MapPin size={14} />
                  {aiRecommendedJob.location}
                </div>
              </>
            )}

          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">

            <div className="flex items-center gap-3 mb-4">
              <Target className="text-red-500" size={20} />
              <h3 className="font-semibold">Today's Goal</h3>
            </div>

            <p className="mb-3 text-gray-600">
              Complete {goalTarget} jobs today
            </p>

            <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner">

              <div
                className="bg-teal-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${goalProgress}%` }}
              />

            </div>

            <p className="text-sm text-gray-500 mt-2">
              {stats.completed_jobs}/{goalTarget} completed
            </p>

          </div>

        </div>

        {/* MAP */}

        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">

          <h3 className="text-lg font-semibold mb-4">
            Nearby Jobs Map
          </h3>

          <div className="h-[420px] rounded-lg overflow-hidden">
            <JobsMap jobs={jobs} onJobClick={setSelectedJob} />
          </div>

        </div>

        {/* ACHIEVEMENTS */}

        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">

          <h3 className="text-lg font-semibold mb-6">
            Achievements
          </h3>

          {/* UNLOCKED */}

          <h4 className="text-sm font-semibold text-gray-500 mb-3">
            Unlocked
          </h4>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

            {badges.length > 0 ? badges.map((badge, i) => (

              <div
                key={i}
                className="bg-gradient-to-br from-yellow-50 to-white border rounded-xl p-4 text-center hover:shadow-md transition"
              >

                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Star className="text-yellow-500" size={18}/>
                </div>

                <p className="text-sm font-medium">
                  {badge.name}
                </p>

              </div>

            )) : (

              <>
                <div className="bg-yellow-50 border rounded-xl p-4 text-center">
                  🥇 First Job
                </div>

                <div className="bg-blue-50 border rounded-xl p-4 text-center">
                  🛡 Trusted Worker
                </div>
              </>

            )}

          </div>

          {/* PROGRESS */}

          <h4 className="text-sm font-semibold text-gray-500 mb-3">
            In Progress
          </h4>

          <div className="space-y-4 mb-8">

            <div>

              <div className="flex justify-between text-sm mb-1">
                <span>Complete 10 Jobs</span>
                <span>{stats.completed_jobs}/10</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">

                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: `${Math.min(100, stats.completed_jobs*10)}%` }}
                />

              </div>

            </div>

            <div>

              <div className="flex justify-between text-sm mb-1">
                <span>Earn ₹5000</span>
                <span>₹{stats.earnings}/5000</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">

                <div
                  className="bg-purple-500 h-3 rounded-full"
                  style={{ width: `${Math.min(100, stats.earnings/50)}%` }}
                />

              </div>

            </div>

          </div>

          {/* LOCKED */}

          <h4 className="text-sm font-semibold text-gray-500 mb-3">
            Locked
          </h4>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            <div className="bg-gray-50 border rounded-xl p-4 text-center opacity-60">
              🔒 50 Jobs Completed
            </div>

            <div className="bg-gray-50 border rounded-xl p-4 text-center opacity-60">
              🔒 ₹10000 Earned
            </div>

            <div className="bg-gray-50 border rounded-xl p-4 text-center opacity-60">
              🔒 Top Worker
            </div>

            <div className="bg-gray-50 border rounded-xl p-4 text-center opacity-60">
              🔒 Safety Champion
            </div>

          </div>

        </div>

      </div>

      {/* JOB PANEL */}

      {selectedJob && (

        <div className="fixed right-8 top-24 w-[340px] bg-white rounded-2xl shadow-2xl border p-6 z-[9999]">

          <div className="flex justify-between items-start">

            <h2 className="text-lg font-semibold">
              {selectedJob.title}
            </h2>

            <button
              onClick={() => setSelectedJob(null)}
              className="text-gray-400 hover:text-black"
            >
              <X size={20}/>
            </button>

          </div>

          <p className="text-green-600 text-2xl font-semibold mt-2">
            ₹{selectedJob.pay}
          </p>

          <p className="text-gray-500 flex items-center gap-2 mt-1 text-sm">
            <MapPin size={14}/>
            {selectedJob.location}
          </p>

          <p className="text-gray-600 text-sm mt-3">
            {selectedJob.description ||
              "Flexible gig opportunity. Quick task with same-day payment."}
          </p>

          <button className="mt-5 w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700">
            Apply Job
          </button>

        </div>

      )}

      {/* SOS */}

      <button
        onClick={handleSOS}
        className="fixed bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white p-4 rounded-full shadow-xl"
      >
        <AlertTriangle size={24}/>
      </button>

    </div>
  );
};

export default WorkerDashboard;