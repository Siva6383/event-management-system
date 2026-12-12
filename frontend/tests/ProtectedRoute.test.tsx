import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../src/context/AuthContext";
import ProtectedRoute from "../src/routes/ProtectedRoute";

const renderAt = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/" element={<p>home page</p>} />
        <Route element={<ProtectedRoute admin />}><Route path="/admin" element={<p>admin area</p>} /></Route>
      </Routes>
    </AuthProvider>
  </MemoryRouter>,
);
const loginAs = (role: string) => localStorage.setItem("user", JSON.stringify({ id: "1", name: "T", email: "t@t.co", role }));

describe("ProtectedRoute (admin)", () => {
  it("sends anonymous visitors to login", () => { renderAt("/admin"); expect(screen.getByText("login page")).toBeInTheDocument(); });
  it("keeps normal users out of admin", () => { loginAs("user"); renderAt("/admin"); expect(screen.getByText("home page")).toBeInTheDocument(); });
  it("lets admins in", () => { loginAs("admin"); renderAt("/admin"); expect(screen.getByText("admin area")).toBeInTheDocument(); });
});
