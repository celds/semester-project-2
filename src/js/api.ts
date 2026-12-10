import type { Listing } from "./listings";

const API_URL = "https://v2.api.noroff.dev";
type UserBid = {
  id: string;
  amount: number;
  listing: Listing;
};

export async function getListings(page = 1) {
  const response = await fetch(
    `${API_URL}/auction/listings?page=${page}&_bids=true`,
  );

  const result = await response.json();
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

export async function getProfile(name: string, accessToken: string) {
  const response = await fetch(
    `${API_URL}/auction/profiles/${name}?_listings=true&_wins=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Noroff-API-key": import.meta.env.VITE_API_KEY,
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "failed to load profile");
  }

  return result.data;
}

export async function getUserBids(
  name: string,
  accessToken: string,
): Promise<UserBid[]> {
  const response = await fetch(
    `${API_URL}/auction/profiles/${name}/bids?_listings=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Could not get your bids");
  }

  return result.data;
}

export async function updateProfile(
  name: string,
  accessToken: string,
  bio: string,
  avatarUrl: string,
  bannerUrl: string,
) {
  const response = await fetch(`${API_URL}/auction/profiles/${name}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
    },
    body: JSON.stringify({
      bio,
      avatar: {
        url: avatarUrl,
        alt: "Profile avatar",
      },
      banner: {
        url: bannerUrl,
        alt: "Profile banner",
      },
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "could not update profile");
  }

  return result.data;
}

export async function createListing(
  accessToken: string,
  title: string,
  description: string,
  endsAt: string,
  tags: string[],
  media: { url: string; alt: string }[],
) {
  const response = await fetch(`${API_URL}/auction/listings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
    },
    body: JSON.stringify({
      title,
      description,
      endsAt,
      tags,
      media,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Could not create listing");
  }

  return result.data;
}

export async function updateListing(
  id: string,
  accessToken: string,
  title: string,
  description: string,
  tags: string[],
  media: { url: string; alt: string }[],
) {
  const response = await fetch(`${API_URL}/auction/listings/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
    },
    body: JSON.stringify({
      title,
      description,
      tags,
      media,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Could not update listing");
  }

  return result.data;
}

export async function deleteListing(id: string, accessToken: string) {
  const response = await fetch(`${API_URL}/auction/listings/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
    },
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.errors?.[0]?.message || "Could not delete listing");
  }

  return true;
}

export async function placeBid(
  id: string,
  accessToken: string,
  amount: number,
) {
  const response = await fetch(`${API_URL}/auction/listings/${id}/bids`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "X-Noroff-API-Key": import.meta.env.VITE_API_KEY,
    },
    body: JSON.stringify({ amount }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Could not place bid");
  }

  return result.data;
}
