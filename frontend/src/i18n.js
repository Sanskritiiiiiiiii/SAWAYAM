import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },

    resources: {

      en: {
        translation: {
          dashboard: "Dashboard",
          jobs: "Jobs",
          safety: "Trust",
          sos: "SOS",
          about: "About",
          schemes: "Schemes",
          welcome: "Welcome back",
          trustScore: "Your Trust Score",
          completedJobs: "Completed Jobs",
          activeJobs: "Active Jobs",
          earnings: "Earnings",
          tagline: "Trusted Gig Marketplace",
            heroTitle: "Reliable Work Opportunities For Everyone",
            heroDesc: "Connect with verified employers and find flexible work opportunities securely.",
            findWork: "Find Work",
            hireWorkers: "Hire Workers",
            platformBenefits: "Platform Benefits",
            secureJobs: "Secure Job Matching",
            secureJobsDesc: "Connect with verified employers nearby",
            verifiedEmployers: "Verified Employers",
            verifiedEmployersDesc: "All employers are identity verified",
            emergencySupport: "Emergency SOS",
            emergencySupportDesc: "Instant support when needed",
            ctaTitle: "Start Your Gig Journey Today",
            ctaDesc: "Join thousands of professionals earning flexibly",
            getStarted: "Get Started",
            footer: "SWAYAM - Secure Workforce Platform"

        }
      },

      hi: {
        translation: {
          dashboard: "डैशबोर्ड",
          jobs: "नौकरियां",
          safety: "विश्वास",
          sos: "आपातकाल",
          about: "जानकारी",
          schemes: "योजनाएं",
          welcome: "वापसी पर स्वागत है",
          trustScore: "आपका ट्रस्ट स्कोर",
          completedJobs: "पूर्ण कार्य",
          activeJobs: "सक्रिय कार्य",
          earnings: "कमाई",
          tagline: "विश्वसनीय गिग प्लेटफॉर्म",
heroTitle: "सभी के लिए विश्वसनीय कार्य अवसर",
heroDesc: "सत्यापित नियोक्ताओं से जुड़ें और सुरक्षित रूप से लचीले कार्य अवसर खोजें।",
findWork: "काम खोजें",
hireWorkers: "कर्मचारी नियुक्त करें",
platformBenefits: "प्लेटफॉर्म लाभ",
secureJobs: "सुरक्षित जॉब मिलान",
secureJobsDesc: "सत्यापित नियोक्ताओं से जुड़ें",
verifiedEmployers: "सत्यापित नियोक्ता",
verifiedEmployersDesc: "सभी नियोक्ता सत्यापित हैं",
emergencySupport: "आपातकालीन सहायता",
emergencySupportDesc: "ज़रूरत पड़ने पर तुरंत सहायता",
ctaTitle: "आज ही अपनी गिग यात्रा शुरू करें",
ctaDesc: "हज़ारों पेशेवरों से जुड़ें",
getStarted: "शुरू करें",
footer: "SWAYAM - सुरक्षित कार्य प्लेटफॉर्म"

        }
      },

      ta: {
        translation: {
          dashboard: "டாஷ்போர்டு",
          jobs: "வேலைகள்",
          safety: "நம்பிக்கை",
          sos: "அவசரம்",
          about: "பற்றி",
          schemes: "திட்டங்கள்",
          welcome: "மீண்டும் வரவேற்கிறோம்",
          trustScore: "உங்கள் நம்பிக்கை மதிப்பு",
          completedJobs: "முடிந்த வேலைகள்",
          activeJobs: "செயலில் உள்ள வேலைகள்",
          earnings: "வருமானம்"
        }
      }

    }
  });

export default i18n;
