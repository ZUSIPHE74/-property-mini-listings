<script>
export default {
  name: "App",

  data() {
    return {
      searchQuery: "",
      sortOrder: "low",
      favourites: JSON.parse(localStorage.getItem("favourites") || "[]"),

      properties: [
        {
          id: 1,
          title: "Sea View Apartment",
          location: "Camps Bay",
          price: 1800,
          type: "Apartment",
          available: true,
          image: "https://images.unsplash.com/photo-1501183638710-841dd1904471?w=800"
        },
        {
          id: 2,
          title: "Modern Studio",
          location: "City Centre",
          price: 950,
          type: "Studio",
          available: false,
          image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
        },
        {
          id: 3,
          title: "Luxury Villa",
          location: "Constantia",
          price: 5000,
          type: "Villa",
          available: true,
          image: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800"
        },
        {
          id: 4,
          title: "Cozy Cottage",
          location: "Hout Bay",
          price: 1200,
          type: "Cottage",
          available: true,
          image: "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800"
        }
      ]
    };
  },

  computed: {
    filteredProperties() {
      let results = this.properties.filter(p =>
        (p.title + p.location)
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase())
      );

      if (this.sortOrder === "low") {
        results.sort((a, b) => a.price - b.price);
      } else {
        results.sort((a, b) => b.price - a.price);
      }
      return results;
    },

    totalActive() {
      return this.properties.filter(p => p.available).length;
    }
  },

  methods: {
    toggleFavourite(id) {
      if (this.favourites.includes(id)) {
        this.favourites = this.favourites.filter(f => f !== id);
      } else {
        this.favourites.push(id);
      }
      localStorage.setItem("favourites", JSON.stringify(this.favourites));
    },

    isFavourite(id) {
      return this.favourites.includes(id);
    }
  }
};
</script>

<template>
  <section>
    <h2>Available Listings: {{ totalActive }}</h2>

    <!-- Search & Sort -->
    <div class="controls">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by title or location..."
      />

      <select v-model="sortOrder">
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>
    </div>

    <!-- Property Cards -->
    <div class="grid">
      <div class="card" v-for="item in filteredProperties" :key="item.id">
        <div class="img-wrapper">
          <img :src="item.image" :alt="item.title" />
          <span v-if="!item.available" class="badge">Not Available</span>
        </div>

        <div class="details">
          <h3>{{ item.title }}</h3>
          <p>{{ item.location }}</p>
          <p><strong>Type:</strong> {{ item.type }}</p>
          <p class="price">R{{ item.price }}</p>

          <button
            class="fav-btn"
            @click="toggleFavourite(item.id)"
            :class="{ active: isFavourite(item.id) }"
          >
            ★ Favourite
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.controls input,
.controls select {
  padding: 8px;
  flex: 1;
  border-radius: 5px;
  border: 1px solid #ccc;
}

.grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.card {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  transition: 0.2s;
}

.card:hover {
  transform: scale(1.02);
}

.img-wrapper {
  position: relative;
}

.img-wrapper img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: red;
  padding: 5px 10px;
  color: white;
  font-size: 12px;
  border-radius: 5px;
}

.details {
  padding: 15px;
}

.price {
  color: green;
  font-weight: bold;
  font-size: 18px;
}

.fav-btn {
  margin-top: 10px;
  padding: 8px 12px;
  width: 100%;
  cursor: pointer;
  border: 1px solid #444;
  background: white;
  border-radius: 6px;
  transition: 0.2s;
}

.fav-btn.active {
  background: gold;
}
</style>
