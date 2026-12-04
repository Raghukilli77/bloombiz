import { useEffect } from "react";
import { FloatingBloomAI } from "@/components/FloatingBloomAI";
import { AuthProvider } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useRoute } from "@/lib/router";
import { HomePage } from "@/pages/HomePage";
import { LegalPage } from "@/pages/LegalPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";

const TITLES = {
  "/": "BloomBiz | Connect Smart. Grow Together.",
  "/login": "Log in | BloomBiz",
  "/register": "Register | BloomBiz",
  "/privacy": "Privacy Policy | BloomBiz",
  "/terms": "Terms of Use | BloomBiz",
} as const;

export default function App() {
  const { route, anchor, params } = useRoute();

  useEffect(() => {
    document.title = TITLES[route];
  }, [route]);

  useEffect(() => {
    const testConnection = async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .limit(5);

      if (error) {
        console.error("Supabase connection failed:", error.message);
        return;
      }

      console.log("Supabase connected successfully!");
      console.log("Categories:", data);
    };

    testConnection();
  }, []);

  const renderPage = () => {
    switch (route) {
      case "/login":
        return <LoginPage />;
      case "/register":
        return (
          <RegisterPage
            key={params.get("type") ?? "business"}
            initialType={params.get("type") === "provider" ? "provider" : "business"}
          />
        );
      case "/privacy":
        return <LegalPage type="privacy" />;
      case "/terms":
        return <LegalPage type="terms" />;
      default:
        return <HomePage anchor={anchor} />;
    }
  };

  return (
    <AuthProvider>
      {renderPage()}
      <FloatingBloomAI />
    </AuthProvider>
  );
}