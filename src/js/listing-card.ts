import type { Listing } from "./listings";

export function createListingCard(listing: Listing): string {
  const favorites: string[] = JSON.parse(
    localStorage.getItem("auction-favorites") || "[]",
  );

  const isFavorite = favorites.includes(listing.id);

  return `
    <div class="col-12 col-sm-6 col-lg-4">
    <div class="listing-card">
    <img 
    src="${listing.media?.[0]?.url || ""}"
     alt="${listing.media?.[0]?.alt || listing.title}"
    class="listing-card-image"
    />
    
    <div class="listing-card-content">
    <h3>${listing.title}</h3>

  <p>
  Current bid: ${
    listing.bids?.length
      ? Math.max(...listing.bids.map((bid) => bid.amount))
      : 0
  } Credits
</p>

<div class="profile-card-buttons">
    <a href="?id=${listing.id}" class="btn btn-primary">
    View listing
    </a>

    <button 
    type="button"
    class="btn btn-outline-secondary favorite-btn"
    data-favorite-id="${listing.id}"
    aria-label="Toggle favorite"
    >
    ${isFavorite ?  "♥" : "♡"}
    </button>

    </div>
    </div>
    </div>
    </div>
    `;
}
