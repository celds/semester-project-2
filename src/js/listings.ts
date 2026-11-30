import { getListings, getAllListings } from "./api";
import { createListingCard } from "./listing-card";

export interface Listing {
  id: string;
  title: string;
  description: string;
  tags?: string[];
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
let allListings: Listing[] = [];
let searchListings: Listing[] = [];

export async function renderListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  const result = await getListings(currentPage);

  allListings = result.data;
  renderFilteredListings();

  const searchInput =
    document.querySelector<HTMLInputElement>("#listing-search");

  if (searchInput) {
    searchInput.oninput = async () => {
      const searchTerm = searchInput.value.trim();

      if (searchTerm) {
        if (searchListings.length === 0) {
          searchListings = await getAllListings();
        }
      }
      renderFilteredListings(searchTerm);
    };
  }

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

    allListings = [...allListings, ...result.data];
    renderFilteredListings();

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

function renderFilteredListings(searchTerm = ""): void {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  const listingsToSearch = searchTerm.trim() ? searchListings : allListings;

  const filteredListings = listingsToSearch.filter((listing) => {
    return listing.title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());
  });

  listingContainer.innerHTML = filteredListings
    .map((listing) => createListingCard(listing))
    .join("");
}
