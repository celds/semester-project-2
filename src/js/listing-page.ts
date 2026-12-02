import { getListingById } from "./api";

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

  app.innerHTML = `
  <section class="container py-5">
    <h1>${listing.title}</h1>
    <p>${listing.description}</p>

    <div class="listing-tags">
    ${
      listing.tags?.length
      ? listing.tags.map((tag) => ` <span class="badge">${tag}</span>`).join(" ")
      :""
    }
      </div>
    <img
    src="${listing.media?.[0]?.url || ""}"
    alt="${listing.media?.[0]?.alt || listing.title}"
    class="img-fluid"
    />

    <p>
    current bid:${listing.bids?.length ? listing.bids[listing.bids.length - 1].amount : 0} NOK
        </p>

        <p>
        number of bids: ${listing.bids?.length || 0}
        </p>

        <P> Auction ends: ${new Date(listing.endsAt).toLocaleString()}

        <p>
        Seller: ${listing.seller?.name || "Unknown seller"}
        </p>

        <img
        src="${listing.seller?.avatar?.url || ""}"
        alt="${listing.seller?.avatar.alt || listing.seller?.name}"
        class="seller-avatar"
        />

        ${listing.seller?.bio ? `<p>${listing.seller.bio}</p>` : ""}

        <h2>Bid history</h2>

        ${listing.bids?.length
          ? listing.bids.map((bid) => `
          <p>
          ${bid.bidder.name} - ${bid.amount} NOK
          <small>${new Date(bid.created).toLocaleTimeString()}</small>
            </p>
          `).join ("")
          : "<p>No bids yet.</p>"
        }
    </section>
    `;
}
