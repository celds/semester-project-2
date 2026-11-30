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

let currentPage = 1;
let isLastPage = false;

export async function renderListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  const result = await getListings(currentPage);

  listingContainer.innerHTML = result.data
    .map((listing: Listing) => createListingCard(listing))
    .join("");

  isLastPage = result.meta.isLastPage;

  const loadButton = document.querySelector<HTMLButtonElement>("#load");

  if (loadButton) {
    loadButton.hidden = isLastPage;
    loadButton.addEventListener("click", loadMoreListings);
  }
}

async function loadMoreListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  const loadButton = document.querySelector<HTMLButtonElement>("#load");

  if (!listingContainer || !loadButton || isLastPage) return;

  loadButton.disabled = true;
  loadButton.textContent = "Loading...";

  const nextPage = currentPage + 1;

  try {
    const result = await getListings(nextPage);

    listingContainer.insertAdjacentHTML(
      "beforeend",
      result.data
        .map((listing: Listing) => createListingCard(listing))
        .join(""),
    );

    currentPage = nextPage;
    isLastPage = result.meta.isLastPage;

    if (isLastPage) {
      loadButton.hidden = true;
    }
  } catch (error) {
    console.error("failed to load more listings:", error);
  }

  loadButton.disabled = false;
  loadButton.textContent = "Load more";
}
