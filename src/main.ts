import { createFooter } from "./js/footer";
import { renderEditListingPage } from "./js/edit-listing";
import { renderCreateListingPage } from "./js/create-listing";
import { renderProfilePage } from "./js/profile";
import { renderRegisterPage } from "./js/register";
import { renderLoginPage } from "./js/login";
import { renderListingPage } from "./js/listing-page";
import { renderListings } from "./js/listings";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap";
import "./scss/main.scss";
import heroImage from "./assets/hero1.png";
import { createNavbar } from "./js/navbar";

function showLoadingScreen() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (app) {
    app.innerHTML = `
      <div class="loading-screen">
        <div class="loading-spinner"></div>
      </div>
    `;
  }
}

function addFooter() {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (app) {
    app.insertAdjacentHTML("beforeend", createFooter());
  }
}

async function startApp() {
  showLoadingScreen();

  const params = new URLSearchParams(window.location.search);
  const page = params.get("page");

  if (page === "login") {
    await renderLoginPage();
  } else if (page === "register") {
    await renderRegisterPage();
  } else if (page === "profile") {
    await renderProfilePage();
  } else if (page === "create-listing") {
    await renderCreateListingPage();
  } else if (page === "edit-listing") {
    await renderEditListingPage();
  } else if (params.has("id")) {
    await renderListingPage();
  } else {
    document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
${createNavbar()}

 <main>
 <section class="hero container py-5">
 <div class="row align-items-center g-5">

 <div class="col-lg-6 hero-content">

 <h1>Find something you want to bid on</h1>

 <p class="hero-description">
 Discover different items listed,
 place your bids and find your next favorite
 </p>

 <a href="#listings" class="btn btn-primary">
 Explore auctions
 </a>
 </div>

 <div class="col-lg-6">
 <img src="${heroImage}" 
 alt="hero image of items" 
 class="img-fluid hero-image"/>
 </div>
 </div>
 </section>

 <section class="browse-section container">

 <div class="browse header">
 <h2> Explore auctions</h2>
 </div>

 <div class="browse-toolbar">

 <div class="search-wrapper">
 <input
 type="search"
 id="listing-search"
 class="form-control"
 placeholder="&#xF52A;"
 aria-label="Search listings"
 />
 </div>

 <div class="browse-filters">
  <button class="filter-btn active" id="sort-all" type="button">All listings</button>
 <button class="filter-btn" id="sort-newest" type="button">Newest</button>
  <button class="filter-btn" id="sort-oldest" type="button">Oldest</button>
  

  <select id="tag-filter" class="form-select tag-filter">
  <option value="">All tags</option>
  </select>
  </div>
  </div>

<section id="listings" class="container py-5">
<div id="listing-container" class="row g-4">
</div>

<div class="text-center mt-5">
<button id="load" class="btn btn-primary">Load more</button>
</div>
</section>
 </main>
 `;

    await renderListings();
  }

  addFooter();
}

startApp();
