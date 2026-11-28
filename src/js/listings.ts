import { getListings } from "./api";
import { createListingCard } from "./listing-card";

export interface Listing {
  id: string;
  title: string;
  description: string;
  media: {
    url: string;
    alt: string;
  }[];
  endsAt: string;
  bids?: {
    amount: number;
  }[];
  _count: {
    bids: number;
  };
}

export async function renderListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  const listings = await getListings();

  listingContainer.innerHTML = listings
    .map((listing: Listing) => createListingCard(listing))
    .join("");
}
