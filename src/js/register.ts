import { registerUser } from "./auth";

export function renderRegisterPage() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  app.innerHTML = `
  <main class="auth-page">
<section class="auth-form">
<h1>Sign up</h1>

<form id="register-form">
<div class="mb-3">
<label for="name" class="form-label">Username</label>
<input
type="text"
id="name"
name="name"
class="form-control"
placeholder="Username"
required
/>
</div>

<div class="mb-3">
<label for="email" class="form-label">Email</label>
<input
type="email"
id="email"
name="email"
class="form-control"
placeholder="Your Noroff email"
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
placeholder="Create a password"
required
/>
</div>

<div id="register-message" role="alert"></div>

<button type="submit" class="btn btn-primary w-100">
Sign up
</button>
</form>

<p class="auth-switch">
Already have an account?
<a href="?page=login">Log in</a>
</p>
</div>
</section>
`;

  const registerForm =
    document.querySelector<HTMLFormElement>("#register-form");

  const registerMessage =
    document.querySelector<HTMLDivElement>("#register-message");

  if (!registerForm || !registerMessage) {
    return;
  }

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);

    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");

    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      registerMessage.textContent =
        "Name can only contain letters, numbers and underscores.";

      registerMessage.className = "text-danger mt-3";
      return;
    }
    if (!email.endsWith("@stud.noroff.no")) {
      registerMessage.textContent =
        "You must use a @stud.noroff.no email address.";

      registerMessage.className = "text-danger mt-3";
      return;
    }

    const password = String(formData.get("password") ?? "");

    if (password.length < 8) {
      registerMessage.textContent =
        "password must be at least 8 characters long.";

      registerMessage.className = "text-danger mt-3";
      return;
    }

    try {
      await registerUser(name, email, password);

      registerMessage.textContent = "Registration successful, You can log in";
      registerMessage.className = "text-success mt-3";
    } catch (error) {
      registerMessage.textContent =
        error instanceof Error
          ? error.message
          : "something went wrong, please try again";

      registerMessage.className = "text-danger mt-3";

      console.error("registration failed:", error);
    }
  });
}
