import { getListingById } from "./api";
import { createNavbar } from "./navbar";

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
    current bid:${listing.bids?.length ? listing.bids[listing.bids.length - 1].amount : 0} Credits
        </p>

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
}
