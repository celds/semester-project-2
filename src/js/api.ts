const API_URL = "https://v2.api.noroff.dev";

export async function getListings(page = 1 ) {
  const response = await fetch(`${API_URL}/auction/listings?page=${page}`);

  const result = await response.json();
  console.log(result.meta);
  return result;
}
