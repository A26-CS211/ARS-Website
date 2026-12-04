import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../contexts/AuthContext.jsx";
import AccountForm from "../features/account/components/AccountForm.jsx";

const firebaseAuth = vi.hoisted(() => ({
  auth: {},
  googleProvider: {},
}));

const firebaseMethods = vi.hoisted(() => ({
  createUserWithEmailAndPassword: vi.fn(),
  getIdToken: vi.fn(),
  onAuthStateChanged: vi.fn((_, callback) => {
    callback(null);
    return vi.fn();
  }),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
}));

vi.mock("../config/firebase.js", () => firebaseAuth);
vi.mock("firebase/auth", () => firebaseMethods);

describe("AccountForm registration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firebaseMethods.createUserWithEmailAndPassword.mockResolvedValue({
      user: { uid: "firebase-user" },
    });
    firebaseMethods.getIdToken.mockResolvedValue("firebase-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "app-token", user: { id: 1, role: "user" } }),
    }));
  });

  it("updates the Firebase profile with the registered full name", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AccountForm register />
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByPlaceholderText("Nama Anda"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByPlaceholderText("nama@perusahaan.co.id"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Minimal 6 karakter"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /buat akun/i }));

    await waitFor(() => {
      expect(firebaseMethods.updateProfile).toHaveBeenCalledWith(
        { uid: "firebase-user" },
        { displayName: "Ada Lovelace" },
      );
    });

    await waitFor(() => expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/auth/verify-id-token",
        expect.objectContaining({
          body: JSON.stringify({
            idToken: "firebase-token",
            mode: "register",
            fullName: "Ada Lovelace",
          }),
        }),
      ));
  });
});
