import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/context/AuthContext";
import { ToastProvider } from "../src/context/ToastContext";
import Login from "../src/pages/Login/Login";
import { authApi } from "../src/services/api";

vi.mock("../src/services/api", async (orig) => {
  const actual = await orig<typeof import("../src/services/api")>();
  return { ...actual, authApi: { login: vi.fn(), register: vi.fn() } };
});

const setup = () => render(
  <MemoryRouter><ToastProvider><AuthProvider><Login /></AuthProvider></ToastProvider></MemoryRouter>,
);

describe("Login form", () => {
  beforeEach(() => vi.clearAllMocks());

  it("validates empty fields without calling the API", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByText("Enter your email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it("toggles password visibility", async () => {
    setup();
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: /show password/i }));
    expect(input).toHaveAttribute("type", "text");
  });

  it("stores the session on success", async () => {
    vi.mocked(authApi.login).mockResolvedValue({ token: "tok", user: { id: "1", name: "Asha Rao", email: "a@b.co", role: "user" } });
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "a@b.co");
    await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    await waitFor(() => expect(localStorage.getItem("token")).toBe("tok"));
    expect(authApi.login).toHaveBeenCalledWith({ email: "a@b.co", password: "Passw0rd!" });
  });

  it("shows the server error for bad credentials", async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error("boom"));
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "a@b.co");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByText(/cannot reach the server|something went wrong/i)).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });
});
