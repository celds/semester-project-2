import { getListingById, updateListing } from "./api";
import { createNavbar } from "./navbar";
import { getUserSession } from "./auth";

export async function renderEditListingPage() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  const user = getUserSession();

  if (!user) {
    window.location.href = "?page=login";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const listingId = params.get("id");

  if (!listingId) {
    window.location.href = "?page=profile";
    return;
  }

  try {
    const listing = await getListingById(listingId);
    if (listing.seller?.name !== user.name) {
      window.location.href = "?page=profile";
      return;
    }

    const endDate = new Date(listing.endsAt);

    const localEndDate = new Date(
      endDate.getTime() - endDate.getTimezoneOffset() * 60000,
    )
      .toISOString()
      .slice(0, 16);

    app.innerHTML = `
      ${createNavbar()}

      <main class="container py-5">
      <div class="auth-form">
      <h1>Edit listing</h1>

      <form id="edit-listing-form">

      <div class="mb-3">
      <label for="listing-title" class="form-label">Title</label>
      <input
      type="text"
      class="form-control"
      id="listing-title"
      value="${listing.title}"
      required
      >
      </div>

      <div class="mb-3">
      <label for="listing-description" class="form-label">Description</label>
      <textarea
      class="form-control"
      id="listing-description"
      required
      >${listing.description}</textarea>
      </div>

      <div class="mb-3">
      <label for="listing-ends" class="form-label">
      Auction end date and time
      </label>
      <input
      type="datetime-local"
      class="form-control"
      id="listing-ends"
      value="${localEndDate}"
      required
      >
      </div>

       <div class="mb-3">
      <label for="listing-tags" class="form-label">Tags</label>
      <input
      type="text"
      class="form-control"
      id="listing-tags"
      value="${listing.tags?.join(",") || ""}"
      >
      </div>

      <div class="mb-3">
      <label for="listing-media" class="form-label">Image URL</label>
      <input
      type="url"
      class="form-control"
      id="listing-media"
      value="${listing.media?.[0]?.url || ""}"
      required
      >
      </div>

      <p id="edit-listing-message" class="mb-3"></p>

      <button type="submit" class="btn btn-primary">
      Save changes
      </button>

      <a href="?page=profile" class="btn btn-outline-secondary">
      cancel
      </a>
      
      </form>
      </div>
      </main>
    `;

    const form = app.querySelector<HTMLFormElement>("#edit-listing-form");

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();

      const title =
        app.querySelector<HTMLInputElement>("#listing-title")?.value.trim() ??
        "";

      const description =
        app
          .querySelector<HTMLTextAreaElement>("#listing-description")
          ?.value.trim() ?? "";

      const endsAt =
        app.querySelector<HTMLInputElement>("#listing-ends")?.value ?? "";

      const tagsValue =
        app.querySelector<HTMLInputElement>("#listing-tags")?.value ?? "";

      const mediaValue =
        app.querySelector<HTMLInputElement>("#listing-media")?.value.trim() ??
        "";

      const message = app.querySelector<HTMLParagraphElement>(
        "#edit-listing-message",
      );

      const endDate = new Date(endsAt);

      if (!endsAt || endDate <= new Date()) {
        if (message) {
          message.textContent = "Please choose a future end date.";
        }
        return;
      }

      const tags = tagsValue
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");

      const media = [{ url: mediaValue, alt: title }];

      try {
        await updateListing(
          listingId,
          user.accessToken,
          title,
          description,
          tags,
          media,
        );

        window.location.href = `?id=${listingId}`;
      } catch (error) {
        if (message) {
          message.textContent =
            error instanceof Error
              ? error.message
              : "Could not update listing.";
        }
      }
    });
  } catch (error) {
    console.error("Could not load listing", error);

    app.innerHTML = `
      ${createNavbar()}
      <main class="container py-5">
        <p>Could not load this listing. Please try again.</p>
      </main>
    `;
  }
}
