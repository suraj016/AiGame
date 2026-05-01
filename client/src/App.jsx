import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Game from "./pages/Game.jsx";
import Landing from "./pages/Landing.jsx";
import Payment from "./pages/Payment.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route path="/payment" element={<Payment />} />
      <Route path="/game" element={<Game />} />
      <Route path="/login" element={<Navigate to="/?mode=login" replace />} />
      <Route path="/signup" element={<Navigate to="/?mode=signup" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
