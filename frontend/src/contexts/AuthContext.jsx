import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../config/firebase.js";
import { onAuthStateChanged, signOut } from "firebase/auth";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("auth_token");
    return storedUser && storedToken ? JSON.parse(storedUser) : null;
  });
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to Firebase auth state
    if (!auth) {
      // The effect synchronizes the auth loading state with Firebase availability.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        // User signed out
        setUser(null);
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user");
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("auth_token", token);
  };

  const logout = async () => {
    try {
      if (auth) await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
    setUser(null);
    setFirebaseUser(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
  };

  const getIdToken = async () => {
    // Always use JWT token from localStorage
    const jwtToken = localStorage.getItem("auth_token");
    if (jwtToken) {
      return jwtToken;
    }

    // If no JWT but have Firebase user, exchange Firebase token for JWT
    if (firebaseUser && firebaseUser.getIdToken) {
      try {
        const firebaseToken = await firebaseUser.getIdToken();
        const response = await fetch('http://localhost:5000/auth/verify-id-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: firebaseToken }),
        });
        const data = await response.json();
        if (data.token) {
          localStorage.setItem('auth_token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          setUser(data.user);
          return data.token;
        }
      } catch (err) {
        console.error('Token exchange error:', err);
      }
    }

    return null;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, getIdToken }}>
      {children}
    </AuthContext.Provider>
  );
}
