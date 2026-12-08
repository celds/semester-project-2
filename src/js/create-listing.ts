import { createListing } from "./api";
import { createNavbar } from "./navbar";
import { getUserSession } from "./auth";

export function renderCreateListingPage() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  const user = getUserSession();

  if (!user) {
    window.location.href = "?page=login";
    return;
  }

  app.innerHTML = `
    ${createNavbar()}
    
    <main class="container py-5">
    <div class="auth-form">
    <h1>Create Listing</h1>
    
    <form id="create-listing-form">
    
    <div class="mb-3">
    <label for="listing-title" class="form-label">Title</label>
    <input
    type="text"
    class="form-control"
    id="listing-title"
    required
    >
    </div>
    
    <div class="mb-3">
    <label for="listing-description" class="form-label">
    Description
    </label>
    <textarea
    class="form-control"
    id="listing-description"
    rows="5"
    required
    ></textarea>
    </div>
    
    <div class="mb-3">
    <label for="listing-ends" class="form-label">
    Auction end date and time
    </label>
    <input
    type="datetime-local"
    class="form-control"
    id="listing-ends"
    required
    >
    </div>
    
    <div class="mb-3">
    <label for="listing-tags" class="form-label">
    Tags
    </label>
    <input
    type="text"
    class="form-control"
    id="listing-tags"
    placeholder="Example: furniture, vintage, Electronics"
    >
    </div>
    
    <div class="mb-3">
    <label for="listing-media" class="form-label">
    Image URL
    </label>
    <input
    type="url"
    class="form-control"
    id="listing-media"
    placeholder="Paste an image URL"
    required
    >
    </div>
    
    <div id="listing-message" class="mb-3" role="status"></div>
    
    <button type="submit" class="btn btn-primary">
    Create listing
    </button>
    </form>
    </div>
    </main>
    `;

  const form = app.querySelector<HTMLFormElement>("#create-listing-form");
  const message = app.querySelector<HTMLDivElement>("#listing-message");
  const submitButton = form?.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title =
      app.querySelector<HTMLInputElement>("#listing-title")?.value.trim() ?? "";

    const description =
      app
        .querySelector<HTMLTextAreaElement>("#listing-description")
        ?.value.trim() ?? "";

    const endsAtValue =
      app.querySelector<HTMLInputElement>("#listing-ends")?.value ?? "";

    const tagsValue =
      app.querySelector<HTMLInputElement>("#listing-tags")?.value ?? "";

    const mediaValue =
      app.querySelector<HTMLInputElement>("#listing-media")?.value.trim() ?? "";

    const endsAt = new Date(endsAtValue);

    if (endsAt <= new Date() || Number.isNaN(endsAt.getTime())) {
      if (message) {
        message.textContent = "Please choose a future end date.";
        message.className = "text-danger mb-3";
      }
      return;
    }

    const tags = tagsValue
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    if (!mediaValue) {
      if (message) {
        message.textContent = "Please add an image URL.";
        message.className = "text-danger mb-3";
      }
      return;
    }

    const media = [
      {
        url: mediaValue,
        alt: title,
      },
    ];

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Creating...";
    }

    try {
      await createListing(
        user.accessToken,
        title,
        description,
        endsAt.toISOString(),
        tags,
        media,
      );

      if (message) {
        message.textContent = "Your listing was created successfully!";
        message.className = "text-success mb-3";
      }

      form.reset();
    } catch (error) {
      if (message) {
        message.textContent =
          error instanceof Error ? error.message : "Could not create listing.";

        message.className = "text-danger mb-3";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Create listing";
      }
    }
  });
}
