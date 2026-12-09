import { getListingById, placeBid } from "./api";
import { createNavbar } from "./navbar";
import { getUserSession } from "./auth";

interface ListingBid {
  amount: number;
  created: string;
  bidder: {
    name: string;
  };
}

export async function renderListingPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    return;
  }

  const listing = await getListingById(id);
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  const user = getUserSession();

  const highestBid = listing.bids?.length
    ? Math.max(...listing.bids.map((bid: ListingBid) => bid.amount))
    : 0;

  const isOwnListing = user?.name === listing.seller?.name;

  app.innerHTML = `
  ${createNavbar()}
  <section class="container py-5">
  <div class="row g-5">
  <div class="col-md-6">

    <section class="seller-section">

        <div class="seller-info">
        <img
        src="${listing.seller?.avatar?.url || ""}"
        alt="${listing.seller?.avatar?.alt || listing.seller?.name || "Seller"}"
        class="seller-avatar"
        />
        <div>
        <h5>${listing.seller?.name || "unknown seller"}</h5>
        ${listing.seller?.bio ? `<p>${listing.seller.bio}</p>` : ""}
        </div>
        </div>
        </section>
   <img
    src="${listing.media?.[0]?.url || ""}"
    alt="${listing.media?.[0]?.alt || listing.title}"
    class="img-fluid listing-detail-image"
    />
    </div>

    <div class="col-md-6">
    <div class="listing-detail">
    <h1>${listing.title}</h1>
    <p class="listing-description">${listing.description}</p>

    <div class="listing-tags">
    ${
      listing.tags?.length
        ? listing.tags
            .map((tag: string) => ` <span class="badge">${tag}</span>`)
            .join(" ")
        : ""
    }
    </div>

    <p>
  Current bid: ${highestBid} Credits
  </p>

    ${
      !user
        ? `
      <div class="bid-section">
      <p>Log in or sign up to place a bid.</p>
      <a href="?page=login" class="btn btn-primary">Log in</a>
      <a href="?page=register" class="btn btn-outline-secondary">Sign up</a>
      </div>

      `
        : isOwnListing
          ? `<p>You cannot bid on your own listing.</p>`
          : ` 
    <div class="bid-section">
    <form id="bid-form">
    <label for="bid-amount" class="form-label">Your bid</label>
    <input
    type="number"
    id="bid-amount"
    class="form-control"
    min="${highestBid + 1}"
    step ="1"
    required
    />

    <button type="submit" class="btn btn-primary mt-3">
    Place bid
    </button>

    <p id="bid-message" class="mt-2"></p>
    </form>
    </div>
    `
    }

        <p>
        number of bids: ${listing.bids?.length || 0}
        </p>

        <P> Auction ends: ${new Date(listing.endsAt).toLocaleString()}
        </p>
      

       <h2>Bid history</h2>

          ${
            listing.bids?.length
              ? listing.bids
                  .map(
                    (bid: ListingBid) => `

          <p>
          ${bid.bidder.name} - ${bid.amount} Credits
          <small>${new Date(bid.created).toLocaleString()}</small>
            </p>
          `,
                  )
                  .join("")
              : "<p>No bids yet.</p>"
          }
        </div>
      </div>
    </section>
    `;

  const bidForm = app.querySelector<HTMLFormElement>("#bid-form");

  bidForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!user) {
      return;
    }

    const bidInput = app.querySelector<HTMLInputElement>("#bid-amount");
    const message = app.querySelector<HTMLParagraphElement>("#bid-message");

    if (!bidInput || !message) {
      return;
    }

    const amount = Number(bidInput.value);

    if (!Number.isInteger(amount) || amount <= highestBid) {
      message.textContent = `Your bid must be higher than ${highestBid} Credits.`;
      return;
    }

    try {
      await placeBid(id, user.accessToken, amount);
      await renderListingPage();
    } catch (error) {
      message.textContent =
        error instanceof Error ? error.message : "Could not place bid.";
    }
  });
}
