import { getAllListings } from "./api";
import { createListingCard } from "./listing-card";

export interface Listing {
  id: string;
  created: string;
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

let allListings: Listing[] = [];
let searchListings: Listing[] = [];
let sortOrder: "newest" | "oldest" | "all" = "all";
let SelectedTag = "";

let displayedCount = 24;
const listingsPerLoad = 24;

export async function renderListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  allListings = await getAllListings();
  console.log("Listings fetched:", allListings.length);
  console.log(allListings);
  displayedCount = listingsPerLoad;
  renderFilteredListings();

  const searchInput =
    document.querySelector<HTMLInputElement>("#listing-search");

  if (searchInput) {
    searchInput.oninput = async () => {
      const searchTerm = searchInput.value.trim();

      renderFilteredListings(searchTerm);
    };
  }

  const allButton = document.querySelector<HTMLButtonElement>("#sort-all");
  const newestButton =
    document.querySelector<HTMLButtonElement>("#sort-newest");
  const oldestButton =
    document.querySelector<HTMLButtonElement>("#sort-oldest");

  allButton?.addEventListener("click", () => {
    sortOrder = "all";
    displayedCount = listingsPerLoad;
    renderFilteredListings(searchInput?.value || "");
  });

  newestButton?.addEventListener("click", () => {
    sortOrder = "newest";
    displayedCount = listingsPerLoad;
    renderFilteredListings(searchInput?.value || "");
  });

  oldestButton?.addEventListener("click", () => {
    sortOrder = "oldest";
    displayedCount = listingsPerLoad;
    renderFilteredListings(searchInput?.value || "");
  });

  const loadButton = document.querySelector<HTMLButtonElement>("#load");

  if (loadButton) {
    loadButton.hidden = allListings.length <= displayedCount;
    loadButton.addEventListener("click", loadMoreListings);
  }
}

function loadMoreListings(): void {
  displayedCount += listingsPerLoad;

  renderFilteredListings(
    document.querySelector<HTMLInputElement>("#listing-search")?.value || "",
  );
}

function renderFilteredListings(searchTerm = ""): void {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  const loadButton = document.querySelector<HTMLButtonElement>("#load");

  if (!listingContainer) return;

  const filteredListings = allListings.filter((listing) => {
    return listing.title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());
  });
  if (sortOrder === "newest") {
    filteredListings.sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
    );
  }

  if (sortOrder === "oldest") {
    filteredListings.sort(
      (a, b) => new Date(a.created).getTime() - new Date(b.created).getTime(),
    );
  }

  const listingsToDisplay = filteredListings.slice(0, displayedCount);
  console.log("Filtered listings:", filteredListings.length);
  console.log("Listings to display:", listingsToDisplay.length);

  listingContainer.innerHTML = listingsToDisplay
    .map((listing) => createListingCard(listing))
    .join("");
    console.log("HTML inserted:", listingContainer.innerHTML.length);

  if (loadButton) {
    loadButton.hidden = displayedCount >= filteredListings.length;
  }
}
