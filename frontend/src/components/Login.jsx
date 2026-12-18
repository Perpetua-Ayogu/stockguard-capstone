
import { useState } from "react";
import "./Login.css";


function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);

    try {
      await onLogin(email, password);
    } catch {
      // App.jsx displays the error.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <input
        type="email"
        aria-label="Email"
        placeholder="Email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) =>
          setEmail(event.target.value)
        }
      />

      <input
        type="password"
        aria-label="Password"
        placeholder="Password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) =>
          setPassword(event.target.value)
        }
      />

      <button
        type="submit"
        disabled={submitting}
      >
        {submitting
          ? "Logging in..."
          : "Login"}
      </button>
    </form>
  );
}


function Signup({ onSignup }) {
  const [username, setUsername] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);

    try {
      await onSignup(
        username,
        email,
        password
      );
    } catch {
      // App.jsx displays the error.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="Username"
        placeholder="Username"
        autoComplete="username"
        required
        value={username}
        onChange={(event) =>
          setUsername(event.target.value)
        }
      />

      <input
        type="email"
        aria-label="Email"
        placeholder="Email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) =>
          setEmail(event.target.value)
        }
      />

      <input
        type="password"
        aria-label="Password"
        placeholder="Password (at least 8 characters)"
        autoComplete="new-password"
        minLength={8}
        required
        value={password}
        onChange={(event) =>
          setPassword(event.target.value)
        }
      />

      <button
        type="submit"
        disabled={submitting}
      >
        {submitting
          ? "Creating account..."
          : "Sign Up"}
      </button>
    </form>
  );
}


export default Login;
export { Signup };
