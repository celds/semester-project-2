import { getUserSession, logoutUser } from "./auth";

export function createNavbar(): string {
  const user = getUserSession();
  const navbar = `
    <nav class="navbar navbar-expand-lg">
    <div class="container">
    <a class="navbar-brand" href="#">Auction</a>
    <button class="navbar-toggler"
    type="button"
    data-bs-toggle="collapse"
    data-bs-target="#navbarContent"
    aria-expanded="false"
    aria-label="Toggle navigation"
    >
    <span class="navbar-toggler-icon"></span>
    </button>
    
    <div class="collapse navbar-collapse" id="navbarContent">
    <ul class="navbar-nav ms-auto gap-lg-4">
    <li class="nav-item">
    <a class="nav-link" href="/">Home</a>
    </li>

    ${user ? `
   <li class="nav-item">
   <a class="nav-link" href="?page=profile">Profile</a>
   </li>
   <li class="nav-item">
   <a class="nav-link" href="#" id="logout-button">Log out</a>
   </li>
 ` : `
   <li class="nav-item">
   <a class="nav-link" href="?page=login">Login</a>
   </li>
   <li class="nav-item">
   <a class="nav-link" href="?page=register">Register</a>
   </li>
`}

    <li class="nav-item">
    <a class="nav-link" href="#">Help</a>
    </li>
    </ul>
    </div>
    </div>
    </nav>
    `;

if (user) {
  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const logoutButton = target.closest("#logout-button");

    if (!logoutButton) {
      return;
    }

    event.preventDefault();
    logoutUser();
    window.location.href = "/";
  });
}

    return navbar;
}
