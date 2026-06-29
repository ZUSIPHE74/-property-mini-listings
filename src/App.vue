<script>
export default {
  name: "App",

  data() {
    return {
      searchQuery: "",
      sortOrder: "low",
      selectedLocation: "",
      selectedType: "",
      selectedPriceCap: "",
      showOnlyAvailable: false,
      showFavouritesOnly: false,
      favourites: JSON.parse(localStorage.getItem("favourites") || "[]"),
      
      properties: [],
      loading: true,
      error: null,

      // Modal state
      selectedProperty: null,
      enquiryForm: {
        name: "",
        email: "",
        message: ""
      },
      submittingEnquiry: false,
      enquirySuccess: false,
      enquiryError: null
    };
  },

  computed: {
    // Extract unique locations dynamically from properties
    locations() {
      const locs = this.properties.map(p => p.location);
      return [...new Set(locs)];
    },

    // Extract unique property types dynamically
    types() {
      const types = this.properties.map(p => p.type);
      return [...new Set(types)];
    },

    // Apply all filters in sequence
    filteredProperties() {
      let results = this.properties.filter(p => {
        // Search matches title or location
        const matchesSearch = (p.title + p.location)
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase());

        // Location match
        const matchesLocation = !this.selectedLocation || p.location === this.selectedLocation;

        // Type match
        const matchesType = !this.selectedType || p.type === this.selectedType;

        // Price cap match
        const matchesPrice = !this.selectedPriceCap || p.price <= parseInt(this.selectedPriceCap);

        // Availability match
        const matchesAvailability = !this.showOnlyAvailable || p.available;

        // Favorites match
        const matchesFavourites = !this.showFavouritesOnly || this.isFavourite(p.id);

        return matchesSearch && matchesLocation && matchesType && matchesPrice && matchesAvailability && matchesFavourites;
      });

      // Apply sorting
      if (this.sortOrder === "low") {
        results.sort((a, b) => a.price - b.price);
      } else {
        results.sort((a, b) => b.price - a.price);
      }
      
      return results;
    },

    totalActive() {
      return this.filteredProperties.filter(p => p.available).length;
    }
  },

  mounted() {
    this.fetchProperties();
  },

  methods: {
    async fetchProperties() {
      this.loading = true;
      this.error = null;
      try {
        const response = await fetch("/api/properties");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        this.properties = await response.json();
      } catch (err) {
        console.error("Failed to fetch properties:", err);
        this.error = "Could not load property listings. Please try again later.";
      } finally {
        this.loading = false;
      }
    },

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
    },

    openDetails(property) {
      this.selectedProperty = property;
      this.enquiryForm = { name: "", email: "", message: "" };
      this.enquirySuccess = false;
      this.enquiryError = null;
    },

    closeDetails() {
      this.selectedProperty = null;
    },

    async submitEnquiry() {
      this.submittingEnquiry = true;
      this.enquiryError = null;
      
      try {
        const payload = {
          propertyId: this.selectedProperty.id,
          name: this.enquiryForm.name,
          email: this.enquiryForm.email,
          message: this.enquiryForm.message
        };

        const response = await fetch("/api/enquire", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Failed to submit enquiry.");
        }

        this.enquirySuccess = true;
        this.enquiryForm = { name: "", email: "", message: "" };
      } catch (err) {
        console.error("Failed to submit enquiry:", err);
        this.enquiryError = err.message || "An unexpected error occurred. Please try again.";
      } finally {
        this.submittingEnquiry = false;
      }
    }
  }
};
</script>

<template>
  <section>
    <!-- Available Listings Count -->
    <div class="status-summary" v-if="!loading && !error">
      <h2>Available Listings: {{ totalActive }}</h2>
    </div>

    <!-- Controls (Filters Panel) -->
    <div class="controls">
      <!-- Search bar -->
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by title or location..."
        :disabled="loading || error"
      />

      <!-- Location filter -->
      <select v-model="selectedLocation" :disabled="loading || error">
        <option value="">All Locations</option>
        <option v-for="loc in locations" :key="loc" :value="loc">{{ loc }}</option>
      </select>

      <!-- Type filter -->
      <select v-model="selectedType" :disabled="loading || error">
        <option value="">All Types</option>
        <option v-for="type in types" :key="type" :value="type">{{ type }}</option>
      </select>

      <!-- Price filter -->
      <select v-model="selectedPriceCap" :disabled="loading || error">
        <option value="">Any Price</option>
        <option value="1000">Under R1,000</option>
        <option value="2000">Under R2,000</option>
        <option value="4000">Under R4,000</option>
        <option value="5000">Under R5,000</option>
      </select>

      <!-- Sort -->
      <select v-model="sortOrder" :disabled="loading || error">
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>

      <!-- Toggles -->
      <div class="toggles-row">
        <label class="toggle-control" :class="{ disabled: loading || error }">
          <input type="checkbox" v-model="showOnlyAvailable" :disabled="loading || error" />
          <span>Show Available Only</span>
        </label>

        <button 
          class="fav-toggle-btn" 
          :class="{ active: showFavouritesOnly, disabled: loading || error }"
          @click="showFavouritesOnly = !showFavouritesOnly"
          :disabled="loading || error"
        >
          <svg class="icon-star" viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
          </svg>
          Favorites Only ({{ favourites.length }})
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <p>Loading properties...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <p class="error-message">{{ error }}</p>
      <button @click="fetchProperties" class="retry-btn">Retry</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredProperties.length === 0" class="empty-state">
      <p>No properties match your filter criteria.</p>
      <button @click="searchQuery = ''; selectedLocation = ''; selectedType = ''; selectedPriceCap = ''; showOnlyAvailable = false; showFavouritesOnly = false;" class="retry-btn">Reset Filters</button>
    </div>

    <!-- Listings Grid -->
    <div v-else class="grid">
      <div 
        class="card" 
        v-for="item in filteredProperties" 
        :key="item.id"
        @click="openDetails(item)"
      >
        <div class="img-wrapper">
          <img :src="item.image" :alt="item.title" loading="lazy" />
          <span v-if="!item.available" class="badge">Not Available</span>
        </div>

        <div class="details">
          <div class="card-details-header">
            <span class="prop-type">{{ item.type }}</span>
            <span class="rating-badge">
              <svg class="icon-star" viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
              </svg>
              {{ item.rating }}
            </span>
          </div>

          <h3>{{ item.title }}</h3>
          
          <p class="card-location">
            <svg class="icon-pin" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {{ item.location }}
          </p>

          <div class="card-features">
            <span>
              <svg class="icon-bed" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>
              </svg>
              {{ item.bedrooms }} Bed{{ item.bedrooms > 1 ? 's' : '' }}
            </span>
            <span>
              <svg class="icon-bath" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 6a3 3 0 0 0-3 3v2h6V9a3 3 0 0 0-3-3zM2 12h20M4 12v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M7 19v2M17 19v2"/>
              </svg>
              {{ item.bathrooms }} Bath{{ item.bathrooms > 1 ? 's' : '' }}
            </span>
          </div>

          <p class="price">R{{ item.price }}</p>

          <button 
            class="fav-btn" 
            :class="{ active: isFavourite(item.id) }"
            @click.stop="toggleFavourite(item.id)"
          >
            <svg class="icon-star" viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
            </svg>
            {{ isFavourite(item.id) ? 'Remove Favorite' : 'Add to Favorites' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Details Modal Overlay -->
    <div v-if="selectedProperty" class="modal-overlay" @click.self="closeDetails">
      <div class="modal-card">
        <button class="close-btn" @click="closeDetails" title="Close">
          <svg class="icon-close" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        
        <div class="modal-grid">
          <!-- Left Column: Details -->
          <div class="modal-left">
            <img :src="selectedProperty.image" :alt="selectedProperty.title" class="modal-img" />
            <h2>{{ selectedProperty.title }}</h2>
            
            <p>
              <svg class="icon-pin" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <strong>Location:</strong> {{ selectedProperty.location }}
            </p>
            <p><strong>Type:</strong> {{ selectedProperty.type }}</p>
            <p>
              <svg class="icon-star" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
              </svg>
              <strong>Rating:</strong> {{ selectedProperty.rating }} / 5
            </p>
            
            <div class="modal-features-row">
              <span>
                <svg class="icon-bed" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>
                </svg>
                <strong>Bedrooms:</strong> {{ selectedProperty.bedrooms }}
              </span>
              <span>
                <svg class="icon-bath" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 6a3 3 0 0 0-3 3v2h6V9a3 3 0 0 0-3-3zM2 12h20M4 12v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M7 19v2M17 19v2"/>
                </svg>
                <strong>Bathrooms:</strong> {{ selectedProperty.bathrooms }}
              </span>
            </div>
            
            <h3>Description</h3>
            <p class="modal-desc">{{ selectedProperty.description }}</p>

            <h3>Amenities</h3>
            <p class="modal-amenities">{{ selectedProperty.amenities.join(', ') }}</p>
          </div>

          <!-- Right Column: Enquiry Form -->
          <div class="modal-right">
            <div class="enquiry-box">
              <div class="price-header">
                <span class="modal-price">R{{ selectedProperty.price }}</span>
                <span class="price-lbl">/ night</span>
              </div>

              <div class="enquiry-section">
                <h3>Enquire About Property</h3>
                
                <div v-if="enquirySuccess" class="success-message">
                  <p>Your enquiry has been submitted successfully!</p>
                </div>
                
                <form v-else @submit.prevent="submitEnquiry">
                  <div v-if="enquiryError" class="error-message">
                    {{ enquiryError }}
                  </div>

                  <div class="form-group">
                    <label>Name:</label>
                    <input 
                      type="text" 
                      v-model="enquiryForm.name" 
                      required 
                      :disabled="submittingEnquiry"
                    />
                  </div>

                  <div class="form-group">
                    <label>Email:</label>
                    <input 
                      type="email" 
                      v-model="enquiryForm.email" 
                      required 
                      :disabled="submittingEnquiry"
                    />
                  </div>

                  <div class="form-group">
                    <label>Message:</label>
                    <textarea 
                      v-model="enquiryForm.message" 
                      rows="4" 
                      required 
                      :disabled="submittingEnquiry"
                    ></textarea>
                  </div>

                  <button type="submit" class="submit-btn" :disabled="submittingEnquiry">
                    {{ submittingEnquiry ? 'Sending...' : 'Send Message' }}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
/* Base Layout */
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.controls input[type="text"],
.controls select {
  padding: 8px;
  flex: 1;
  border-radius: 5px;
  border: 1px solid #ccc;
  min-width: 150px;
}

.toggles-row {
  display: flex;
  align-items: center;
  gap: 15px;
  width: 100%;
  margin-top: 5px;
}

.toggle-control {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.toggle-control input[type="checkbox"] {
  width: auto;
  min-width: 0;
  margin: 0;
  cursor: pointer;
}

.fav-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #444;
  background: white;
  border-radius: 6px;
  cursor: pointer;
}

.fav-toggle-btn.active {
  background: #444;
  color: white;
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
  cursor: pointer;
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

.card-details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.prop-type {
  font-size: 11px;
  font-weight: bold;
  text-transform: uppercase;
  color: #888;
}

.rating-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: bold;
  color: #b58900;
  background: #fdf6e2;
  padding: 2px 6px;
  border-radius: 4px;
}

.details h3 {
  margin-top: 0;
  margin-bottom: 10px;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #666;
  margin: 6px 0;
}

.card-features {
  display: flex;
  gap: 15px;
  font-size: 13px;
  color: #555;
  margin: 10px 0;
}

.card-features span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.price {
  color: green;
  font-weight: bold;
  font-size: 18px;
}

.fav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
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
  border-color: gold;
}

/* Icons styling */
.icon-star {
  color: #fbc02d;
  fill: currentColor;
}

.icon-pin, .icon-bed, .icon-bath {
  color: #888;
}

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-card {
  background: white;
  width: 100%;
  max-width: 800px;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  background: white;
  border: 1px solid #ccc;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  transition: background 0.2s;
}

.close-btn:hover {
  background: #eee;
}

.icon-close {
  color: #333;
}

.modal-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  max-height: 85vh;
}

.modal-left {
  padding: 20px;
  overflow-y: auto;
  border-right: 1px solid #eee;
  box-sizing: border-box;
}

.modal-left p {
  display: flex;
  align-items: center;
  gap: 6px;
}

.modal-right {
  padding: 20px;
  background: #fafafa;
  overflow-y: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.modal-img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 15px;
}

.modal-desc {
  line-height: 1.5;
  color: #555;
  font-size: 14px;
}

.modal-amenities {
  font-size: 14px;
  color: #444;
}

.modal-features-row {
  display: flex;
  gap: 20px;
  margin: 15px 0;
}

.modal-features-row span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.enquiry-box {
  background: white;
  border: 1px solid #eee;
  padding: 15px;
  border-radius: 8px;
}

.price-header {
  margin-bottom: 15px;
  font-size: 20px;
  font-weight: bold;
}

.modal-price {
  color: green;
}

.price-lbl {
  font-size: 13px;
  font-weight: normal;
  color: #666;
}

.enquiry-section {
  margin-top: 10px;
}

.enquiry-section h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
}

.form-group {
  margin-bottom: 12px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  font-size: 13px;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 13px;
}

.submit-btn {
  background: #2c2c54;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  width: 100%;
  font-size: 13px;
  transition: background 0.2s;
}

.submit-btn:hover {
  background: #1a1a3a;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.success-message {
  background: #d4edda;
  color: #155724;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 10px;
  font-size: 13px;
}

.error-message {
  color: red;
  margin-bottom: 10px;
  font-size: 13px;
}

/* Modal Responsiveness */
@media (max-width: 768px) {
  .modal-grid {
    grid-template-columns: 1fr;
    max-height: 85vh;
    overflow-y: auto;
  }
  .modal-left {
    border-right: none;
    border-bottom: 1px solid #eee;
    overflow-y: visible;
  }
  .modal-right {
    overflow-y: visible;
  }
}
</style>
