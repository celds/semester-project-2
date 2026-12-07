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

  try {
    const profile = await getProfile(user.name, user.accessToken);

    const renderListings = (listings: typeof profile.listings) => {
      if (!listings.length) {
        return `<p class="text-muted">No things yet</p>`;
      }

      return `
      <div class="row g-4">
      ${listings
        .map(
          (listing) => `
        <div class="col-12 col-md-6 col-lg-4">
        <article class="listing-card h-100">
        ${
          listing.media?.[0]?.url
            ? `<img src="${listing.media[0].url}" 
          alt="${listing.media[0].alt || listing.title}" 
          class="img-fluid">`
            : ""
        }
        <div class="p-3">
        <h3>${listing.title}</h3>
        <p>${listing.description}</p>
        <a href="?id=${listing.id}" class="btn btn-primary">
        View listing
        </a>
        </div>
        </article>
        </div>
      `,
        )
        .join("")}
      </div>
      `;
    };

    app.innerHTML = `
${createNavbar()}

<main class="container py-5">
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

<section class="my-listings mt-5">
<h2>my listings</h2>
${renderListings(profile.listings)}
</section>

<section class="my-wins mt-5">
<h2>My wins</h2>
${renderListings(profile.wins)}
</section>
</main>
`;
  } catch (error) {
    console.error("could not load profile", error);
    app.innerHTML = `
    ${createNavbar()}
    <main class="container py-5">
    <p>Could not load your profile, please try again</p>
    </main>
  `;
  }
}
