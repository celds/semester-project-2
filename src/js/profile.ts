import { getProfile } from "./api";
import { createNavbar } from "./navbar";
import { getUserSession } from "./auth";

export async function renderProfilePage() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  const user = getUserSession();

  if (!user) {
    window.location.href = "?page=login";
    return;
  }

  const profile = await getProfile(user.name, user.accessToken);

  app.innerHTML = `
${createNavbar()}

<main class="profile-header">
<section class="profile-header">
<div class="profile-banner">
${
  profile.banner?.url
    ? `<img src="${profile.banner.url}" alt="${profile.banner.alt || "profile banner"}">`
    : ""
}
</div>

<div class="profile-info">
${
  profile.avatar?.url
    ? `<img src="${profile.avatar.url}" alt="${profile.avatar.alt || "profile avatar"}">`
    : ""
}

<h1>${profile.name}</h1>
<p>${profile.email}</p>
<p>${profile.bio || "No bio added yet."}</p>
<p>Credits: ${profile.credits}</p>
</div>
</section>
</main>
`;
}
