import { useState, Suspense } from "react";
import { useRoutes, Routes, Route } from "react-router-dom";
import LoginPage from "./components/auth/LoginPage";
import BankingLayout from "./components/layout/BankingLayout";
import TellerInterface from "./components/teller/TellerInterface";
import routes from "tempo-routes";

interface User {
  id: string;
  name: string;
  role: string;
  branch: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <BankingLayout user={user} onLogout={handleLogout}>
      <Suspense fallback={<div className="flex items-center justify-center h-64">Loading...</div>}>
        <>
          <Routes>
            <Route path="/" element={<TellerInterface />} />
          </Routes>
          {import.meta.env.VITE_TEMPO === "true" && useRoutes(routes)}
        </>
      </Suspense>
    </BankingLayout>
  );
}

export default App;