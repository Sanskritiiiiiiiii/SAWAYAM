import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Briefcase,
  Shield,
  AlertCircle,
  Info,
  Menu,
  X,
  BookOpen,
  Globe,
} from "lucide-react";
import { UserContext } from "../App";
import { Button } from "./ui/button";
import { useTranslation } from "react-i18next";

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("swayam_lang", lng);
  };

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">

      <div className="max-w-7xl mx-auto px-4 md:px-6">

        <div className="flex items-center justify-between h-16">

          {/* LOGO */}
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold"
            onClick={closeMobileMenu}
          >
            <ShieldCheck className="h-7 w-7 text-[#EA580C]" />
            <span className="text-xl font-bold text-[#1C1917] tracking-tight">
              SWAYAM
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex items-center gap-4">

            {/* LANGUAGE */}
            <div className="flex items-center gap-2 mr-2">
              <Globe className="h-4 w-4 text-gray-500" />
              <select
                onChange={(e) => changeLanguage(e.target.value)}
                defaultValue={localStorage.getItem("swayam_lang") || "en"}
                className="border rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-orange-400"
              >
                <option value="en">EN</option>
                <option value="hi">हिं</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {user ? (
              <>
                {/* DASHBOARD */}
                <Link
                  to={
                    user.role === "admin"
                      ? "/admin/dashboard"
                      : user.role === "worker"
                      ? "/worker/dashboard"
                      : "/employer/dashboard"
                  }
                >
                  <Button variant="ghost" size="sm" className="gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    {t("dashboard")}
                  </Button>
                </Link>

                {user.role === "worker" && (
                  <>
                    <Link to="/worker/jobs">
                      <Button variant="ghost" size="sm" className="gap-2">
                        <Briefcase className="h-4 w-4" />
                        {t("jobs")}
                      </Button>
                    </Link>

                    <Link to="/worker/safety">
                      <Button variant="ghost" size="sm" className="gap-2">
                        <Shield className="h-4 w-4" />
                        {t("safety")}
                      </Button>
                    </Link>

                    <Link to="/worker/sos">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-red-600 hover:text-red-700"
                      >
                        <AlertCircle className="h-4 w-4" />
                        {t("sos")}
                      </Button>
                    </Link>
                  </>
                )}

                <Link to="/about">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Info className="h-4 w-4" />
                    {t("about")}
                  </Button>
                </Link>

                <Link to="/schemes">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    {t("schemes")}
                  </Button>
                </Link>

                <div className="flex items-center gap-3 pl-4 ml-2 border-l border-stone-200">

                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {user.role}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="flex items-center gap-1"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>

                </div>
              </>
            ) : (
              <>
                <Link to="/about">
                  <Button variant="ghost" size="sm">
                    {t("about")}
                  </Button>
                </Link>

                <Link to="/schemes">
                  <Button variant="ghost" size="sm">
                    {t("schemes")}
                  </Button>
                </Link>

                <Link to="/login">
                  <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-gray-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>

        </div>
      </div>

      {/* MOBILE MENU PANEL */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 pb-4">

          <div className="flex items-center gap-2 mt-4 mb-3">
            <Globe className="h-4 w-4 text-gray-500" />
            <select
              onChange={(e) => changeLanguage(e.target.value)}
              defaultValue={localStorage.getItem("swayam_lang") || "en"}
              className="border rounded-md px-2 py-1 text-sm w-full"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="ta">தமிழ்</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">

            {user && (
              <Link
                to={
                  user.role === "admin"
                    ? "/admin/dashboard"
                    : user.role === "worker"
                    ? "/worker/dashboard"
                    : "/employer/dashboard"
                }
                onClick={closeMobileMenu}
              >
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  {t("dashboard")}
                </Button>
              </Link>
            )}

            {user?.role === "worker" && (
              <>
                <Link to="/worker/jobs" onClick={closeMobileMenu}>
                  <Button variant="ghost" className="w-full justify-start gap-2">
                    <Briefcase className="h-4 w-4" />
                    {t("jobs")}
                  </Button>
                </Link>

                <Link to="/worker/safety" onClick={closeMobileMenu}>
                  <Button variant="ghost" className="w-full justify-start gap-2">
                    <Shield className="h-4 w-4" />
                    {t("safety")}
                  </Button>
                </Link>

                <Link to="/worker/sos" onClick={closeMobileMenu}>
                  <Button className="w-full justify-start gap-2 text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    {t("sos")}
                  </Button>
                </Link>
              </>
            )}

            <Link to="/about" onClick={closeMobileMenu}>
              <Button variant="ghost" className="w-full justify-start gap-2">
                <Info className="h-4 w-4" />
                {t("about")}
              </Button>
            </Link>

            <Link to="/schemes" onClick={closeMobileMenu}>
              <Button variant="ghost" className="w-full justify-start gap-2">
                <BookOpen className="h-4 w-4" />
                {t("schemes")}
              </Button>
            </Link>

            {user ? (
              <Button
                variant="outline"
                onClick={handleLogout}
                className="mt-3 gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            ) : (
              <Link to="/login" onClick={closeMobileMenu}>
                <Button className="mt-3 w-full bg-orange-600 hover:bg-orange-700 text-white">
                  Get Started
                </Button>
              </Link>
            )}

          </div>

        </div>
      )}
    </nav>
  );
};

export default Navbar;