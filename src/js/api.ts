const API_URL = "https://v2.api.noroff.dev";

export async function getListings(page = 1) {
  const response = await fetch(`${API_URL}/auction/listings?page=${page}`);

  const result = await response.json();
  console.log(result.meta);
  return result;
}

export async function getAllListings() {
  const firstPage = await getListings(1);

  let allListings = firstPage.data;
  let page = 2;
  let isLastPage = firstPage.meta.isLastPage;

  while (!isLastPage) {
    const result = await getListings(page);

    allListings = [...allListings, ...result.data];
    isLastPage = result.meta.isLastPage;
    page++;
  }

  return allListings;
}

export async function getListingById(id: string) {
  const response = await fetch(
    `${API_URL}/auction/listings/${id}?_seller=true&_bids=true`,
  );

  const result = await response.json();
  return result.data;
}
