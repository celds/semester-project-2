import { createListingCard } from "./listing-card";
import {
  getProfile,
  updateProfile,
  deleteListing,
  getUserBids,
  getListingById,
} from "./api";
import type { Listing } from "./listings";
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
    const bids = await getUserBids(user.name, user.accessToken);
    const bidListings = bids.map((bid) => bid.listing);

    const favoriteIds: string[] = JSON.parse(
      localStorage.getItem("auction-favorites") || "[]",
    );

    const favoriteListings = await Promise.all(
      favoriteIds.map((id) => getListingById(id)),
    );

    const renderListings = (listings: Listing[], isOwnListing = false) => {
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
          class="listing-card-image">`
            : ""
        }
        <div class="listing-card-content">
        <h3>${listing.title}</h3>
        <p>${listing.description}</p>
        <div class="profile-card-buttons">
        <a href="?id=${listing.id}" class="btn btn-primary">
        View listing
        </a>

        ${
          isOwnListing
            ? `<a href="?page=edit-listing&id=${listing.id}" class="btn btn-outline-secondary">
          Edit
          </a>
          <button
          class="btn btn-outline-danger delete-listing-btn"
          data-id="${listing.id}"
          >
          Delete
          </button>`
            : ""
        }
        </div>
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
    ? `<img src="${profile.avatar.url}" alt="${profile.avatar.alt || "profile avatar"}" class="profile-avatar">`
    : ""
}

<h1>${profile.name}</h1>
<p>${profile.email}</p>
<p>${profile.bio || "No bio added yet."}</p>
<p class="profile-credits">Credits: ${profile.credits}</p>
</div>
</section>

<section class="profile-edit-card mt-4">
<button type="button" id="edit-profile-button" class="btn btn-primary">
Edit profile
</button>

<div id="edit-profile-container" class="mt-3 d-none">
<h2>Edit profile</h2>

<form id="edit-profile-form">
<div class="mb-3">
<label for="bio" class="form-label">Bio</label>
<textarea
id="bio"
class="form-control"
maxlength="160"
>${profile.bio || ""}</textarea>
</div>

<div class="mb-3">
<label for="avatar" class="form-label">Avatar URL</label>
<input
type="url"
id="avatar"
class="form-control"
value="${profile.avatar?.url || ""}"
>
</div>

<div class="mb-3">
<label for="banner" class="form-label">Banner URL</label>
<input
type="url"
id="banner"
class="form-control"
value="${profile.banner?.url || ""}"
>
</div>

<div class="d-flex gap-2">
<button type="submit" class="btn btn-primary">
Save changes
</button>

<button type="button" id="cancel-edit" class="btn btn-outline-secondary">
Cancel
</button>
</div>
</form>

<p id="profile-message" class="mt-3"></p>
</div>
</section>

<section class="profile-section my-listings">
<h2>my listings</h2>
${renderListings(profile.listings, true)}
</section>

<section class="profile-section my-bids">
<h2>My bids</h2>
${renderListings(bidListings)}
</section>

<section class="profile-section my-favorites">
<h2>My favorites</h2>
<div class="row g-4">
${favoriteListings.map((listing) => createListingCard(listing)).join("")}
</div>
</section>
</main>
`;

    const favoritesSection = app.querySelector<HTMLElement>(".my-favorites");

    favoritesSection?.addEventListener("click", (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
        ".favorite-btn",
      );

      if (!button) return;

      const listingId = button.dataset.favoriteId;

      if (!listingId) return;

      const favorites: string[] = JSON.parse(
        localStorage.getItem("auction-favorites") || "[]",
      );

      const updatedFavorites = favorites.filter((id) => id !== listingId);

      localStorage.setItem(
        "auction-favorites",
        JSON.stringify(updatedFavorites),
      );

      button.closest(".col-12")?.remove();

      if (updatedFavorites.length === 0 && favoritesSection) {
        favoritesSection.innerHTML = `
      <h2>My favorites</h2>
      <p class="text-muted">No favorite listings yet.</p>
    `;
      }
    });

    const deleteButtons = app.querySelectorAll<HTMLButtonElement>(
      ".delete-listing-btn",
    );

    deleteButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const listingId = button.dataset.id;

        if (!listingId) {
          return;
        }

        const confirmed = window.confirm(
          "Are you sure you want to delete this listing?",
        );

        if (!confirmed) {
          return;
        }

        try {
          await deleteListing(listingId, user.accessToken);

          await renderProfilePage();
        } catch (error) {
          alert(
            error instanceof Error
              ? error.message
              : "Could not delete listing.",
          );
        }
      });
    });

    const editButton = app.querySelector<HTMLButtonElement>(
      "#edit-profile-button",
    );

    const editContainer = app.querySelector<HTMLDivElement>(
      "#edit-profile-container",
    );

    const cancelButton = app.querySelector<HTMLButtonElement>("#cancel-edit");

    editButton?.addEventListener("click", () => {
      editContainer?.classList.remove("d-none");
      editButton.classList.add("d-none");
    });

    cancelButton?.addEventListener("click", () => {
      editContainer?.classList.add("d-none");
      editButton?.classList.remove("d-none");
    });

    const editForm = app.querySelector<HTMLFormElement>("#edit-profile-form");

    const message = app.querySelector<HTMLParagraphElement>("#profile-message");

    editForm?.addEventListener("submit", async (event) => {
      event.preventDefault();

      const bio = app.querySelector<HTMLTextAreaElement>("#bio")?.value || "";

      const avatarUrl =
        app.querySelector<HTMLInputElement>("#avatar")?.value || "";

      const bannerUrl =
        app.querySelector<HTMLInputElement>("#banner")?.value || "";

      try {
        await updateProfile(
          user.name,
          user.accessToken,
          bio,
          avatarUrl,
          bannerUrl,
        );

        await renderProfilePage();

        const updatedMessage =
          app.querySelector<HTMLParagraphElement>("#profile-message");

        if (updatedMessage) {
          updatedMessage.textContent = "profile updated successfully";
        }
      } catch (error) {
        console.error("could not update profile", error);

        if (message) {
          message.textContent =
            error instanceof Error ? error.message : "could not update profile";
        }
      }
    });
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
