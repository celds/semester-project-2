import type { Listing } from "./listings";
export function createListingCard(listing: Listing): string {
  return `
    <div class="col-12 col-sm-6 col-lg-4">
    <div class="listing-card">
    <img src="${listing.media?.[0]?.url || ""}"
     alt="${listing.media?.[0]?.alt || listing.title}"
    class="listing-card-image"
    />
    
    <div class="listing-card-content">
    <h3>${listing.title}</h3>
    <p>
  Current bid: ${
    listing.bids?.length ? listing.bids[listing.bids.length - 1].amount : 0
  } Credits
</p>
    <a href="?id=${listing.id}" class="btn btn-primary">View listing</a>
    </div>
    </div>
    </div>
    `;
}
