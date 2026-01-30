document.addEventListener("DOMContentLoaded", () => {
  const galleryContainer = document.getElementById("gallery");
  const filterButtons = document.querySelectorAll(".filter-btn");

  Fancybox.bind("[data-fancybox]", {
    Carousel: {
      infinite: false,
    },
    Thumbs: {
      type: "classic",
    },
    Toolbar: {
      display: {
        left: ["infobar"],
        middle: [],
        right: ["slideshow", "thumbs", "close"],
      },
    },
  });

  fetch("data/gallery.json")
    .then((response) => {
      if (!response.ok) throw new Error("Gagal load data JSON");
      return response.json();
    })
    .then((data) => {
      renderGallery(data);
      setupFilters(data);
    })
    .catch((error) => console.error("Error:", error));

  function renderGallery(items) {
    galleryContainer.innerHTML = "";

    items.forEach((item) => {
      let currentSize = item.size;
      if (currentSize === "random") {
        const rand = Math.random();
        if (rand < 0.6) currentSize = "normal";
        else if (rand < 0.8) currentSize = "large";
        else currentSize = "tall";
      }

      let sizeClass = "";
      if (currentSize === "large") sizeClass = "md:col-span-2 md:row-span-2";
      else if (currentSize === "tall") sizeClass = "md:row-span-2";

      const overlayColor = item.color || "bg-black/40";

      const rawString = item.image;

      const filenameWithExt = rawString.split("/").pop();

      const baseName = filenameWithExt.replace(/\.[^/.]+$/, "");

      const cardPath = `assets/images/events/${baseName}.webp`;
      const fullPath = `assets/images/events/full_size/${baseName}.jpg`;

      const card = `
        <a href="${fullPath}" 
           class="gallery-item group relative overflow-hidden rounded-3xl ${sizeClass} opacity-0 transition-all duration-500 transform translate-y-4 block"
           data-fancybox="gallery" 
           data-caption="<strong class='text-lg'>${item.title}</strong><br/>${item.location}"
           data-category="${item.category}">
           
            <img src="${cardPath}" alt="${item.title}" 
                 loading="lazy" 
                 decoding="async"
                 class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" 
                 onerror="this.src='https://via.placeholder.com/600x400?text=Image+Not+Found'"/>
            
            <div class="absolute inset-0 flex flex-col justify-end ${overlayColor} p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span class="font-medium text-white text-lg">${item.title}</span>
                <p class="text-sm text-gray-200 flex items-center gap-1">
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"/></svg>
                    ${item.location}
                </p>
            </div>
        </a>
      `;

      galleryContainer.insertAdjacentHTML("beforeend", card);
    });

    setTimeout(() => {
      document.querySelectorAll(".gallery-item").forEach((el, i) => {
        setTimeout(() => el.classList.remove("opacity-0", "translate-y-4"), i * 50);
      });
    }, 50);
  }

  function setupFilters(allData) {
    if (!filterButtons.length) return;
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active", "bg-blue-600", "text-white"));
        btn.classList.add("active", "bg-blue-600", "text-white");

        const filterValue = btn.getAttribute("data-filter").toLowerCase();
        const filtered = filterValue === "all" ? allData : allData.filter((item) => item.category.toLowerCase() === filterValue);

        renderGallery(filtered);
      });
    });
  }
});
