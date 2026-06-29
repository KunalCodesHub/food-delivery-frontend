// src/pages/owner/OwnerMenu.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/helpers";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PillToggle } from "../../components/ui/PillToggle";

function MenuItemCard({ item, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-burgundy-stage rounded-[12px] border border-butcher-black hover:border-impossible-red/40 transition-all duration-200">
      <div className="w-16 h-16 rounded-[12px] overflow-hidden flex-shrink-0 bg-butcher-black">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-burgundy-stage to-butcher-black text-2xl text-blush-highlight/20">
            🍽️
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-bone-white text-sm uppercase tracking-[0.02em] truncate">{item.name}</h3>
        <p className="text-xs text-blush-highlight/60 tracking-[0.02em] truncate">{item.description}</p>
        <div className="flex flex-wrap items-center gap-2 mt-1">
          <span className={`text-[10px] px-2 py-0.5 rounded-[15px] font-bold uppercase tracking-[0.02em] ${item.isVegetarian ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
            {item.isVegetarian ? "Veg" : "Non-veg"}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-[15px] font-bold uppercase tracking-[0.02em] ${item.isAvailable ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
            {item.isAvailable ? "Available" : "Unavailable"}
          </span>
          <span className="text-[10px] bg-butcher-black text-blush-highlight/60 px-2 py-0.5 rounded-[15px] font-bold uppercase tracking-[0.02em]">
            {item.category}
          </span>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-bold text-impossible-red tracking-[0.02em]">
          {formatCurrency(item.price)}
        </p>
        <div className="flex gap-2 mt-2">
          <Button variant="secondary" size="sm" onClick={() => onEdit(item)}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(item)}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4 bg-burgundy-stage rounded-[12px] border border-butcher-black skeleton-pulse">
      <div className="w-16 h-16 rounded-[12px] bg-butcher-black" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-velvet-wine/60 rounded w-1/3" />
        <div className="h-3 bg-velvet-wine/60 rounded w-2/3" />
        <div className="h-3 bg-velvet-wine/60 rounded w-1/4" />
      </div>
      <div className="space-y-2">
        <div className="h-5 bg-velvet-wine/60 rounded w-16" />
        <div className="h-8 bg-velvet-wine/60 rounded w-24" />
      </div>
    </div>
  );
}

function SkeletonState() {
  return (
    <div className="space-y-3">
      {[...Array(6)].map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="text-center py-20">
      <div className="text-7xl mb-4">📋</div>
      <h3 className="text-xl font-bold text-bone-white uppercase tracking-[0.02em] mb-2">
        No Menu Items Yet
      </h3>
      <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mb-6">
        Start building your menu by adding your first item
      </p>
      <Button variant="primary" onClick={onAdd} size="lg">
        Add First Item
      </Button>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">⚠️</div>
      <h3 className="text-xl font-bold text-bone-white uppercase tracking-[0.02em] mb-2">
        Something went wrong
      </h3>
      <p className="text-blush-highlight/60 text-sm tracking-[0.02em] mb-6">
        {message || "Failed to load menu items"}
      </p>
      <Button variant="outline" onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}

export default function OwnerMenu() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: "add",
    selectedItem: null,
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    isAvailable: true,
    isVegetarian: false,
  });

  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    item: null,
  });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!hasRole("RESTAURANT_OWNER")) {
      navigate("/");
      return;
    }
  }, [hasRole, navigate]);

  const fetchRestaurant = async () => {
    try {
      const response = await api.get(`/restaurants/public/${restaurantId}`);
      setRestaurant(response.data.data);
    } catch (err) {
      console.error("Failed to fetch restaurant:", err);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await api.get(`/menu/public/restaurant/${restaurantId}`);
      setMenuItems(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch menu items:", err);
      throw err;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchRestaurant(), fetchMenuItems()]);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load menu");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [restaurantId]);

  const getUniqueCategories = () => {
    const categories = [...new Set(menuItems.map((item) => item.category))];
    return ["All", ...categories];
  };

  const getFilteredItems = () => {
    if (selectedCategory === "All") return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  };

  const getGroupedItems = (items) => {
    return items.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});
  };

  const getStats = () => {
    const totalItems = menuItems.length;
    const totalCategories = getUniqueCategories().length - 1;
    const availableItems = menuItems.filter((item) => item.isAvailable).length;
    const avgPrice =
      totalItems > 0
        ? menuItems.reduce((sum, item) => sum + item.price, 0) / totalItems
        : 0;
    return { totalItems, totalCategories, availableItems, avgPrice };
  };

  const openAddModal = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      imageUrl: "",
      isAvailable: true,
      isVegetarian: false,
    });
    setFormErrors({});
    setSubmitError(null);
    setModalState({ isOpen: true, mode: "add", selectedItem: null });
  };

  const openEditModal = (item) => {
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      imageUrl: item.imageUrl || "",
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian,
    });
    setFormErrors({});
    setSubmitError(null);
    setModalState({ isOpen: true, mode: "edit", selectedItem: item });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, mode: "add", selectedItem: null });
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      imageUrl: "",
      isAvailable: true,
      isVegetarian: false,
    });
    setFormErrors({});
    setSubmitError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleToggleChange = (fieldName) => {
    setFormData((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  const handleCategoryChipClick = (category) => {
    setFormData((prev) => ({ ...prev, category }));
    if (formErrors.category) {
      setFormErrors((prev) => ({ ...prev, category: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    if (
      !formData.description.trim() ||
      formData.description.trim().length < 5
    ) {
      errors.description = "Description must be at least 5 characters";
    }
    const price = parseFloat(formData.price);
    if (!formData.price || isNaN(price) || price <= 0) {
      errors.price = "Price must be a valid number greater than 0";
    }
    if (!formData.category.trim() || formData.category.trim().length < 2) {
      errors.category = "Category must be at least 2 characters";
    }
    if (formData.imageUrl && !formData.imageUrl.startsWith("http")) {
      errors.imageUrl = "Image URL must start with http";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      category: formData.category.trim(),
      imageUrl: formData.imageUrl.trim() || null,
      isAvailable: formData.isAvailable,
      isVegetarian: formData.isVegetarian,
    };

    try {
      if (modalState.mode === "add") {
        await api.post(`/restaurant-owner/menu/${restaurantId}`, payload);
        toast.success("Menu item added!");
      } else {
        await api.put(
          `/restaurant-owner/menu/${modalState.selectedItem.id}`,
          payload,
        );
        toast.success("Menu item updated!");
      }
      closeModal();
      fetchMenuItems();
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteModal = (item) => {
    setDeleteModal({ isOpen: true, item });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, item: null });
  };

  const handleDelete = async () => {
    if (!deleteModal.item) return;
    setDeleting(true);
    try {
      await api.delete(`/restaurant-owner/menu/${deleteModal.item.id}`);
      toast.success("Item deleted!");
      closeDeleteModal();
      fetchMenuItems();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete item");
    } finally {
      setDeleting(false);
    }
  };

  const stats = getStats();

  return (
    <div className="min-h-screen bg-velvet-wine page-enter select-none">
      <div className="bg-butcher-black border-b border-burgundy-stage">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/owner/dashboard")}
              className="text-blush-highlight hover:text-impossible-red transition-colors p-1 cursor-pointer"
              aria-label="Back to dashboard"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-bone-white uppercase tracking-[0.02em]">
                {restaurant?.name || "Loading..."}
              </h1>
              <p className="text-xs text-blush-highlight/60 tracking-[0.02em]">
                {restaurant?.cuisineType} • {restaurant?.rating ? `⭐ ${Number(restaurant.rating).toFixed(1)}` : "No rating"}
              </p>
            </div>
          </div>
          <Button variant="primary" onClick={openAddModal}>
            Add Menu Item
          </Button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Total Items</p>
            <p className="text-2xl font-bold text-bone-white mt-1">{stats.totalItems}</p>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Categories</p>
            <p className="text-2xl font-bold text-bone-white mt-1">{stats.totalCategories}</p>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Available</p>
            <p className="text-2xl font-bold text-bone-white mt-1">{stats.availableItems}</p>
          </div>
          <div className="bg-burgundy-stage border border-butcher-black rounded-[12px] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.02em] text-blush-highlight/60">Avg Price</p>
            <p className="text-2xl font-bold text-bone-white mt-1">{formatCurrency(stats.avgPrice)}</p>
          </div>
        </div>

        {loading && <SkeletonState />}
        {error && (
          <ErrorState
            message={error}
            onRetry={() => {
              fetchRestaurant();
              fetchMenuItems();
            }}
          />
        )}
        {!loading && !error && menuItems.length === 0 && (
          <EmptyState onAdd={openAddModal} />
        )}
        {!loading && !error && menuItems.length > 0 && (
          <>
            <div className="mb-6">
              <PillToggle
                options={getUniqueCategories().map((c) => ({
                  label: c,
                  value: c,
                }))}
                selected={selectedCategory}
                onChange={setSelectedCategory}
              />
            </div>
            {selectedCategory === "All" ? (
              Object.entries(getGroupedItems(getFilteredItems())).map(
                ([category, items]) => (
                  <div key={category} className="mb-8">
                    <div className="flex items-center gap-2 mb-3 border-b border-butcher-black pb-2">
                      <h2 className="text-lg font-bold text-blush-highlight uppercase tracking-[0.02em]">
                        {category}
                      </h2>
                      <span className="text-xs bg-butcher-black text-blush-highlight/60 px-2 py-0.5 rounded-[15px] font-bold uppercase tracking-[0.02em]">
                        {items.length} items
                      </span>
                    </div>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          onEdit={openEditModal}
                          onDelete={openDeleteModal}
                        />
                      ))}
                    </div>
                  </div>
                ),
              )
            ) : (
              <div className="space-y-3">
                {getFilteredItems().map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    onEdit={openEditModal}
                    onDelete={openDeleteModal}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-butcher-black/80" onClick={closeModal} />
          <div className="relative bg-velvet-wine border border-butcher-black rounded-[12px] w-full max-w-lg max-h-[90vh] overflow-y-auto z-10">
            <div className="sticky top-0 bg-velvet-wine border-b border-butcher-black px-6 py-4 flex items-center justify-between rounded-t-[12px]">
              <h2 className="text-lg font-bold text-bone-white uppercase tracking-[0.02em]">
                {modalState.mode === "add" ? "Add Menu Item" : "Edit Menu Item"}
              </h2>
              <button
                onClick={closeModal}
                className="text-blush-highlight/60 hover:text-impossible-red transition-colors cursor-pointer p-1"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <Input
                label="Item Name *"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                error={formErrors.name}
                placeholder="e.g. Margherita Pizza"
                required
              />
              <div>
                <label className="block text-sm font-medium uppercase tracking-[0.02em] text-blush-highlight mb-2">
                  Description <span className="text-impossible-red ml-1">*</span>
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the dish in detail..."
                  className={`w-full bg-burgundy-stage border text-bone-white placeholder-blush-highlight/40 rounded-[12px] px-4 py-3 text-sm tracking-[0.02em] transition-all duration-200 focus:outline-none focus:border-impossible-red focus:ring-1 focus:ring-impossible-red resize-none ${formErrors.description ? "border-impossible-red" : "border-butcher-black"}`}
                />
                {formErrors.description && (
                  <p className="mt-1.5 text-xs text-impossible-red tracking-[0.02em] uppercase">
                    {formErrors.description}
                  </p>
                )}
              </div>
              <Input
                label="Price ($) *"
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={handleInputChange}
                error={formErrors.price}
                placeholder="0.00"
                required
              />
              <div>
                <Input
                  label="Category *"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  error={formErrors.category}
                  placeholder="e.g. Main Course, Appetizers"
                  required
                />
                {getUniqueCategories().filter((c) => c !== "All").length > 0 && (
                  <div className="mt-2">
                    <span className="text-xs text-blush-highlight/60 tracking-[0.02em] uppercase">Quick select:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {getUniqueCategories()
                        .filter((c) => c !== "All")
                        .map((cat) => (
                          <button
                            type="button"
                            key={cat}
                            onClick={() => handleCategoryChipClick(cat)}
                            className="text-xs px-2 py-1 rounded-[15px] bg-butcher-black text-blush-highlight hover:text-impossible-red transition-colors cursor-pointer uppercase tracking-[0.02em]"
                          >
                            {cat}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
              <Input
                label="Image URL (optional)"
                name="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={handleInputChange}
                error={formErrors.imageUrl}
                placeholder="https://example.com/food.jpg"
              />
              <div className="flex items-center justify-between p-4 bg-burgundy-stage border border-butcher-black rounded-[12px]">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.02em] text-bone-white">Available</p>
                  <p className="text-xs text-blush-highlight/60 tracking-[0.02em]">Show this item to customers</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleChange("isAvailable")}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${formData.isAvailable ? "bg-green-500" : "bg-butcher-black"}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-bone-white rounded-full shadow-sm transition-transform duration-200 ${formData.isAvailable ? "translate-x-5" : "translate-x-0"}`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-burgundy-stage border border-butcher-black rounded-[12px]">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.02em] text-bone-white">Vegetarian</p>
                  <p className="text-xs text-blush-highlight/60 tracking-[0.02em]">Mark this as a vegetarian dish</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleChange("isVegetarian")}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${formData.isVegetarian ? "bg-green-500" : "bg-butcher-black"}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-bone-white rounded-full shadow-sm transition-transform duration-200 ${formData.isVegetarian ? "translate-x-5" : "translate-x-0"}`}
                  />
                </button>
              </div>
              {submitError && (
                <div className="p-3 bg-impossible-red/20 border border-impossible-red/30 rounded-[12px]">
                  <p className="text-impossible-red text-xs font-bold uppercase tracking-[0.02em]">{submitError}</p>
                </div>
              )}
              <div className="flex gap-3 pt-2 border-t border-butcher-black">
                <Button variant="outline" type="button" onClick={closeModal} fullWidth>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" loading={submitting} fullWidth>
                  {modalState.mode === "add" ? "Add Item" : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-butcher-black/80" onClick={closeDeleteModal} />
          <div className="relative bg-velvet-wine border border-butcher-black rounded-[12px] w-full max-w-sm p-6 z-10 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-lg font-bold text-bone-white uppercase tracking-[0.02em] mb-2">
              Delete Menu Item?
            </h3>
            <p className="text-sm text-blush-highlight/60 tracking-[0.02em] mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-impossible-red">
                "{deleteModal.item?.name}"
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={closeDeleteModal}
                fullWidth
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                loading={deleting}
                fullWidth
              >
                Yes, Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
