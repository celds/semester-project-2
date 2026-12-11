import { getUserSession, logoutUser } from "./auth";
import { getProfile } from "./api";

export function createNavbar(): string {
  const user = getUserSession();
  const navbar = `

    <nav class="navbar navbar-expand-lg">
    <div class="container">
    <a class="navbar-brand" href="./">Auction</a>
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
  

  ${
    user
    ? `<span class="navbar-text mx-lg-auto" id="navbar-credits">
    Loading credits...
    </span>`
    : ""
  }
    <ul class="navbar-nav ms-auto gap-lg-4 align-items-lg-center">
     <li class="nav-item">
    <a class="nav-link" href="./">Home</a>
    </li>
    ${user ? `
   <li class="nav-item">
   <a class="nav-link" href="?page=profile">Profile</a>
   </li>
   <li class="nav-item">
   <a class="nav-link" href="#" id="logout-button">Log out</a>
   </li>
   <li class="nav-item">
   <a class="nav-link" href="?page=create-listing">Create listing</a>
   </li>
 ` 
 : `

   <li class="nav-item">
   <a class="nav-link" href="?page=login">Login</a>
   </li>
   <li class="nav-item">
   <a class="nav-link" href="?page=register">Register</a>
   </li>

`
}

    <li class="nav-item">
    <a class="nav-link" href="#">Help</a>
    </li>
    </ul>
    </div>
    </div>
    </nav>
    `;

if (user) {

  window.requestAnimationFrame(async () => {
    const creditsElement = document.querySelector<HTMLSpanElement>(
      "#navbar-credits",
        );

        if (!creditsElement) {
          return;
        }

        try {
          const profile = await getProfile(user.name, user.accessToken);

          creditsElement.textContent = `${profile.credits} credits`;
        } catch (error) {
          console.error("Could not load credits", error);
          creditsElement.textContent = "credits unavailable";
        }
  });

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
    window.location.href = "./";
  });
}

    return navbar;
}
