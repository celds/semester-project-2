import { loginUser, saveUserSession } from "./auth";

export function renderLoginPage() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  app.innerHTML = `
    <section class="container py-5">
    <div class="auth-form">
    <h1>Log in</h1>
    
    <form id="login-form">
    <div class="mb-3">
    <label for="email" class="form-label">Email</label>
    <input
    type="email"
    id="email"
    name="email"
    class="form-control"
    required
    />
    </div>
    
    <div class="mb-3">
    <label for="password" class="form-label">Password</label>
    <input
    type="password"
    id="password"
    name="password"
    class="form-control"
    required
    />
    </div>
    
    <div id="login-message" role="alert"></div>
    <button type="submit" class="btn btn-primary w-100">
    Log in
    </button>
    </form>
    
    <p class="mt-3">
    Don't have an account?
    <a href="?page=register">Sign up</a>
    </p>
    </div>
    </section>
    `;

  const loginForm = document.querySelector<HTMLFormElement>("#login-form");
  const loginMessage = document.querySelector<HTMLDivElement>("#login-message");

  if (!loginForm || !loginMessage) {
    return;
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      const user = await loginUser(email, password);

      saveUserSession(user);

      loginMessage.textContent = "Login successful";
      loginMessage.className = "text-success mt-3";

    } catch (error) {
      loginMessage.textContent =
       error instanceof Error ? error.message : "something went wrong, please try again.";

      loginMessage.className = "text-danger mt-3";
      console.error("Login failed", error);
    }
  });
}
