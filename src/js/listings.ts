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
let sortOrder: "newest" | "oldest" | "all" = "all";
let selectedTag = "";

let displayedCount = 24;
const listingsPerLoad = 24;

export async function renderListings(): Promise<void> {
  const listingContainer =
    document.querySelector<HTMLDivElement>("#listing-container");

  if (!listingContainer) return;

  listingContainer.onclick = handleFavoriteClick;

  listingContainer.innerHTML = `
  <div class="d-flex justify-content-center py-5">
  <div class="spinner-border" role="status">
  <span class="visually-hidden">Loading...</span>
  </div>
  </div>
`;

  allListings = await getAllListings();

  const tagFilter = document.querySelector<HTMLSelectElement>("#tag-filter");

  if (tagFilter) {
    const tags = [
      ...new Set(allListings.flatMap((listing) => listing.tags || [])),
    ].sort();

    tagFilter.innerHTML = `
  <option value="">All tags</option>
  ${tags.map((tag) => `<option value="${tag}">${tag}</option>`).join("")}
  `;
  }

  displayedCount = listingsPerLoad;

  const allButton = document.querySelector<HTMLButtonElement>("#sort-all");

  if (allButton) {
    setActiveButton(allButton);
  }

  renderFilteredListings();

  const searchInput =
    document.querySelector<HTMLInputElement>("#listing-search");

  if (searchInput) {
    searchInput.oninput = async () => {
      const searchTerm = searchInput.value.trim();

      renderFilteredListings(searchTerm);
    };
  }

  if (tagFilter) {
    tagFilter.addEventListener("change", () => {
      selectedTag = tagFilter.value;
      displayedCount = listingsPerLoad;

      renderFilteredListings(searchInput?.value || "");
    });
  }

  const newestButton =
    document.querySelector<HTMLButtonElement>("#sort-newest");
  const oldestButton =
    document.querySelector<HTMLButtonElement>("#sort-oldest");

  allButton?.addEventListener("click", () => {
    sortOrder = "all";
    displayedCount = listingsPerLoad;
    setActiveButton(allButton);
    renderFilteredListings(searchInput?.value || "");
  });

  newestButton?.addEventListener("click", () => {
    sortOrder = "newest";
    displayedCount = listingsPerLoad;
    setActiveButton(newestButton);
    renderFilteredListings(searchInput?.value || "");
  });

  oldestButton?.addEventListener("click", () => {
    sortOrder = "oldest";
    displayedCount = listingsPerLoad;
    setActiveButton(oldestButton);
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
    const matchesSearch = listing.title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesTag = !selectedTag || listing.tags?.includes(selectedTag);

    return matchesSearch && matchesTag;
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

  listingContainer.innerHTML = listingsToDisplay
    .map((listing) => createListingCard(listing))
    .join("");

  if (loadButton) {
    loadButton.hidden = displayedCount >= filteredListings.length;
  }
}

function setActiveButton(activeButton: HTMLButtonElement): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>(".filter-btn");

  buttons.forEach((button) => {
    button.classList.toggle("active", button === activeButton);
  });
}


function handleFavoriteClick(event: MouseEvent): void {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
    ".favorite-btn",
  );

  if (!button) return;

  const listingId = button.dataset.favoriteId;

  if (!listingId) return;

  const favorites: string[] = JSON.parse(
    localStorage.getItem("auction-favorites") || "[]",
  );

  const favoriteIndex = favorites.indexOf(listingId);

  if (favoriteIndex === -1) {
    favorites.push(listingId);
  } else {
    favorites.splice(favoriteIndex, 1);
  }

  localStorage.setItem("auction-favorites", JSON.stringify(favorites));

  button.textContent = favorites.includes(listingId) ? "♥" : "♡";
}

